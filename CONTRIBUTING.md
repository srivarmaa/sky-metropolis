# Contributing to Sky Metropolis

Thanks for helping out! Bug fixes, new features, 3D models and ideas are all welcome.

## Getting started

1. Fork the repo and clone your fork.
2. Install and run:
   ```bash
   npm install
   npm run dev
   ```
   The game opens at http://localhost:3000.
3. Make a branch, make your change, and check it still builds with `npm run build`.
4. Open a pull request that says what you changed and why. Screenshots help a lot for anything visual.

You don't need a Gemini key to work on the game. Without one, the AI City Advisor is simply off. To test it, paste a key on the start screen, or put `GEMINI_API_KEY=your-key` in `.env.local`.

## Where things live

| Path | What's in it |
|---|---|
| `App.tsx` | Game state, the simulation tick, and how the screens fit together |
| `components/IsoMap.tsx` | The 3D world: buildings, roads, cars, citizens, camera views and walk view |
| `components/UIOverlay.tsx` | The in-game HUD: stats, toolbar, city feed |
| `components/StartScreen.tsx` | The start menu |
| `components/AssetStudio.tsx`, `AssetMarket.tsx`, `AssetModel.tsx` | Designing, trading and drawing custom landmarks |
| `components/CoopLobby.tsx`, `CoopPanels.tsx` | Co-op lobby, bridges and deals |
| `constants.tsx`, `types.ts` | Building stats, costs and shared types |
| `services/economy.ts`, `city.ts`, `roads.ts`, `houses.ts`, `build.ts` | Simulation and building rules |
| `services/coop/` | Co-op networking (PeerJS) and the shared world |
| `services/assets/` | Custom asset format and validation |
| `services/geminiService.ts` | AI City Advisor quests and news |
| `services/layoutFile.ts` | Saving and loading city files |
| `samples/` | Example cities and assets to load in the game |

## Making 3D models

Every building is currently built in code from simple shapes. [ASSETS.md](ASSETS.md) lists each one with its size, colours and variants, plus the rules every model must follow (scale, origin, `.glb` format, triangle budgets). Pick an open issue labelled `good first issue` or `help wanted`, comment that you're taking it, and attach your `.glb` to a pull request or the issue.

## Reporting bugs and ideas

[Open an issue](https://github.com/srivarmaa/sky-metropolis/issues) with what you expected, what happened, and your browser. For ideas, describe what you'd like to do in the game.

## License

By contributing, you agree that your work is licensed under the [Apache License 2.0](LICENSE), the same as the rest of the project.
