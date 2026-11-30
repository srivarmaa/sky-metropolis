<div align="center">

# 🏙️ Sky Metropolis

**A cozy isometric city builder you play in your browser: build alone, or with friends in co-op.**

### [▶ Play now](https://sky-metropolis-ten.vercel.app)

No download or sign-up needed. Runs on desktop and mobile.

<!-- Add a GIF here once recorded: ![City growing and walk view](docs/demo.gif) -->

![A busy Sky Metropolis city with houses, shops, factories, roads and traffic](docs/screenshots/city.jpg)

⭐ **If you enjoyed the game, please star this repo. It helps other people find it.**

</div>

---

## Features

- 🏗️ **Build a living city.** Lay roads, then zone houses, shops, factories, parks and roundabouts. Road pieces connect up on their own.
- 🚗 **Traffic and citizens.** Cars drive your streets and people walk the sidewalks. Watch traffic levels, jobs and pollution as the city grows.
- 🚶 **Walk view.** Drop down to street level and stroll through your city, by day or by night.
- 👥 **Co-op with friends.** Share a room code to build neighbouring cities, link them with bridges, and make deals the other player has to accept.
- 🛠️ **Asset Studio.** Design your own landmarks, or have ChatGPT or Claude make them with the included skill file, and license them to other players in the Asset Market.
- 🗺️ **Maps up to 50 × 50.** Save your city as a file and pick up where you left off.
- 🤖 **AI City Advisor.** Optional quests and news events from Gemini. Paste your own free API key on the start screen; it stays in your browser.

![Top-down view of the same city](docs/screenshots/top-view.jpg)

## Controls

| Key | Action |
|---|---|
| Click / drag | Build with the selected tool |
| `Q` / `E` | Rotate the camera |
| `T` | Toggle top-down view |
| `V` | Toggle walk view |
| `W` `A` `S` `D`, `Shift` | Walk, run (in walk view) |
| `Esc` | Leave walk view |

## Help build it

Contributions are very welcome, especially **3D models**. Every building is still made of simple shapes, and [ASSETS.md](ASSETS.md) has an exact spec for each one. Look for issues labelled `good first issue` and `help wanted`, and see [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

Ideas and bug reports are welcome too: [open an issue](https://github.com/srivarmaa/sky-metropolis/issues).

## Run locally

**Needs:** Node.js 18 or later.

```bash
git clone https://github.com/srivarmaa/sky-metropolis.git
cd sky-metropolis
npm install
npm run dev
```

Then open http://localhost:3000.

The AI City Advisor is optional. To build it in, put `GEMINI_API_KEY=your-key` in a `.env.local` file; otherwise players can paste their own key in the game.

## Built with

React, Three.js (React Three Fiber and drei), PeerJS for co-op, Gemini for the AI advisor, and Vite.

## Credits and license

Sky Metropolis started from Google AI Studio's Sky Metropolis sample and has been reworked and extended by [@srivarmaa](https://github.com/srivarmaa). Licensed under the [Apache License 2.0](LICENSE).
