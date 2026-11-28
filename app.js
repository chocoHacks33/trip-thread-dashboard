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

function getCalendarStamp(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysUntilDate(dateString, referenceDate = new Date()) {
  const target = parseLocalDate(dateString);
  return Math.round((getCalendarStamp(target) - getCalendarStamp(referenceDate)) / 86400000);
}

function getUpcomingTrips(items, referenceDate = new Date(), windowDays = 90) {
  return sortTripsByDate(items).filter((trip) => {
    const daysUntil = daysUntilDate(trip.startDate, referenceDate);
    return daysUntil >= 0 && daysUntil <= windowDays;
  });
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

function renderDeparturePlanner(items, referenceDate = new Date()) {
  const upcoming = getUpcomingTrips(items, referenceDate);
  const list = document.querySelector("#departureList");

  list.innerHTML = upcoming.length
    ? upcoming.map((trip) => {
        const daysUntil = daysUntilDate(trip.startDate, referenceDate);
        const countdown = daysUntil === 0 ? "Departs today" : `${daysUntil} days to go`;
        return `
          <li>
            <strong>${escapeHtml(trip.destination)}</strong>
            <span>${formatDate(trip.startDate)} · ${countdown}</span>
            <span>${escapeHtml(trip.status)} · ${trip.travellers} traveller${trip.travellers === 1 ? "" : "s"}</span>
          </li>
        `;
      }).join("")
    : '<li class="empty-state">No departures in this window. Your next plans have room to breathe.</li>';

  document.querySelector("#departureStatus").textContent = `${upcoming.length} upcoming ${upcoming.length === 1 ? "trip" : "trips"}`;
}

function init() {
  renderSummary(trips);
  renderTrips(trips);
  renderDeparturePlanner(trips);
}

if (typeof document !== "undefined") {
  init();
}

if (typeof module !== "undefined") {
  module.exports = {
    createTripRow,
    daysUntilDate,
    escapeHtml,
    formatCurrency,
    formatDate,
    getNextTrip,
    getTripSummary,
    getUpcomingTrips,
    parseLocalDate,
    sortTripsByDate,
    trips
  };
}
