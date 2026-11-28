const trips = [
  {
    id: 1,
    destination: "Kyoto",
    country: "Japan",
    startDate: "2027-02-14",
    status: "Booked",
    travellers: 2,
    budget: 3200,
    booked: 2140,
    transport: "Rail"
  },
  {
    id: 2,
    destination: "Da Nang",
    country: "Vietnam",
    startDate: "2027-04-03",
    status: "Planning",
    travellers: 3,
    budget: 2400,
    booked: 620,
    transport: "Flight"
  },
  {
    id: 3,
    destination: "Melbourne",
    country: "Australia",
    startDate: "2027-06-19",
    status: "Researching",
    travellers: 2,
    budget: 4100,
    booked: 0,
    transport: "Flight"
  },
  {
    id: 4,
    destination: "Penang",
    country: "Malaysia",
    startDate: "2027-08-07",
    status: "Booked",
    travellers: 4,
    budget: 1800,
    booked: 1280,
    transport: "Coach"
  },
  {
    id: 5,
    destination: "Seoul",
    country: "South Korea",
    startDate: "2027-10-22",
    status: "Planning",
    travellers: 2,
    budget: 3600,
    booked: 940,
    transport: "Flight"
  },
  {
    id: 6,
    destination: "Hobart",
    country: "Australia",
    startDate: "2027-12-05",
    status: "Idea",
    travellers: 2,
    budget: 2900,
    booked: 0,
    transport: "Flight"
  }
];

const BUDGET_STORAGE_KEY = "trip-thread-budget-target";
const DEFAULT_BUDGET_TARGET = 20000;

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function parseLocalDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(parseLocalDate(dateString));
}

function sortTripsByDate(items) {
  return [...items].sort((a, b) => a.startDate.localeCompare(b.startDate));
}

function getTripSummary(items) {
  return items.reduce(
    (summary, trip) => ({
      count: summary.count + 1,
      budget: summary.budget + trip.budget,
      booked: summary.booked + trip.booked,
      travellers: summary.travellers + trip.travellers
    }),
    { count: 0, budget: 0, booked: 0, travellers: 0 }
  );
}

function getNextTrip(items) {
  return sortTripsByDate(items)[0] || null;
}

function normalizeBudgetTarget(value, fallback = DEFAULT_BUDGET_TARGET) {
  const target = Number(value);
  return Number.isFinite(target) && target > 0 ? target : fallback;
}

function getBudgetSnapshot(items, targetValue) {
  const target = normalizeBudgetTarget(targetValue);
  const planned = items.reduce((total, trip) => total + trip.budget, 0);
  const remaining = target - planned;

  return {
    target,
    planned,
    remaining,
    percent: Math.round((planned / target) * 100)
  };
}

function loadBudgetTarget(storage) {
  try {
    return normalizeBudgetTarget(storage.getItem(BUDGET_STORAGE_KEY));
  } catch {
    return DEFAULT_BUDGET_TARGET;
  }
}

function saveBudgetTarget(storage, value) {
  const target = normalizeBudgetTarget(value);
  storage.setItem(BUDGET_STORAGE_KEY, String(target));
  return target;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createTripRow(trip) {
  return `
    <tr>
      <td>
        ${escapeHtml(trip.destination)}
        <span class="destination-meta">${escapeHtml(trip.country)} · ${escapeHtml(trip.transport)}</span>
      </td>
      <td>${formatDate(trip.startDate)}</td>
      <td><span class="status-pill">${escapeHtml(trip.status)}</span></td>
      <td>${trip.travellers}</td>
      <td>${formatCurrency(trip.budget)}</td>
      <td>${formatCurrency(trip.booked)}</td>
    </tr>
  `;
}

function renderSummary(items) {
  const summary = getTripSummary(items);
  const nextTrip = getNextTrip(items);

  document.querySelector("#tripCount").textContent = summary.count;
  document.querySelector("#totalBudget").textContent = formatCurrency(summary.budget);
  document.querySelector("#bookedSpend").textContent = formatCurrency(summary.booked);
  document.querySelector("#travellerCount").textContent = summary.travellers;
  document.querySelector("#nextTrip").textContent = nextTrip
    ? `${nextTrip.destination} · ${formatDate(nextTrip.startDate)}`
    : "No trips planned";
}

function renderTrips(items) {
  document.querySelector("#tripRows").innerHTML = sortTripsByDate(items)
    .map(createTripRow)
    .join("");
  document.querySelector("#tripStatus").textContent = `${items.length} trips · sorted by departure date`;
}

function renderBudgetTarget(items, targetValue) {
  const snapshot = getBudgetSnapshot(items, targetValue);
  const progress = document.querySelector("#budgetProgress");

  document.querySelector("#budgetTarget").value = snapshot.target;
  document.querySelector("#budgetPlanned").textContent = `${formatCurrency(snapshot.planned)} planned`;
  document.querySelector("#budgetRemaining").textContent = snapshot.remaining >= 0
    ? `${formatCurrency(snapshot.remaining)} remains below the target`
    : `${formatCurrency(Math.abs(snapshot.remaining))} over the target`;
  progress.value = Math.min(snapshot.percent, 100);
  progress.textContent = `${snapshot.percent}%`;
  progress.setAttribute("aria-label", `${snapshot.percent}% of the annual travel budget planned`);
}

function setupBudgetTarget(items, storage) {
  renderBudgetTarget(items, loadBudgetTarget(storage));
  document.querySelector("#budgetForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const target = saveBudgetTarget(storage, document.querySelector("#budgetTarget").value);
    renderBudgetTarget(items, target);
  });
}

function init() {
  renderSummary(trips);
  renderTrips(trips);
  setupBudgetTarget(trips, window.localStorage);
}

if (typeof document !== "undefined") {
  init();
}

if (typeof module !== "undefined") {
  module.exports = {
    createTripRow,
    escapeHtml,
    formatCurrency,
    formatDate,
    getBudgetSnapshot,
    getNextTrip,
    getTripSummary,
    loadBudgetTarget,
    normalizeBudgetTarget,
    parseLocalDate,
    sortTripsByDate,
    saveBudgetTarget,
    trips
  };
}
