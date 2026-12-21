// app.js – starts the app and keeps the shared state.
// then calls App.update() so that the whole page is redrawn.

window.App = {
  state: {
    activity: null,        
    day: 0,                
    hour: null,            
    location: { name: "Hannover", lat: 52.37, lon: 9.73 },
    prefs: { feelsCold: false, feelsWarm: false },   // TO BE IMPLEMENTED: preferences dialog
    demoData: false        // true when the API could not be reached
  },

  // Ideal conditions per activity (used by weather.js to find the best time)
  activities: {
    running: { label: "Running", icon: "🏃", tempMin: 8,  tempMax: 20, rainOk: false, windOk: false },
    walking: { label: "Walking", icon: "🚶", tempMin: 5,  tempMax: 26, rainOk: true,  windOk: true  },
    hiking:  { label: "Hiking",  icon: "🥾", tempMin: 8,  tempMax: 24, rainOk: false, windOk: true  },
    cycling: { label: "Cycling", icon: "🚴", tempMin: 10, tempMax: 26, rainOk: false, windOk: false }
  },

  hours: [],   
  scores: [],  
  best: [],    

  update() {
    callIfReady("renderActivityList");
    callIfReady("renderTimeline");
    callIfReady("renderCharacter", App.selectedHour());
    callIfReady("renderDetails", App.selectedHour());
  },

  selectedHour() {
    return App.state.hour === null ? null : App.hours[App.state.hour];
  }
};


function callIfReady(name, ...args) {
  if (typeof window[name] === "function") {
    return window[name](...args);
  }
  console.warn(name + "() – TO BE IMPLEMENTED");
}


function selectActivity(key) {
  App.state.activity = key;
  App.best = callIfReady("findBestTimes", App.hours, App.activities[key]) || [];
  const bestToday = App.best[App.state.day];
  if (bestToday !== undefined) App.state.hour = bestToday;
  App.update();
}


async function loadWeather() {
  const loc = App.state.location;
  document.getElementById("location-name").textContent = loc.name;
  await callIfReady("loadForecast", loc.lat, loc.lon);

  
  const nowHour = new Date().getHours();
  const idx = App.hours.findIndex(h => h.day === 0 && h.hour === Math.max(6, nowHour));
  App.state.hour = idx >= 0 ? idx : 0;

  if (App.state.activity) {
    selectActivity(App.state.activity);
  } else {
    App.update();
  }
}

function init() {
  document.getElementById("btn-help").addEventListener("click", () => callIfReady("openDialog", "tutorial"));
  document.getElementById("btn-settings").addEventListener("click", () => callIfReady("openDialog", "prefs"));
  document.getElementById("btn-add-activity").addEventListener("click", () => callIfReady("openDialog", "activity"));
  document.getElementById("location").addEventListener("click", () => callIfReady("openDialog", "location"));

  callIfReady("loadSavedSettings");   // own activities saved in the browser (dialogs.js)
  callIfReady("initActivityMenu");    // activity button list (activities.js)
  callIfReady("renderActivityList");
  loadWeather();

  // Tutorial on the very first visit only (feedback from the paper prototype test)
  if (!localStorage.getItem("wetterguy-tutorial-seen")) {
    callIfReady("openDialog", "tutorial");
  }
}

document.addEventListener("DOMContentLoaded", init);
