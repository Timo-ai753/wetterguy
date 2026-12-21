// timeline.js – day tabs, hourly timeline, star and marker.
// Week 4: click an hour to select it.
// TO BE IMPLEMENTED (week 5): drag the marker, green "good" hours, arrow keys.

const FIRST_HOUR = 6;    // the timeline shows 6:00 ...
const LAST_HOUR = 23;    // ... until 23:00

function renderTimeline() {
  renderDayTabs();

  const timeline = document.getElementById("timeline");
  timeline.innerHTML = "";

  const dayHours = App.hours
    .map((h, index) => ({ h, index }))
    .filter(({ h }) => h.day === App.state.day && h.hour >= FIRST_HOUR && h.hour <= LAST_HOUR);

  if (dayHours.length === 0) {
    timeline.textContent = "Loading weather …";
    return;
  }

  dayHours.forEach(({ h, index }) => {
    const slot = document.createElement("button");
    slot.className = "slot";
    slot.dataset.index = index;
    slot.setAttribute("aria-label", h.hour + ":00, " + h.temp + " degrees, rain " + h.rain + " percent");
    if (index === App.state.hour) slot.classList.add("selected");

    slot.innerHTML =
      '<span class="slot-hour">' + h.hour + ':00</span>' +
      '<span class="slot-temp">' + h.temp + '°</span>' +
      '<span class="rain-bar" style="opacity:' + (h.rain / 100) + '"></span>';

    if (App.best[App.state.day] === index) {
      const star = document.createElement("span");
      star.className = "star";
      star.textContent = "★";
      star.title = "Best time for your activity";
      slot.appendChild(star);
    }

    slot.addEventListener("click", () => selectHour(index));
    timeline.appendChild(slot);
  });

  addMarker(timeline);

  let hint = document.querySelector(".timeline-hint");
  if (!hint) {
    hint = document.createElement("p");
    hint.className = "timeline-hint";
    timeline.after(hint);
  }
  hint.innerHTML = (App.state.activity
      ? "Click an hour to see its weather. ★ = best time. "
      : "Choose an activity on the left to see the best time ★. ") +
    '<span class="todo">TO BE IMPLEMENTED</span> drag the ▼ marker, show all good hours';
}

function renderDayTabs() {
  const tabs = document.getElementById("day-tabs");
  tabs.innerHTML = "";
  const names = ["Today", "Tomorrow", dayName(2)];
  names.forEach((name, day) => {
    const tab = document.createElement("button");
    tab.className = "day-tab" + (App.state.day === day ? " selected" : "");
    tab.textContent = name;
    tab.addEventListener("click", () => selectDay(day));
    tabs.appendChild(tab);
  });
}

function dayName(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-GB", { weekday: "long" });
}

function selectDay(day) {
  App.state.day = day;
  // Jump to the star of that day, or to 12:00 if there is no activity yet
  const best = App.best[day];
  App.state.hour = best !== undefined
    ? best
    : App.hours.findIndex(h => h.day === day && h.hour === 12);
  App.update();
}

function selectHour(index) {
  if (index === App.state.hour) return;
  App.state.hour = index;
  App.update();
}

// The marker shows the selected hour. Dragging it: TO BE IMPLEMENTED
function addMarker(timeline) {
  const selected = timeline.querySelector(".slot.selected");
  if (!selected) return;
  const marker = document.createElement("div");
  marker.className = "marker";
  marker.title = "Selected hour";
  marker.style.left = (selected.offsetLeft + selected.offsetWidth / 2) + "px";
  timeline.appendChild(marker);
}
