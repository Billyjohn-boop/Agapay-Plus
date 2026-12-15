"use strict";

const barangays = [
  "Cabangahan",
  "Cansaga",
  "Casili",
  "Danglag",
  "Garing",
  "Jugan",
  "Lamac",
  "Lanipga",
  "Nangka",
  "Panas",
  "Panoypoy",
  "Pitogo",
  "Poblacion Occidental",
  "Poblacion Oriental",
  "Polog",
  "Pulpogan",
  "Sacsac",
  "Tayud",
  "Tilhaong",
  "Tolotolo",
  "Tugbongan"
];



const viewNames = {
  home: "Home",
  appointment: "Appointment"
};

const views = document.querySelectorAll(".view");
const navigationButtons = document.querySelectorAll("[data-view]");
const pageLabel = document.getElementById("current-page");
const appShell = document.getElementById("app-shell");
const barangayPicker = document.getElementById("barangay-picker");
const barangaySearch = document.getElementById("barangay-search");
const barangayOptions = document.getElementById("barangay-options");
const barangayNoResults = document.getElementById("barangay-no-results");
const selectedBarangayLabel = document.getElementById("selected-barangay");
const barangayFilterLabel = document.getElementById("barangay-filter-label");
const announcementCards = document.querySelectorAll(".announcement-card");
const announcementFilters = document.querySelectorAll("[data-announcement-scope]");
const announcementEmpty = document.getElementById("announcement-empty");
function filterBarangays(query = "") {
  const searchTerm = query.trim().toLocaleLowerCase();
  let visibleCount = 0;

  barangayOptions.querySelectorAll("button").forEach((button) => {
    const matches = button.textContent.toLocaleLowerCase().includes(searchTerm);
    button.hidden = !matches;
    if (matches) {
      visibleCount += 1;
    }
  });

  barangayNoResults.hidden = visibleCount > 0;
}

function showAnnouncements(scope) {
  let visibleCount = 0;

  announcementCards.forEach((card) => {
    const visible = card.dataset.scope === scope;
    card.hidden = !visible;
    if (visible) {
      visibleCount += 1;
    }
  });

  announcementFilters.forEach((button) => {
    const active = button.dataset.announcementScope === scope;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  announcementEmpty.hidden = visibleCount > 0;
}

function setBarangay(name) {
  localStorage.setItem("agapayPlusBarangay", name);
  selectedBarangayLabel.textContent = name;
  selectedBarangayLabel.setAttribute("aria-label", `Selected barangay: ${name}`);
  barangayFilterLabel.textContent = `${name} announcements`;
  document.getElementById("barangay-announcement-label").textContent = `${name.toUpperCase()} BARANGAY`;
  document.getElementById("barangay-health-center").textContent = `${name} Barangay Health Center`;
  document.getElementById("barangay-office").textContent = `${name} Barangay Office`;

  barangayOptions.querySelectorAll("button").forEach((button) => {
    button.classList.toggle("selected", button.dataset.barangay === name);
  });

  appShell.hidden = false;
  barangayPicker.hidden = true;
  showAnnouncements("barangay");
  showView("home");
}

barangays.forEach((name) => {
  const option = document.createElement("button");
  option.type = "button";
  option.className = "barangay-option";
  option.textContent = name;
  option.dataset.barangay = name;
  option.addEventListener("click", () => setBarangay(name));
  barangayOptions.append(option);
});

barangaySearch.addEventListener("input", () => filterBarangays(barangaySearch.value));
announcementFilters.forEach((button) => {
  button.addEventListener("click", () => showAnnouncements(button.dataset.announcementScope));
});
document.getElementById("change-barangay").addEventListener("click", () => {
  appShell.hidden = true;
  barangayPicker.hidden = false;
  barangaySearch.value = "";
  filterBarangays();
  barangaySearch.focus();
});

function showView(name, updateHistory = true) {
  if (!Object.prototype.hasOwnProperty.call(viewNames, name)) {
    name = "home";
  }

  views.forEach((view) => {
    const active = view.id === `${name}-view`;
    view.hidden = !active;
    view.classList.toggle("active", active);
  });

  navigationButtons.forEach((button) => {
    const active = button.dataset.view === name;
    button.classList.toggle("active", active);
    if (active) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  pageLabel.textContent = viewNames[name];
  if (updateHistory) {
    history.replaceState(null, "", `#${name}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navigationButtons.forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.go));
});

window.addEventListener("hashchange", () => {
  showView(window.location.hash.slice(1), false);
});

const savedBarangay = localStorage.getItem("agapayPlusBarangay");
if (barangays.includes(savedBarangay)) {
  const savedOption = barangayOptions.querySelector(`[data-barangay="${CSS.escape(savedBarangay)}"]`);
  if (savedOption) savedOption.classList.add("selected");
}

if (barangays.includes(savedBarangay)) {
  try {
    history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
  } catch (error) {
    console.warn("Could not clean the home navigation URL.", error);
  }
  setBarangay(savedBarangay);
} else {
  appShell.hidden = true;
  barangayPicker.hidden = false;
}

const todayLabel = document.getElementById("today-label");
const appointmentDate = document.getElementById("appointment-date");
const today = new Date();
todayLabel.textContent = new Intl.DateTimeFormat("en-PH", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric"
}).format(today);

const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
appointmentDate.min = localDate;

const appointmentForm = document.getElementById("appointment-form");
const appointmentSuccess = document.getElementById("appointment-success");

appointmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!appointmentForm.reportValidity()) {
    return;
  }

  const formData = new FormData(appointmentForm);
  const name = formData.get("name").trim();
  const reason = formData.get("reason");
  const date = new Date(`${formData.get("date")}T00:00:00`).toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  appointmentSuccess.textContent =
    `Thanks, ${name}. Your ${reason.toLowerCase()} appointment request for ${date} at ${formData.get("time")} is ready. Location: ${formData.get("sitio")}, ${formData.get("purok")}.`;
  appointmentSuccess.hidden = false;
  appointmentSuccess.focus();
});
