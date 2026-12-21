// activities.js – the activity button list on the left.
// One button shows the chosen activity. Clicking it opens the list of ALL activities
// (the four default ones and the user's own ones). "+ Own activity" stays below.

let activityMenuOpen = false;

function initActivityMenu() {
  const toggle = document.getElementById("activity-toggle");
  toggle.addEventListener("click", () => setActivityMenu(!activityMenuOpen));

  // Close the list with Escape or when clicking somewhere else
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") setActivityMenu(false);
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(".activities")) setActivityMenu(false);
  });
}

function setActivityMenu(open) {
  activityMenuOpen = open;
  document.getElementById("activity-list").hidden = !open;
  const toggle = document.getElementById("activity-toggle");
  toggle.setAttribute("aria-expanded", open);
  toggle.classList.toggle("open", open);
}

function renderActivityList() {
  // The toggle button shows the chosen activity
  const toggle = document.getElementById("activity-toggle");
  const chosen = App.activities[App.state.activity];
  toggle.textContent = (chosen ? chosen.icon + "  " + chosen.label : "Choose activity") + "  ▾";

  // The list shows all activities; own activities are at the end
  const list = document.getElementById("activity-list");
  list.innerHTML = "";
  Object.entries(App.activities).forEach(([key, act]) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.className = "activity" + (App.state.activity === key ? " selected" : "");
    btn.textContent = act.icon + "  " + act.label + (act.own ? "  (own)" : "");
    btn.setAttribute("aria-pressed", App.state.activity === key);
    btn.addEventListener("click", () => {
      setActivityMenu(false);
      selectActivity(key);
    });
    li.appendChild(btn);
    list.appendChild(li);
  });
}
