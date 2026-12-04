const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const DAY_IDS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const SAMPLE_GUESTS = [48, 62, 74, 68, 88, 96, 72];

function mondayOfWeek(d = new Date()) {
  const date = new Date(d);
  const dow = date.getDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  date.setDate(date.getDate() + diff);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildForecastRows(root) {
  const rooms = Math.max(1, Number(root.querySelector("#fc-totalRooms").value) || 50);
  const guestsPerRoom = Math.max(
    0.5,
    Number(root.querySelector("#fc-guestsRoom").value) || 2
  );
  const guestsPerStaff = Math.max(
    1,
    Number(root.querySelector("#fc-guestsStaff").value) || 16
  );
  const values = DAY_IDS.map((id) =>
    Math.max(0, Number(root.querySelector(`#fc-${id}`).value) || 0)
  );

  return values
    .map((guests, i) => {
      const occupied = Math.min(rooms, Math.ceil(guests / guestsPerRoom));
      const occupancy = Math.round((occupied / rooms) * 100);
      const staff = Math.ceil(guests / guestsPerStaff);
      const rowClass =
        occupancy >= 85 ? "busy" : occupancy < 60 ? "low" : "normal";
      return `<tr>
        <td>${DAY_NAMES[i]}</td>
        <td class="fc-num">${guests}</td>
        <td class="fc-num">${occupied}</td>
        <td class="fc-num fc-status-${rowClass}">${occupancy}%</td>
        <td class="fc-num">${staff}</td>
      </tr>`;
    })
    .join("");
}

function initialDayInputs() {
  return DAY_IDS.map(
    (id, i) =>
      `<div class="fc-field"><label for="fc-${id}">${DAY_NAMES[i].slice(0, 3)}</label><input id="fc-${id}" class="f" type="number" min="0" value="${SAMPLE_GUESTS[i]}"></div>`
  ).join("");
}

export function renderForecast(main, onToast) {
  main.innerHTML = `
    <div class="fc" id="fc">
      <div class="fc-head">
        <h2 class="page-title">Forecasting Home</h2>
        <div class="fc-week">
          <label for="fc-week">Week starting</label>
          <input class="f" type="date" id="fc-week" value="${mondayOfWeek()}">
        </div>
      </div>

      <div class="fc-content">
        <div class="fc-section-title">
          <span>Daily Forecast</span>
          <span>Expected Rooms and Guests</span>
        </div>
        <table class="fc-table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Expected Guests</th>
              <th>Rooms Occupied</th>
              <th>Occupancy</th>
              <th>Staff Needed</th>
            </tr>
          </thead>
          <tbody id="fc-rows"></tbody>
        </table>

        <div class="fc-below">
          <section class="fc-panel">
            <h3>Forecast Settings</h3>
            <div class="fc-inputs">
              <div class="fc-field">
                <label for="fc-totalRooms">Total rooms</label>
                <input class="f" type="number" id="fc-totalRooms" min="1" value="50">
              </div>
              <div class="fc-field">
                <label for="fc-guestsRoom">Guests per room</label>
                <input class="f" type="number" id="fc-guestsRoom" min="0.5" step="0.5" value="2">
              </div>
              <div class="fc-field">
                <label for="fc-guestsStaff">Guests per staff member</label>
                <input class="f" type="number" id="fc-guestsStaff" min="1" value="16">
              </div>
            </div>
            <p class="fc-note">Change the numbers to update the weekly forecast.</p>
          </section>

          <section class="fc-panel">
            <h3>Edit Daily Guest Count</h3>
            <div class="fc-days">${initialDayInputs()}</div>
            <p class="fc-note">Enter the expected number of guests for each day.</p>
          </section>
        </div>

        <div class="fc-acts">
          <button type="button" class="btn grey" id="fc-reset">Reset</button>
          <button type="button" class="btn" id="fc-update">Update Forecast</button>
        </div>
      </div>
    </div>`;

  const root = main.querySelector("#fc");

  const refreshTable = () => {
    root.querySelector("#fc-rows").innerHTML = buildForecastRows(root);
  };

  root.querySelector("#fc-update").addEventListener("click", () => {
    refreshTable();
    onToast("Forecast updated");
  });

  root.querySelector("#fc-reset").addEventListener("click", () => {
    root.querySelector("#fc-totalRooms").value = 50;
    root.querySelector("#fc-guestsRoom").value = 2;
    root.querySelector("#fc-guestsStaff").value = 16;
    DAY_IDS.forEach(
      (id, i) => (root.querySelector(`#fc-${id}`).value = SAMPLE_GUESTS[i])
    );
    refreshTable();
    onToast("Forecast reset to sample data");
  });

  refreshTable();
}