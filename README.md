<h1 align="center"><img src="assets/icon-192.png" width="36" height="36" alt="" align="center"> PearlGuide</h1>

<p align="center">Explore 77 attractions across Sri Lanka and turn your favorite places into a day-by-day trip.</p>

<p align="center">
  <a href="https://pearlguide.vercel.app/"><strong>Open PearlGuide ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://pearlguide.vercel.app/#map-panel">Explore the map</a>
  &nbsp; · &nbsp;
  <a href="https://pearlguide.vercel.app/#planner">Plan a trip</a>
  &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a>
</p>

[![PearlGuide dashboard with location search, map selection and featured destinations in Ella, Mirissa, Sigiriya and Kandy](assets/pearlguide-home.webp)](https://pearlguide.vercel.app/)

## From nearby places to a daily route

| [Nearby attractions](https://pearlguide.vercel.app/#explore) | [Trip planner](https://pearlguide.vercel.app/#planner) |
| :--- | :--- |
| [![Three heritage sites near Kandy with the Ceylon Tea Museum selected on the map](assets/pearlguide-nearby.jpg)](assets/pearlguide-nearby.jpg) | [![Day two of a trip from Mirissa with three numbered stops and a route map](assets/pearlguide-trip-planner.jpg)](assets/pearlguide-trip-planner.jpg) |
| **Kandy** · Compare three heritage sites within 10 km. Select a result to see its distance and map pin. | **Mirissa** · Follow day two from Jungle Beach to Galle Fort and the Sea Turtle Farm. Move a stop to another day or change its order. |

### Try it yourself

1. **Choose a starting point.** Search for **Kandy**, use your device location, or drop a pin on the map.
2. **Find a place to visit.** Choose **Within 10 km** and **Heritage**. Select **On map** for the Ceylon Tea Museum, 2.8 km from the Kandy starting point.
3. **Save your favorites.** Bookmark places as you browse. Open **Saved places** and select **Plan with saved places** to build a trip from your shortlist.

To recreate the Mirissa itinerary, try this request in **Trip planner → Describe your trip**.

> 3 days from Mirissa with a mix of sights

At the **Balanced** pace, PearlGuide suggests nine stops across three days. Select **Day 2** to explore the Galle area. Use **Export** to copy, print or download the itinerary.

## How PearlGuide works

- **Distance ranking.** The app calculates straight-line distances using the Haversine formula. It filters places by radius and interest, then sorts them from nearest to farthest.
- **Six interests.** Choose beaches, heritage, nature, tea country, waterfalls or wildlife.
- **Trip planning.** Choose one to seven days and a pace of two, three or four stops per day. The planner favors nearby stops and adds a small penalty for repeating the previous category. Map lines show the order of visits. They do not estimate driving times.

## Run locally

The website uses HTML, CSS, JavaScript modules and Leaflet. No build step or API key is required.

Open the project folder in VS Code, right-click `index.html` and choose **Open with Live Server** if the extension is installed. Alternatively, run this command from the project folder with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). On Windows, you can replace `python` with `py`.

<details>
<summary><strong>Project files</strong></summary>

| Files | Purpose |
| --- | --- |
| [index.html](index.html) · [style.css](style.css) | Layout, mobile navigation, styles and photo credits |
| [app.js](app.js) · [ui.js](ui.js) | Search, filters, bookmarks and attraction details |
| [catalog.js](catalog.js) · [engine.js](engine.js) | Attraction coordinates, distance calculations and ranking |
| [map.js](map.js) · [vendor](vendor/) | Interactive map, markers and Leaflet |
| [planner.js](planner.js) · [trip-engine.js](trip-engine.js) | Trip descriptions, stop selection, daily routes and export |
| [assets](assets/) | Destination photos, thumbnails, screenshots, fonts and map outline |

</details>

## Privacy and credits

Location access is optional. Bookmarks and trips that start at a city or attraction stay in your browser. Trips starting from a map pin or device location last for the current visit. The map requests tiles from OpenStreetMap for the area in view.

See **About & credits** in PearlGuide for photo sources and licenses. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [Leaflet license](vendor/LEAFLET-LICENSE.txt) · [Inter license](assets/INTER-LICENSE.txt)
