# wetterguy – GMCI Group 39

wetterguy helps people plan outdoor activities like running or walking.
A digital character shows the right clothing for the weather, and a timeline
lets users explore the forecast hour by hour. A star marks the best time for
the chosen activity. Weather data comes from the Open-Meteo API.

## How to run
1. Clone or download this repository.
2. Open `index.html` in your browser (Chrome, Firefox or Edge). No server and no API key are needed.
3. Without an internet connection, the page shows demo weather data.

## What works (week 4 – basic prototype)
- Live weather for Hannover from Open-Meteo (demo data without internet)
- Activity button: one click shows the list of all activities
- Choose an activity → the best time of the day is marked with ★ on the timeline
- "+ Own activity": add your own activity (e.g. football); it appears in the activity list with a fitting icon and is saved in the browser
- Own activities can say whether rain, sun, clouds or wind are ok; this changes the best time
- Each activity can only be added once
- "Delete" button for every activity, with a confirmation dialog
- Click an hour on the timeline to see its weather
- The character changes its outfit; the speech bubble gives the recommendation
- Day tabs: today, tomorrow, day after tomorrow
- Short tutorial on the first visit (skippable)

## TO BE IMPLEMENTED (next weeks)
- Drag the ▼ marker along the timeline, show all good hours
- "Why this time?" explanation and voice output
- Preferences ("I feel cold easily") – dialog is only a preview
- Change location – dialog is only a preview
- Compare two places

## Project structure
```
index.html          page structure
css/style.css       layout and design
js/app.js           starts the app, shared state (window.App)
js/weather.js       Open-Meteo data + best-time logic
js/activities.js    activity button list
js/timeline.js      day tabs, timeline, star, marker
js/character.js     character, outfits, speech bubble, weather details
js/dialogs.js       tutorial, own activity, delete confirmation, previews of planned dialogs
img/outfits/        outfit drawings (SVG)
docs/screenshots/   screenshots for the wiki
```

## Team
Timo Fedler, Timo Biller, Nino Xiang, Yamsi Herman
