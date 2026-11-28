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

function protectSpreadsheetValue(value) {
  const text = String(value);
  return /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
}

function escapeCsvCell(value) {
  return `"${protectSpreadsheetValue(value).replaceAll('"', '""')}"`;
}

function buildTripsCsv(items) {
  const rows = [
    ["Destination", "Country", "Departure", "Status", "Travellers", "Budget USD", "Booked USD", "Transport"],
    ...sortTripsByDate(items).map((trip) => [
      trip.destination,
      trip.country,
      trip.startDate,
      trip.status,
      trip.travellers,
      trip.budget,
      trip.booked,
      trip.transport
    ])
  ];

  return rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
}

function downloadTripsCsv(items) {
  const blob = new Blob([buildTripsCsv(items)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "trip-thread-plans.csv";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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

function init() {
  renderSummary(trips);
  renderTrips(trips);
  document.querySelector("#exportTrips").addEventListener("click", () => downloadTripsCsv(trips));
}

if (typeof document !== "undefined") {
  init();
}

if (typeof module !== "undefined") {
  module.exports = {
    buildTripsCsv,
    createTripRow,
    escapeCsvCell,
    escapeHtml,
    formatCurrency,
    formatDate,
    getNextTrip,
    getTripSummary,
    parseLocalDate,
    protectSpreadsheetValue,
    sortTripsByDate,
    trips
  };
}
