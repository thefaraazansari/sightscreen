<div align="center">

<img src="public/favicon.svg" alt="" width="72">

# SightScreen

**See your seat's view before you buy the ticket.**

[![Deploy](https://github.com/thefaraazansari/sightscreen/actions/workflows/deploy.yml/badge.svg)](https://github.com/thefaraazansari/sightscreen/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-0.187-000000?logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vitejs.dev)

### [🏟️ Live Demo](https://thefaraazansari.github.io/sightscreen/)

</div>

Buying a ticket usually means guessing from a flat seating chart, and you only learn about a blocked view or a long throw to the pitch once you are in your seat. SightScreen is an interactive 3D seat-view previewer for cricket stadiums that removes the guesswork. Nothing to install and no account needed.

## Features

- 🏟️ **Two stadiums in 3D**: Wankhede Stadium and the Melbourne Cricket Ground, with their surroundings
- 💺 **Seat views**: pick a stand, block and seat, then look around from exactly there
- 🌗 **Day, evening and night** lighting
- 🎟️ **Booking links** to ticket sites once you find a seat
- 🔗 **Shareable links** that remember the stadium and time of day
- 📱 **Responsive glass UI** for desktop, tablet and phone, with a draggable panel on phones

<table>
  <tr>
    <td align="center">
      <img src="docs/previews/stadium.jpg" alt="Wankhede Stadium overview at night with the list of stands" width="420"><br>
      🏏 Wankhede Stadium · Night
    </td>
    <td width="40"></td>
    <td align="center">
      <img src="docs/previews/seat-view.jpg" alt="View of the pitch from a Wankhede seat at night, with booking links" width="420"><br>
      💺 Wankhede seat view · Night
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/previews/mcg-evening.jpg" alt="Melbourne Cricket Ground overview in the evening with the list of stands" width="420"><br>
      🏏 Melbourne Cricket Ground · Evening
    </td>
    <td width="40"></td>
    <td align="center">
      <img src="docs/previews/mcg-seat-evening.jpg" alt="View of the pitch from a Melbourne Cricket Ground seat in the evening, with booking links" width="420"><br>
      💺 MCG seat view · Evening
    </td>
  </tr>
</table>

<div align="center">🚧 <b>More stadiums coming soon</b></div>

## Tech Stack

![Stack](https://skillicons.dev/icons?i=react,ts,vite,threejs,tailwind)

| Role | Tech |
| --- | --- |
| UI | React 19, Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber, drei |
| State | Zustand |
| Tooling | TypeScript, Vite, Biome (linting and formatting) |

## Quick Start

1. Clone the repo and enter it:

```sh
git clone https://github.com/thefaraazansari/sightscreen.git
cd sightscreen
```

2. Install dependencies:

```sh
npm install
```

3. Start the dev server:

```sh
npm run dev
```

4. Open the local URL Vite prints, usually http://localhost:5173.

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the dev server                |
| `npm run build`   | Type-check and build into `dist/`   |
| `npm run preview` | Serve the production build          |
| `npm run lint`    | Lint and check formatting (Biome)   |
| `npm run format`  | Auto-fix lint issues and formatting |

## Deployment & Releases

Every push to `main` runs the workflow in `.github/workflows/deploy.yml`. It has three jobs that run in order, and each one starts only if the previous one succeeds:

1. **Build.** Checks out the code, installs dependencies with `npm ci` on Node 22, runs `npm run build`, and uploads `dist/` as the Pages artifact.
2. **Deploy.** Publishes that artifact to GitHub Pages, which updates the live site.
3. **Release.** Creates a GitHub release with auto-generated notes. It is named `SightScreen vX.Y.Z` and tagged `vX.Y.Z`. The workflow finds the latest `v1.*.*` tag and raises the patch number by one. The first release is `v1.0.0`.

A push that arrives while a run is in progress waits for it to finish instead of cancelling it. If several pushes arrive during one run, only the newest one waits and the older ones are skipped, so they get no release of their own. A failed build or deploy means no release is created.

One-time setup: in the repo go to Settings → Pages → Source and choose **GitHub Actions**.

## License

[MIT](LICENSE) © 2026 Faraaz Ansari

---

<div align="center">⭐ Star the repo if SightScreen helped you pick a seat · Made with ❤️ by Faraaz Ansari</div>
