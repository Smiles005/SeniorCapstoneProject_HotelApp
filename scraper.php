<?php

require __DIR__ . '/vendor/autoload.php';

use Symfony\Component\Panther\Client;

$forwardGmail = 'ahabccs@gmail.com';
$forwardAppPass = getenv('AHABCCS_APP_PASSWORD') ?: 'yvzz fwor zmus hniv';

// these are the id's in the html of the corresponding download page
$csvs = ["#OccupancySnapshotReport", "#HousekeepingCheckOffListReport"];

$downloadDir = '/home/benedictine/reports';

if (!is_dir($downloadDir)) {
    mkdir($downloadDir, 0777, true);
}

function signIn(Client $client)
{
    $caUsername       = getenv('CA_USERNAME') ?: 'nicholasbauer02@gmail.com';
    $caPassword       = getenv('CA_PASSWORD') ?: 'Benedictine!1';

    $client->waitFor('input[name="identifier"], input[name="username"]');
    $crawler = $client->getCrawler();

    $crawler->filter('input[name="identifier"], input[name="username"]')->first()->sendKeys($caUsername);

    if ($crawler->filter('input[type="password"]:not([type="hidden"])')->count() === 0) {
        $crawler->filter('input[type="submit"], button[type="submit"]')->first()->click();
        $client->waitFor('input[type="password"]');
        $crawler = $client->getCrawler();
    }

    $crawler->filter('input[type="password"]')->first()->sendKeys($caPassword);
    $crawler->filter('input[type="submit"], button[type="submit"]')->first()->click();
}

function fetchOktaEmailCode(string $gmailUser, string $appPassword, int $sinceTimestamp, int $timeoutSec = 60): string
{
    $deadline = time() + $timeoutSec;

    $imapCurl = function (string $url, ?string $customRequest = null) use ($gmailUser, $appPassword): string {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_USERNAME       => $gmailUser,
            CURLOPT_PASSWORD       => $appPassword,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_SSL_VERIFYPEER => true,
        ]);
        if ($customRequest !== null) {
            curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $customRequest);
        }
        $result = curl_exec($ch);
        if ($result === false) {
            $err = curl_error($ch);
            curl_close($ch);
            throw new \RuntimeException("IMAP cURL error: {$err}");
        }
        curl_close($ch);
        return $result;
    };

    while (time() < $deadline) {
        try {
            // Search for recent emails in INBOX
            $sinceDate = date('d-M-Y', $sinceTimestamp - 86400);
            $searchResp = $imapCurl('imaps://imap.gmail.com:993/INBOX', 'SEARCH SINCE ' . $sinceDate);

            if (preg_match('/\* SEARCH\s+([0-9 ]+)/', $searchResp, $m)) {
                $ids = array_filter(explode(' ', trim($m[1])));
                rsort($ids); // Check newest messages first

                foreach (array_slice($ids, 0, 5) as $msgId) {
                    $rawMsg = $imapCurl("imaps://imap.gmail.com:993/INBOX/;UID={$msgId}");

                    // Check message Date header to ignore stale codes
                    if (preg_match('/^Date:\s*(.+)$/mi', $rawMsg, $dateMatch)) {
                        $msgTime = strtotime(trim($dateMatch[1]));
                        if ($msgTime !== false && $msgTime < ($sinceTimestamp - 20)) {
                            continue;
                        }
                    }

                    $plainText = html_entity_decode(strip_tags(quoted_printable_decode($rawMsg)), ENT_QUOTES | ENT_HTML5);
                    $lowerText = strtolower($plainText);

                    if (
                        !str_contains($lowerText, 'okta')
                        && !str_contains($lowerText, 'verification')
                        && !str_contains($lowerText, 'choice')
                    ) {
                        continue;
                    }

                    // Extract standalone 6-digit verification code from the message body
                    [$headers, $body] = array_pad(preg_split("/\r?\n\r?\n/", $rawMsg, 2), 2, '');
                    $cleanBody = html_entity_decode(strip_tags(quoted_printable_decode($body)), ENT_QUOTES | ENT_HTML5);

                    if (preg_match('/(?<!\d)(\d{6})(?!\d)/', $cleanBody, $codeMatch)) {
                        return $codeMatch[1];
                    }
                }
            }
        } catch (\Throwable $e) {
            // Ignore transient connection hiccups and keep polling until timeout
        }

        sleep(3);
    }

    throw new \RuntimeException('Timed out waiting for 2FA code in ahabccs@gmail.com.');
}

$client = Client::createChromeClient(
    '/usr/bin/chromedriver',
    [
        '--headless=new',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--window-size=1920,1080',
        '--disable-features=AsyncDns',
        '--disable-blink-features=AutomationControlled',
    ],
    [
        'prefs' => [
            'download.default_directory'   => realpath($downloadDir),
            'download.prompt_for_download' => false,
            'download.directory_upgrade'   => true,
        ],
    ]
);

function download(Client $client)
{
    //TODO: put downloads into "reports" directory. Name downloaded files correctly.

    global $csvs;
    global $downloadDir;

    //wait until the page completely renders
    $client->waitForVisibility('#bannerFavButton_13');
    for ($i = 0; $i < count($csvs); $i++) {
        echo "Downloading...";
        //reports page
        $client->request('GET', 'https://www.choiceadvantage.com/choicehotels/ReportViewStart.init');

        $client->waitForVisibility($csvs[$i]);
        $client->getCrawler()->filter($csvs[$i])->click();

        $client->waitForVisibility('#CSVcheckbox');
        $checkbox = $client->getCrawler()->filter('#CSVcheckbox');

        if ($checkbox->attr('checked') === null) {
            $checkbox->click();
        }

        $client->waitForVisibility('#doSubmit');
        $client->getCrawler()->filter('#doSubmit')->click();

        sleep(5);

        $files = glob($downloadDir . '/*');
        echo !empty($files)
            ? "Downloaded: " . basename($files[0]) . "\n"
            : "DONE! \n";
    }
}

try {
    // ChoiceAdvantage sign in page
    $client->request('GET', 'https://www.choiceadvantage.com/choicehotels/auth/authorize');

    signIn($client);

    // Select Email for 2FA method
    $client->waitFor('[data-se="okta_email"], .authenticator-list');

    $crawler = $client->getCrawler();
    $triggerTime = time();

    if ($crawler->filter('[data-se="okta_email"] button, [data-se="okta_email"] a.select-factor')->count() > 0) {
        $crawler->filter('[data-se="okta_email"] button, [data-se="okta_email"] a.select-factor')->first()->click();
    } else {
        $crawler->filter('.authenticator-row')->reduce(function ($node) {
            return str_contains($node->text(), 'Email');
        })->filter('button, a')->first()->click();
    }

    // 3c. Click "Send me an email" if Okta presents an intermediate confirmation button
    sleep(2);
    $crawler = $client->getCrawler();
    if (
        $crawler->filter('input[value="Send me an email"], button[data-se="save"]')->count() > 0
        && $crawler->filter('input[name="credentials.passcode"]')->count() === 0
    ) {
        $crawler->filter('input[value="Send me an email"], button[data-se="save"]')->first()->click();
    }

    // 3d. Reveal the code input field if Okta shows a Magic Link prompt first
    $client->wait(10)->until(function () use ($client) {
        $c = $client->getCrawler();
        return $c->filter('input[name="credentials.passcode"]')->count() > 0
            || $c->filter('.enter-auth-code-instead-link')->count() > 0;
    });

    $crawler = $client->getCrawler();
    if ($crawler->filter('.enter-auth-code-instead-link')->count() > 0) {
        $crawler->filter('.enter-auth-code-instead-link')->first()->click();
        $client->waitFor('input[name="credentials.passcode"]');
        $crawler = $client->getCrawler();
    }
    echo "Waiting for 2FA code...\n";

    // 3e. Poll ahabccs@gmail.com for the forwarded 6-digit code and submit it
    $code = fetchOktaEmailCode($forwardGmail, $forwardAppPass, $triggerTime);
    echo "Retrieved 2FA code: {$code}\n";

    $crawler->filter('input[name="credentials.passcode"]')->first()->sendKeys($code);
    $crawler->filter('input[type="submit"], button[type="submit"]')->first()->click();

    // 4. Wait for redirect back into ChoiceAdvantage
    $client->wait(20)->until(function () use ($client) {
        $url = $client->getCurrentURL();
        return str_contains($url, 'www.choiceadvantage.com')
            && !str_contains($url, 'sso.ca.skytouch.io')
            && !str_contains($url, 'okta.com');
    });

    echo "Signed in! Current URL: " . $client->getCurrentURL() . "\n";

    // Navigate to Reports and download CSV
    download($client);
} catch (\Throwable $e) {
    $client->takeScreenshot('/home/benedictine/debug_error.png');
    echo "Error at URL [" . $client->getCurrentURL() . "]: " . $e->getMessage() . "\n";
} finally {
    $client->quit();
}
