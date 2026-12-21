# AEON

**[Launch AEON](https://sanginiv11.github.io/AEON/)** · [Explore India](https://sanginiv11.github.io/AEON/india.html) · [Try Delhi time travel](https://sanginiv11.github.io/AEON/delhi.html?scene=delhi&year=1650)

AEON is a browser-based historical atlas with **55 walkable 3D settings** across India. Start at the rotating globe, choose a place and year, then explore its streets in first or third person.

## Try it

1. **Find a place.** Rotate the globe and zoom in, or choose **Explore Earth** to search by city or country. Gold pins lead to historical walks. Blue pins mark other locations.
2. **Choose a year.** Open **Explore India** to filter the timeline by region or era. The collection spans approximately 2500 BCE to 2023 and covers all 28 states and eight union territories using present-day names.
3. **Explore on foot.** Follow the gold pointer on the minimap or use the district menu to jump between the landmark and four surrounding districts. **Previous** and **Next** move through the timeline.

In **Delhi**, stand in the market and move the time slider between **1650, 1911, 1947 and 2026**. Watch the street, buildings and lighting change while you stay in place.

## Controls

| Action | Control |
| --- | --- |
| Rotate Earth or look around a scene | Drag |
| Zoom the globe | Scroll, pinch or use + / − |
| Walk | W A S D |
| Run | Hold Shift while walking |
| Talk or read historical context | E or the on-screen button |
| Switch perspective | First person / Third person |
| Stop the observatory animations | Pause motion |

## History, archive and simulation

- **History** offers selected milestones for 250 countries and territories.
- **Archive** contains a small collection of constitutional records with links to institutions.
- **Simulation** explores a hypothetical delay to India's 1991 economic reforms. Adjust the delay, growth rates and comparison year to see how two economic paths diverge from the same starting index.

The streets and buildings are artistic reconstructions. The 12 walks with dialogue use fictional characters. Globe markers are approximate, and the timelines and archive are selective. The simulation uses assumed compound growth rates and cannot establish what would have happened historically.

## Run locally

AEON uses HTML, CSS and JavaScript. Canvas renders the globe. The city scenes use WebGL with a software renderer for browsers without WebGL support.

With Git and Python 3 installed, run:

```sh
git clone https://github.com/sanginiv11/AEON.git
cd AEON
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No build step, package installation or API keys are required.

## Project files

| Files | Purpose |
| --- | --- |
| `index.html`, `style.css`, `main.js` | Observatory, globe controls, archive and simulation |
| `map.png`, `places.js`, `history.js` | Earth texture, reference locations and historical milestones |
| `india.html`, `india.js` | India timeline, filters and walk links |
| `delhi.html`, `city.js` | Shared 3D viewer, scene geometry, movement and Delhi time slider |
