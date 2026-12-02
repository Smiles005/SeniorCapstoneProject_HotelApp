import {
  PRIORITIES,
  CATEGORIES,
  WO_STATUSES,
  WO_PLACEHOLDER_IMAGE,
  formatWorkOrderDate,
} from "../mock-data.js";
import { esc, readFileAsDataUrl, selectOptions } from "../utils.js";

export function renderWorkOrdersBrowse(main, workOrders, onOpenOrder) {
  const sorted = [...workOrders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const cards =
    sorted.length === 0
      ? '<p class="wo-empty">No work orders yet.</p>'
      : `<div class="wo-grid">${sorted.map(renderCard).join("")}</div>`;

  main.innerHTML = `
    <div class="wo-header">
      <h2 class="page-title">Maintenance Home</h2>
    </div>
    ${cards}`;

  main.querySelectorAll(".wo-card-img").forEach((img) => {
    img.addEventListener("error", () => {
      img.classList.add("placeholder");
      img.removeAttribute("src");
    });
  });

  main.querySelectorAll(".wo-card").forEach((card) => {
    card.addEventListener("click", () => onOpenOrder(card.dataset.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onOpenOrder(card.dataset.id);
      }
    });
  });
}

function renderCard(wo) {
  const src = wo.imageUrl ? String(wo.imageUrl).replace(/"/g, "&quot;") : "";
  const img = src
    ? `<img class="wo-card-img" src="${src}" alt="">`
    : '<div class="wo-card-img placeholder" role="img" aria-label="No photo">No photo</div>';

  return `
    <button type="button" class="wo-card" data-id="${esc(wo.id)}" aria-label="Edit work order for room ${wo.roomNumber}">
      ${img}
      <div class="wo-card-body">
        <p><strong>Room:</strong> Room #${wo.roomNumber}</p>
        <p><strong>Date:</strong> ${esc(formatWorkOrderDate(wo.createdAt))}</p>
        <p><strong>Requester:</strong> ${esc(wo.requester)}</p>
        <p><strong>Priority:</strong> ${esc(wo.priority)}</p>
        <p><strong>Category:</strong> ${esc(wo.category)}</p>
        <p><strong>Description:</strong> ${esc(wo.description)}</p>
        <p><strong>Status:</strong> ${esc(wo.status)}</p>
      </div>
    </button>`;
}

export function showWorkOrderForm({
  win,
  scrim,
  room,
  onCloseAll,
  onBackToRoom,
  onSubmit,
  stopTimer,
}) {
  stopTimer();

  const priorityOpts = PRIORITIES.map(
    (p) => `<option value="${p}">${p}</option>`
  ).join("");
  const categoryOpts = CATEGORIES.map(
    (c) => `<option value="${c}">${c}</option>`
  ).join("");

  win.innerHTML = `
    <div class="bar">
      <span id="win-title">SUBMIT WORK ORDER</span>
      <button type="button" aria-label="Close" id="modal-close">✕</button>
    </div>
    <div class="body wo-form-body">
      <h2 class="wo">Create Work Order for: Room ${room.number}</h2>
      <label for="wo-requestor">Requestor</label>
      <input class="f" id="wo-requestor" name="requestor" autocomplete="name">
      <label for="wo-priority">Priority</label>
      <select class="f" id="wo-priority" name="priority">
        <option value=""></option>
        ${priorityOpts}
      </select>
      <label for="wo-category">Category</label>
      <select class="f" id="wo-category" name="category">
        <option value=""></option>
        ${categoryOpts}
      </select>
      <label for="wo-details">Add Details:</label>
      <textarea class="f" id="wo-details" name="details"></textarea>
      <div class="file-row">
        <input type="file" id="wo-file" class="f" accept="image/*" aria-label="Choose file">
        <p class="file-name" id="wo-file-name"></p>
      </div>
      <p class="hint err" id="wo-err" role="alert"></p>
      <div class="acts">
        <button type="button" class="btn grey" id="wo-cancel">Cancel</button>
        <button type="button" class="btn sm" id="wo-submit">Submit</button>
      </div>
    </div>`;

  scrim.classList.add("on");
  win.querySelector("#modal-close").focus();

  const err = win.querySelector("#wo-err");
  const fileInput = win.querySelector("#wo-file");
  const fileNameEl = win.querySelector("#wo-file-name");

  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    fileNameEl.textContent = f ? `Selected: ${f.name}` : "";
  });

  win.querySelector("#modal-close").addEventListener("click", onCloseAll);
  win.querySelector("#wo-cancel").addEventListener("click", () =>
    onBackToRoom(room.number)
  );

  win.querySelector("#wo-submit").addEventListener("click", async () => {
    const requestor = win.querySelector("#wo-requestor").value.trim();
    const priority = win.querySelector("#wo-priority").value;
    const category = win.querySelector("#wo-category").value;
    const description = win.querySelector("#wo-details").value.trim();

    const missing = [];
    if (!requestor) missing.push("Requestor");
    if (!priority) missing.push("Priority");
    if (!category) missing.push("Category");
    if (missing.length) {
      err.textContent = `Please complete: ${missing.join(", ")}`;
      return;
    }
    err.textContent = "";

    let imageUrl = WO_PLACEHOLDER_IMAGE;
    const file = fileInput.files[0];
    if (file && file.type.startsWith("image/")) {
      imageUrl = await readFileAsDataUrl(file);
    }

    const order = {
      id: `wo-${Date.now()}`,
      roomNumber: room.number,
      createdAt: new Date().toISOString(),
      requester: requestor,
      priority,
      category,
      description: description || `${category} issue reported from housekeeping`,
      status: "Open",
      imageUrl,
    };

    room.comments.push(`Work order: ${category} (${priority})`);
    if (!room.displayComment || room.displayComment === "N/A") {
      room.displayComment = room.comments[room.comments.length - 1];
    }

    onSubmit(order, room);
  });
}

export function showWorkOrderEdit({
  win,
  scrim,
  order,
  onClose,
  onSave,
}) {
  win.innerHTML = `
    <div class="bar">
      <span id="win-title">EDIT WORK ORDER</span>
      <button type="button" aria-label="Close" id="modal-close">✕</button>
    </div>
    <div class="body wo-form-body wo-edit-body">
      <h2 class="wo">Work Order — Room ${esc(order.roomNumber)}</h2>
      <p class="hint wo-meta">Created: ${esc(formatWorkOrderDate(order.createdAt))}</p>
      <label for="wo-edit-room">Room number</label>
      <input class="f" id="wo-edit-room" type="number" min="100" max="999" value="${order.roomNumber}">
      <label for="wo-edit-requestor">Requestor</label>
      <input class="f" id="wo-edit-requestor" autocomplete="name" value="${esc(order.requester)}">
      <label for="wo-edit-priority">Priority</label>
      <select class="f" id="wo-edit-priority">${selectOptions(PRIORITIES, order.priority, false)}</select>
      <label for="wo-edit-category">Category</label>
      <select class="f" id="wo-edit-category">${selectOptions(CATEGORIES, order.category, false)}</select>
      <label for="wo-edit-status">Status</label>
      <select class="f" id="wo-edit-status">${selectOptions(WO_STATUSES, order.status, false)}</select>
      <label for="wo-edit-details">Description</label>
      <textarea class="f" id="wo-edit-details">${esc(order.description)}</textarea>
      <div class="file-row">
        <label for="wo-edit-file" class="file-label">Replace photo (optional)</label>
        <input type="file" id="wo-edit-file" accept="image/*" aria-label="Choose photo">
        <p class="file-name" id="wo-edit-file-name"></p>
      </div>
      <p class="hint err" id="wo-edit-err" role="alert"></p>
      <div class="acts">
        <button type="button" class="btn grey" id="wo-edit-cancel">Cancel</button>
        <button type="button" class="btn sm" id="wo-edit-save">Save</button>
      </div>
    </div>`;

  scrim.classList.add("on");
  win.querySelector("#modal-close").focus();

  const err = win.querySelector("#wo-edit-err");
  const fileInput = win.querySelector("#wo-edit-file");
  const fileNameEl = win.querySelector("#wo-edit-file-name");
  let imageUrl = order.imageUrl || WO_PLACEHOLDER_IMAGE;

  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    fileNameEl.textContent = f ? `Selected: ${f.name}` : "";
  });

  const close = () => onClose();
  win.querySelector("#modal-close").addEventListener("click", close);
  win.querySelector("#wo-edit-cancel").addEventListener("click", close);

  win.querySelector("#wo-edit-save").addEventListener("click", async () => {
    const roomRaw = win.querySelector("#wo-edit-room").value.trim();
    const roomNumber = Number(roomRaw);
    const requester = win.querySelector("#wo-edit-requestor").value.trim();
    const priority = win.querySelector("#wo-edit-priority").value;
    const category = win.querySelector("#wo-edit-category").value;
    const status = win.querySelector("#wo-edit-status").value;
    const description = win.querySelector("#wo-edit-details").value.trim();

    const missing = [];
    if (!roomRaw || !Number.isFinite(roomNumber)) missing.push("Room number");
    if (!requester) missing.push("Requestor");
    if (!priority) missing.push("Priority");
    if (!category) missing.push("Category");
    if (!status) missing.push("Status");
    if (missing.length) {
      err.textContent = `Please complete: ${missing.join(", ")}`;
      return;
    }
    err.textContent = "";

    const file = fileInput.files[0];
    if (file && file.type.startsWith("image/")) {
      imageUrl = await readFileAsDataUrl(file);
    }

    onSave({
      ...order,
      roomNumber,
      requester,
      priority,
      category,
      status,
      description: description || order.description,
      imageUrl,
    });
  });
}
