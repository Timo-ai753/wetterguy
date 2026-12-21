// dialogs.js – tutorial, preferences, own activity and location dialogs.
// Own activities are saved in the browser and appear in the activity list.
// TO BE IMPLEMENTED: preferences and a new location (only a preview for now).

const TUTORIAL_STEPS = [
  { title: "Welcome to wetterguy!", text: "Choose an activity on the left, for example Running." },
  { title: "The star ★", text: "The ★ on the timeline marks the best time for your activity." },
  { title: "The timeline", text: "Click an hour to see its weather and the right clothes." }
];

// What the planned dialogs will contain (shown as a preview)
const PLANNED_DIALOGS = {
  prefs: {
    title: "Preferences",
    text: "Here you will be able to say if you feel cold or warm easily. The clothes and the best time will adapt to you.",
    fields: ["( ) I feel cold easily", "( ) Normal", "( ) I feel warm easily"]
  },
  location: {
    title: "Change location",
    text: "Here you will be able to search for another city.",
    fields: ["City: ________   [Search]"]
  }
};

function openDialog(name) {
  const layer = document.getElementById("dialog-layer");
  layer.innerHTML = "";
  if (name === "tutorial") layer.appendChild(tutorialDialog());
  else if (name === "activity") layer.appendChild(activityDialog());
  else layer.appendChild(plannedDialog(PLANNED_DIALOGS[name]));
  layer.hidden = false;
  const first = layer.querySelector("input, button.primary");
  if (first) first.focus();
}

function closeDialog() {
  const layer = document.getElementById("dialog-layer");
  layer.hidden = true;
  layer.innerHTML = "";
}

// Close with Escape or by clicking next to the dialog
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDialog(); });
document.addEventListener("click", e => { if (e.target.id === "dialog-layer") closeDialog(); });

function makeDialog(html) {
  const box = document.createElement("div");
  box.className = "dialog";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.innerHTML = html;
  return box;
}

// ---------- Tutorial (short and skippable, feedback from the paper test) ----------
function tutorialDialog(step = 0) {
  const s = TUTORIAL_STEPS[step];
  const last = step === TUTORIAL_STEPS.length - 1;
  const box = makeDialog(
    "<h3>" + s.title + "</h3><p>" + s.text + "</p>" +
    '<p class="step">' + (step + 1) + " / " + TUTORIAL_STEPS.length + "</p>" +
    '<div class="dialog-buttons">' +
      '<button class="btn" data-action="skip">Skip</button>' +
      '<button class="btn primary" data-action="next">' + (last ? "Let's go!" : "Next") + "</button>" +
    "</div>"
  );
  box.querySelector('[data-action="skip"]').addEventListener("click", finishTutorial);
  box.querySelector('[data-action="next"]').addEventListener("click", () => {
    if (last) return finishTutorial();
    const layer = document.getElementById("dialog-layer");
    layer.innerHTML = "";
    layer.appendChild(tutorialDialog(step + 1));
    layer.querySelector("button.primary").focus();
  });
  return box;
}

function finishTutorial() {
  localStorage.setItem("wetterguy-tutorial-seen", "yes");
  closeDialog();
}

// ---------- Planned dialogs (preview only) ----------
function plannedDialog(d) {
  const box = makeDialog(
    "<h3>" + d.title + ' <span class="todo">TO BE IMPLEMENTED</span></h3>' +
    "<p>" + d.text + "</p>" +
    '<div class="planned-fields">' + d.fields.map(f => "<p>" + f + "</p>").join("") + "</div>" +
    '<div class="dialog-buttons"><button class="btn primary" data-action="close">Close</button></div>'
  );
  box.querySelector('[data-action="close"]').addEventListener("click", closeDialog);
  return box;
}

// ---------- Own activity ----------
// Each activity can only be added once ("Football" and "football" are the same)
function activityExists(name) {
  return Object.values(App.activities).some(a => a.label.toLowerCase() === name.toLowerCase());
}

// Finds a fitting icon for the name of an own activity.
// Longer names come first ("table tennis" before "tennis").
const ACTIVITY_ICONS = {
  "american football": "🏈", "table tennis": "🏓",
  football: "⚽", soccer: "⚽", "fußball": "⚽",
  basketball: "🏀", 
  volleyball: "🏐", 
  handball: "🤾", 
  baseball: "⚾", 
  rugby: "🏉",
  tennis: "🎾", 
  badminton: "🏸", 
  golf: "⛳", 
  hockey: "🏑",
  swimming: "🏊", 
  skiing: "⛷️", 
  climbing: "🧗", 
  riding: "🏇", 
  fishing: "🎣",
  yoga: "🧘", 
  picnic: "🧺", 
  camping: "⛺",
  running: "🏃", 
  jogging: "🏃", 
  walking: "🚶", 
  hiking: "🥾", 
  cycling: "🚴"
};

function chooseIcon(name) {
  const text = name.toLowerCase();
  const word = Object.keys(ACTIVITY_ICONS).find(w => text.includes(w));
  return word ? ACTIVITY_ICONS[word] : "⭐";   // star for unknown activities
}

function activityDialog() {
  const box = makeDialog(
    "<h3>Add your own activity</h3>" +
    '<label for="act-name">Name</label><input id="act-name" type="text" placeholder="e.g. Football">' +
    "<label>Ideal temperature</label>" +
    'from <input id="act-min" type="number" value="10" style="width:70px"> °C ' +
    'to <input id="act-max" type="number" value="22" style="width:70px"> °C' +
    '<label><input id="act-rain" type="checkbox"> Rain is ok</label>' +
    '<label><input id="act-sun" type="checkbox" checked> Sun is ok</label>' +
    '<label><input id="act-cloud" type="checkbox" checked> Cloud is ok</label>' +
    '<label><input id="act-wind" type="checkbox"> Wind is ok</label>' +
    '<p id="act-error" class="error" role="alert" hidden></p>' +
    '<div class="dialog-buttons">' +
      '<button class="btn" data-action="cancel">Cancel</button>' +
      '<button class="btn primary" data-action="save">Save</button>' +
    "</div>"
  );
  box.querySelector('[data-action="cancel"]').addEventListener("click", closeDialog);
  box.querySelector('[data-action="save"]').addEventListener("click", () => {
    const name = box.querySelector("#act-name").value.trim();
    const error = box.querySelector("#act-error");
    if (!name) {
      error.textContent = "Please enter a name.";
      error.hidden = false;
      return;
    }
    if (activityExists(name)) {
      error.textContent = '"' + name + '" is already in your activity list.';
      error.hidden = false;
      return;
    }
    let min = Number(box.querySelector("#act-min").value);
    let max = Number(box.querySelector("#act-max").value);
    if (min > max) [min, max] = [max, min];

    const key = "own-" + name.toLowerCase();
    App.activities[key] = {
      label: name, icon: chooseIcon(name), tempMin: min, tempMax: max,
      rainOk: box.querySelector("#act-rain").checked,
      windOk: box.querySelector("#act-wind").checked,
      sunOk: box.querySelector("#act-sun").checked,
      cloudOk: box.querySelector("#act-cloud").checked,
      own: true
    };
    saveOwnActivities();
    closeDialog();
    selectActivity(key);   // the new activity is chosen and appears in the list
  });
  return box;
}

// ---------- Confirmation before an activity is deleted ----------
function openDeleteDialog(key) {
  const box = makeDialog(
    "<h3>Delete activity?</h3>" +
    '<p>Are you sure you want to delete <strong class="delete-name"></strong>?</p>' +
    '<div class="dialog-buttons">' +
      '<button class="btn" data-action="cancel">Cancel</button>' +
      '<button class="btn danger" data-action="delete">Delete</button>' +
    "</div>"
  );
  box.querySelector(".delete-name").textContent = App.activities[key].label;
  box.addEventListener("click", e => e.stopPropagation());   // keep the activity list open
  box.querySelector('[data-action="cancel"]').addEventListener("click", closeDialog);
  box.querySelector('[data-action="delete"]').addEventListener("click", () => {
    closeDialog();
    deleteActivity(key);
  });

  const layer = document.getElementById("dialog-layer");
  layer.innerHTML = "";
  layer.appendChild(box);
  layer.hidden = false;
  box.querySelector('[data-action="cancel"]').focus();   // Enter does not delete by accident
}

// ---------- Saving activities in the browser ----------
function saveOwnActivities() {
  const own = Object.fromEntries(Object.entries(App.activities).filter(([, a]) => a.own));
  localStorage.setItem("wetterguy-activities", JSON.stringify(own));
}

// Remembers which default activities (e.g. Running) were deleted
function saveDeletedActivity(key) {
  const deleted = JSON.parse(localStorage.getItem("wetterguy-deleted") || "[]");
  localStorage.setItem("wetterguy-deleted", JSON.stringify([...deleted, key]));
}

function loadSavedSettings() {
  try {
    const own = JSON.parse(localStorage.getItem("wetterguy-activities") || "{}");
    Object.values(own).forEach(a => { a.icon = chooseIcon(a.label); });
    Object.assign(App.activities, own);
    JSON.parse(localStorage.getItem("wetterguy-deleted") || "[]").forEach(key => delete App.activities[key]);
  } catch (err) {
    console.warn("Saved activities could not be read", err);
  }
}
