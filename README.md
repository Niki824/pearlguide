# PearlGuide

**Travel smarter. Discover more.** &nbsp; [Explore Sri Lanka with PearlGuide ↗](https://pearlguide.vercel.app)

Find the nearest of 77 Sri Lankan attractions, compare them on a map, and build a day-by-day itinerary. The app runs in the browser with JavaScript and Leaflet.

[![Coconut Tree Hill in Mirissa, Sri Lanka](assets/mirissa-headland-mobile.webp)](https://pearlguide.vercel.app)

*Mirissa, Sri Lanka · [Siarhei Palishchuk on Unsplash](https://unsplash.com/photos/a-body-of-water-with-trees-on-the-side-hgiby6qxvpc)*

## Try a trip from Mirissa

1. Search for **Mirissa** and select the city. You can also use your device location or choose a point on the map.
2. Set the radius to **50 km**. Filter by **Beaches** to see Mirissa Beach, Jungle Beach and Hikkaduwa Beach in order of distance.
3. Select **On map** for Jungle Beach, open its details and save it.
4. Open **Trip planner** and choose **Describe your trip**. Try “3 days from Mirissa with a mix of sights”.
5. Explore the daily routes. Move stops between days, change their order, or add a place. Download the itinerary as text, copy it, or print it.

## How recommendations work

PearlGuide calculates straight-line distances with the Haversine formula. It filters by category and radius, then sorts the matches from nearest to farthest. The six categories cover beaches, heritage, nature, tea country, waterfalls and wildlife.

The planner accepts one to seven days. It uses your starting point, interests and daily pace to select nearby stops. A small penalty for repeating a category encourages variety. The lines on the map show the order of stops. They do not represent driving routes or travel times.

## Run locally

Open the project folder in VS Code. With Live Server installed, right-click `index.html` and choose **Open with Live Server**.

Alternatively, run the following command in the project directory if Python is available.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost:8000](http://localhost:8000). On Windows, you can use `py` in place of `python`. The site uses JavaScript modules, so it needs an HTTP server. There is no build step or API key.

## Project files

| File | Role |
| --- | --- |
| [index.html](index.html) and [style.css](style.css) | Page layout, mobile navigation, styles and credits |
| [app.js](app.js) and [ui.js](ui.js) | Search, filters, bookmarks and attraction details |
| [catalog.js](catalog.js) and [engine.js](engine.js) | Attraction data, coordinates and distance ranking |
| [map.js](map.js) | Interactive Leaflet map |
| [planner.js](planner.js) and [trip-engine.js](trip-engine.js) | Trip requests, daily routes, editing and export |
| [assets](assets/) | Destination photos, thumbnails, fonts and map outline |

## Privacy and credits

Location access is optional. Bookmarks stay in the current browser. Plans starting at a city or attraction are stored locally. Plans starting from a map pin or device coordinates last for the current visit. Interactive map tiles require an internet connection and are requested from OpenStreetMap for the area in view.

Photo credits and licenses are listed under **About & credits** in the app. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See the [Leaflet license](vendor/LEAFLET-LICENSE.txt) and [Inter license](assets/INTER-LICENSE.txt).
