// weather.js – weather data from Open-Meteo and the "best time" logic.

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// If the API cannot be reached, demo data is used (Wizard-of-Oz fallback).
async function loadForecast(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: "temperature_2m,apparent_temperature,precipitation_probability,wind_speed_10m,uv_index,weather_code,is_day",
    forecast_days: 3,
    timezone: "auto"
  });

  try {
    const response = await fetch(FORECAST_URL + "?" + params);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    App.hours = convertHours(data.hourly);
    App.state.demoData = false;
  } catch (err) {
    console.warn("Open-Meteo not reachable, using demo data:", err);
    App.hours = makeDemoHours();
    App.state.demoData = true;
  }
  App.scores = [];
  App.best = [];
}

function convertHours(h) {
  const firstDate = h.time[0].slice(0, 10);
  return h.time.map((iso, i) => ({
    iso: iso,
    day: daysBetween(firstDate, iso.slice(0, 10)),
    hour: Number(iso.slice(11, 13)),
    temp: Math.round(h.temperature_2m[i]),
    feelsLike: Math.round(h.apparent_temperature[i]),
    rain: h.precipitation_probability[i] ?? 0,   // probability in %
    wind: Math.round(h.wind_speed_10m[i]),       // km/h
    uv: Math.round(h.uv_index[i] ?? 0),
    code: h.weather_code[i],
    isDay: h.is_day[i] === 1
  }));
}

function daysBetween(a, b) {
  return Math.round((new Date(b) - new Date(a)) / 86400000);
}

// Simple, believable weather for when there is no internet connection
function makeDemoHours() {
  const hours = [];
  for (let day = 0; day < 3; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const warm = Math.sin((hour - 9) / 24 * 2 * Math.PI);
      const rain = (day === 0 && hour < 12) ? 70 : (hour > 19 ? 40 : 5);
      hours.push({
        iso: "demo-" + day + "-" + hour, day, hour,
        temp: Math.round(9 + day * 2 + warm * 5),
        feelsLike: Math.round(7 + day * 2 + warm * 5),
        rain, wind: 8 + (hour % 5) * 3, uv: hour > 10 && hour < 16 ? 3 : 0,
        code: rain > 50 ? 61 : (hour > 11 && hour < 17 ? 0 : 3),
        isDay: hour >= 8 && hour < 17
      });
    }
  }
  return hours;
}

// Score from 0 (bad) to 100 (perfect) for one hour and one activity
function scoreHour(h, act) {
  if (h.hour < 6 || h.hour > 22) return 0;          // no stars at night
  if (h.day === 0 && h.hour < new Date().getHours()) return 0;   // no stars in the past

  const tempMin = act.tempMin, tempMax = act.tempMax;
  // TO BE IMPLEMENTED: adapt to the user's preferences ("I feel cold easily")

  let score = 100;
  if (h.feelsLike < tempMin) score -= (tempMin - h.feelsLike) * 6;
  if (h.feelsLike > tempMax) score -= (h.feelsLike - tempMax) * 6;
  score -= h.rain * (act.rainOk ? 0.3 : 0.9);
  if (h.wind > 20) score -= (h.wind - 20) * (act.windOk ? 0.5 : 2);
  // Own activities can say that sun or clouds are not ok
  if (act.sunOk === false && h.isDay && h.code <= 2) score -= 30;
  if (act.cloudOk === false && h.code >= 3 && h.code <= 48) score -= 30;
  if (!h.isDay) score -= 25;                          // daylight is better
  return Math.max(0, Math.round(score));
}

// Returns the index of the best hour for each day, e.g. [16, 39, 63]
function findBestTimes(hours, act) {
  App.scores = hours.map(h => scoreHour(h, act));
  const best = [];
  hours.forEach((h, i) => {
    if (App.scores[i] === 0) return;
    const current = best[h.day];
    if (current === undefined || App.scores[i] > App.scores[current]) best[h.day] = i;
  });
  return best;
}

// TO BE IMPLEMENTED: findCity(name) – search another city with the Open-Meteo geocoding API

// Weather code -> short text and symbol (WMO codes used by Open-Meteo)
function describeWeather(code) {
  if (code === 0) return { text: "Sunny", icon: "☀️" };
  if (code <= 2) return { text: "Partly cloudy", icon: "🌤️" };
  if (code === 3) return { text: "Cloudy", icon: "☁️" };
  if (code <= 48) return { text: "Fog", icon: "🌫️" };
  if (code <= 67 || (code >= 80 && code <= 82)) return { text: "Rain", icon: "🌧️" };
  if (code <= 77 || code === 85 || code === 86) return { text: "Snow", icon: "❄️" };
  return { text: "Thunderstorm", icon: "⛈️" };
}
