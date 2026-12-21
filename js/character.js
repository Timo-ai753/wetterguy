// character.js – the digital character, its outfit, the speech bubble
// and the weather details panel.
// Outfit and recommendation text come from the SAME function (chooseOutfit),
// so they can never contradict each other (problem found in the paper prototype test).
// TO BE IMPLEMENTED (week 5): "Why this time?" explanation, voice, compare places.

const OUTFITS = {
  rain:   { file: "img/outfits/rain-jacket.svg",   label: "Rain jacket + long pants" },
  winter: { file: "img/outfits/winter.svg",        label: "Warm jacket, hat + gloves" },
  mild:   { file: "img/outfits/tights-jacket.svg", label: "Long tights + light jacket" },
  warm:   { file: "img/outfits/shorts.svg",        label: "T-shirt + shorts" }
};

function chooseOutfit(h) {
  if (h.rain >= 50) return OUTFITS.rain;
  if (h.feelsLike < 5) return OUTFITS.winter;
  if (h.feelsLike < 15) return OUTFITS.mild;
  return OUTFITS.warm;
}

function renderCharacter(h) {
  const icon = document.getElementById("weather-icon");
  const character = document.getElementById("character");
  const bubble = document.getElementById("speech-bubble");

  if (!h) {
    icon.textContent = "";
    character.innerHTML = '<img src="' + OUTFITS.mild.file + '" alt="Character" width="140">';
    bubble.textContent = "Hi! Choose an activity and I'll find the best time for you.";
    return;
  }

  const weather = describeWeather(h.code);
  const outfit = chooseOutfit(h);

  icon.textContent = weather.icon + "  " + weather.text + " · " + dayWord(h.day) + " " + h.hour + ":00";
  character.innerHTML =
    '<img src="' + outfit.file + '" alt="Character wearing: ' + outfit.label + '" width="140">' +
    '<p class="outfit-label"><strong>' + outfit.label + '</strong></p>';
  bubble.innerHTML = bubbleText(h, weather, outfit);
}

function bubbleText(h, weather, outfit) {
  const act = App.activities[App.state.activity];
  const facts = weather.text + ", " + h.temp + " °C (feels like " + h.feelsLike + " °C), rain " +
                h.rain + " %, wind " + h.wind + " km/h.";
  const wear = "<p>Wear: <strong>" + outfit.label + "</strong></p>";

  if (!act) {
    return "<p>" + facts + "</p>" + wear + "<p>Choose an activity and I'll find the best time for you.</p>";
  }

  const bestIndex = App.best[App.state.day];
  let headline;
  if (bestIndex === undefined) {
    headline = "No good time for " + act.label.toLowerCase() + " " + dayWord(h.day).toLowerCase() + ".";
  } else if (bestIndex === App.state.hour) {
    headline = "★ " + h.hour + ":00 is the best time for " + act.label.toLowerCase() + "!";
  } else {
    headline = "Best time for " + act.label.toLowerCase() + ": " + App.hours[bestIndex].hour + ":00 ★";
  }

  return "<p><strong>" + headline + "</strong></p><p>" + facts + "</p>" + wear +
         '<p class="bubble-todo"><span class="todo">TO BE IMPLEMENTED</span> "Why this time?" explanation, 🔊 voice</p>';
}

function dayWord(day) {
  return ["Today", "Tomorrow", "Day after tomorrow"][day] || "";
}

// ---------- Weather details panel (right) ----------
function renderDetails(h) {
  const panel = document.getElementById("weather-details");
  if (!h) {
    panel.innerHTML = "<h2>Weather details</h2><p>Loading …</p>";
    return;
  }
  panel.innerHTML =
    "<h2>Weather details</h2>" +
    '<p class="details-when">' + dayWord(h.day) + ", " + h.hour + ":00</p>" +
    '<table class="details-table">' +
      row("🌡️", "Temperature", h.temp + " °C") +
      row("🧍", "Feels like", h.feelsLike + " °C") +
      row("☔", "Rain", h.rain + " %") +
      row("💨", "Wind", h.wind + " km/h") +
      row("🔆", "UV index", h.uv) +
    "</table>" +
    (App.state.demoData ? '<p class="todo">Demo data – no connection to Open-Meteo</p>' : "") +
    '<p><span class="todo">TO BE IMPLEMENTED</span> Compare two places</p>';
}

function row(icon, name, value) {
  return "<tr><td>" + icon + "</td><td>" + name + "</td><td><strong>" + value + "</strong></td></tr>";
}
