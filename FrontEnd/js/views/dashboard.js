import { esc } from "../utils.js";

let pieChart = null;

function loadChartJs() {
  if (typeof Chart !== "undefined") return Promise.resolve();
  const existing = document.querySelector("script[data-chartjs]");
  if (existing) {
    return new Promise((resolve, reject) => {
      if (typeof Chart !== "undefined") resolve();
      else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Chart.js failed")), {
          once: true,
        });
      }
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js";
    script.dataset.chartjs = "1";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Chart.js failed to load"));
    document.head.appendChild(script);
  });
}

function countByStatus(rooms) {
  const counts = { grn: 0, yel: 0, red: 0 };
  for (const r of rooms) {
    if (counts[r.status] !== undefined) counts[r.status] += 1;
  }
  return counts;
}

function formatTimer(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

const RECENT_REPORTS = [
  "Room 101 - Safety Issue",
  "Room 204 - Maintenance",
  "Room 102 - Cleanliness",
];

function woPreviewLines(workOrders) {
  const sorted = [...workOrders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  return sorted.slice(0, 3).map((wo, i) => {
    const num = String(i + 1).padStart(3, "0");
    const label = wo.description || wo.category;
    return `WO#${num} ${label}`;
  });
}

function mountPieChart(main, counts) {
  const canvas = main.querySelector("#dash-pie");
  if (!canvas || typeof Chart === "undefined") return;

  pieChart = new Chart(canvas.getContext("2d"), {
    type: "pie",
    data: {
      labels: ["Done", "Waiting for Inspection", "Needs Work"],
      datasets: [
        {
          data: [counts.grn, counts.yel, counts.red],
          backgroundColor: ["#10b981", "#f59e0b", "#ef4444"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1,
      plugins: {
        legend: { position: "top", labels: { boxWidth: 12, font: { size: 11 } } },
        title: { display: true, text: "Room Progress", font: { size: 13 } },
      },
    },
  });
}

export function renderDashboard(main, ctx) {
  const { rooms, workOrders, timerSecs = 0, onNavigateTab, onStub } = ctx;

  if (pieChart) {
    pieChart.destroy();
    pieChart = null;
  }

  const counts = countByStatus(rooms);
  const openWoCount = workOrders.filter(
    (w) => w.status === "Open" || w.status === "In Progress"
  ).length;
  const snapshot = rooms.slice(0, 4);
  const assignedCount = rooms.filter((r) => r.status === "yel").length;
  const highPriority = workOrders.filter(
    (w) => w.priority === "Urgent" || w.priority === "High"
  ).length;
  const inspectionsDue = Math.max(assignedCount, 1);

  const woLines = woPreviewLines(workOrders);
  const woList =
    woLines.length > 0
      ? woLines.map((line) => `<li>${esc(line)}</li>`).join("")
      : "<li>No work orders yet</li>";

  main.innerHTML = `
    <div class="dash">
      <h2 class="page-title">Manager Dashboard</h2>
      <div class="dash-grid">
        <section class="dash-card">
          <h3>Room Overview</h3>
          <div class="dash-chart-wrap">
            <canvas id="dash-pie" class="dash-chart" aria-label="Room progress pie chart"></canvas>
          </div>
        </section>

        <section class="dash-card">
          <h3>Work Orders</h3>
          <div class="dash-big dash-yel">${openWoCount}</div>
        </section>

        <section class="dash-card">
          <h3>Room Snapshot</h3>
          ${snapshot
            .map(
              (r) =>
                `<span class="dash-snap ${esc(r.status)}">${esc(r.number)}</span>`
            )
            .join("")}
        </section>

        <section class="dash-card">
          <h3>Inspector Activity</h3>
          <p>${assignedCount} Rooms Assigned</p>
          <p>Timer Running: ${formatTimer(timerSecs)}</p>
          <button type="button" class="dash-link" data-goto-tab="H">View Housekeeping</button>
        </section>

        <section class="dash-card">
          <h3>Recent Reports</h3>
          <ul>
            ${RECENT_REPORTS.map((line) => `<li>${esc(line)}</li>`).join("")}
          </ul>
          <button type="button" class="dash-link" data-stub="Reports are not part of this prototype">
            View All Reports
          </button>
        </section>

        <section class="dash-card">
          <h3>Work Order Preview</h3>
          <ul>${woList}</ul>
          <button type="button" class="dash-link" data-goto-tab="M">Open Work Orders</button>
        </section>

        <section class="dash-card">
          <h3>Forecast</h3>
          <p>${inspectionsDue} Inspections Due Tomorrow</p>
          <p>${highPriority} High Priority Alerts</p>
          <button type="button" class="dash-link" data-goto-tab="F">View Forecast</button>
        </section>
      </div>
    </div>`;

  main.querySelectorAll("[data-goto-tab]").forEach((btn) => {
    btn.addEventListener("click", () => onNavigateTab(btn.dataset.gotoTab));
  });
  main.querySelectorAll("[data-stub]").forEach((btn) => {
    btn.addEventListener("click", () => onStub(btn.dataset.stub));
  });

  loadChartJs()
    .then(() => mountPieChart(main, counts))
    .catch(() => onStub("Could not load chart (check network connection)"));
}