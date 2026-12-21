# AEON · Architecture of Time

**[Launch AEON](https://sanginiv11.github.io/AEON/)** · [Browse world walks](https://sanginiv11.github.io/AEON/#walks) · [Explore India](https://sanginiv11.github.io/AEON/india.html) · [Walk through Delhi](https://sanginiv11.github.io/AEON/delhi.html?scene=delhi&year=1650)

AEON is an interactive historical atlas you can explore on foot. Start with a rotating globe, choose a place, then step into a 3D street. Move the time slider while you stand still to see what changes around you, from the roofline above a market to the clothes people wear.

[![AEON Observatory with the globe centred on India, city markers, four navigation pillars and a world timeline](docs/screenshots/observatory.jpg)](https://sanginiv11.github.io/AEON/)

## One street, 376 years apart

[Open Delhi in 1650](https://sanginiv11.github.io/AEON/delhi.html?scene=delhi&year=1650) and choose **Landmark** from the district menu. Face the domed gateway and move the slider through **1911**, **1947** and **2026**. The gateway gives you a fixed point as the market changes around it.

| Delhi · 1650 | Delhi · 2026 |
| --- | --- |
| ![Striped awnings and open spice stalls along a pedestrian market in Shahjahanabad](docs/screenshots/delhi-1650.jpg) | ![The same viewpoint with a paved road, taller shopfronts and contemporary dress](docs/screenshots/delhi-2026.jpg) |

## Choose a walk

AEON has **305 playable walks** across three collections.

| Collection | Walks | Where to start |
| --- | ---: | --- |
| [World directory](https://sanginiv11.github.io/AEON/#walks) | 245 | Compare the [citadel in Kabul](https://sanginiv11.github.io/AEON/delhi.html?scene=world-AF), [Maiden Tower in Baku](https://sanginiv11.github.io/AEON/delhi.html?scene=world-AZ) and [Kuwait City waterfront](https://sanginiv11.github.io/AEON/delhi.html?scene=world-KW). |
| [India timeline](https://sanginiv11.github.io/AEON/india.html) | 55 | Filter by region or era, starting with Dholavira around 2500 BCE. |
| Archive walks | 5 | Meet fictional residents in settings tied to constitutional history in India, the United States, Japan, France and South Africa. Try [New Delhi in 1950](https://sanginiv11.github.io/AEON/delhi.html?scene=republic). |

## Inside the Observatory

- **Observatory** — Rotate and zoom the globe, search for places with **Explore Earth**, or move the world timeline to find events by date.
- **History** — Search selected milestones across 250 countries and territories.
- **Archive** — Read selected constitutional records and follow links to the institutions that document them.
- **Simulation** — Start a walk or explore a branching historical question. What if Japan had introduced its 1947 constitution in stages? Make two decisions and follow their imagined consequences.

### How to read the scenes

The historical entries provide context. The 3D streets are artistic interpretations built from shared architectural elements, and the dialogue is fictional. Globe markers are approximate. An **Imagined era** shows one possible version of a place at a different date. The what-if scenarios illustrate choices and consequences without predicting how history would have unfolded.

## Controls

| Action | Control |
| --- | --- |
| Rotate the globe or look around | Drag |
| Zoom the globe | Scroll, pinch or use **+ / −** |
| Walk or run | **W A S D** · Hold **Shift** to run |
| Talk to a resident or read historical context | **E** or the on-screen button |
| Change viewpoint | **First person** / **Third person** |
| Compare eras or jump to a district | Time slider or district menu |
| Stop Observatory animations | **Pause motion** |

## Run locally

AEON runs as a static website with no build step, packages or API keys. With Git and Python 3 installed, run

```sh
git clone https://github.com/sanginiv11/AEON.git
cd AEON
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000).

## How it works

The globe uses Canvas. The 3D viewer builds scene geometry in JavaScript and renders it with WebGL, with a software fallback for browsers without WebGL.

| Files | Responsibility |
| --- | --- |
| `index.html`, `style.css`, `main.js` | Observatory, globe interaction, search and branching scenarios |
| `map.png`, `places.js`, `history.js` | Earth texture, location data and historical milestones |
| `india.html`, `india.js` | India timeline, filters and historical walk links |
| `world-walks.js`, `archive-walks.js` | Route designs, districts and archive dialogue |
| `delhi.html`, `city.js` | Shared 3D viewer, buildings, characters, movement and era switching |
