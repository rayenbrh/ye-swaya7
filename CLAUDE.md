# Dernier Croissant

A painted 2D museum for La Nuit de l'Info 2026. The site is the visitor's memory of a museum visited in 2046.

- Stack: Vite 6, React 19, TypeScript, zustand. `api/ai.ts` is the only server code (`GEMINI_API_KEY`, or `ANTHROPIC_API_KEY`).
- `src/painted/` the pictures, the film layer, the hall doors, the objects, the year rail.
- `src/museum/` the paper interface, the rooms, the office and the ending.
- `src/core/` progress, reactions, voices, sounds, routes. Only the core writes progress.
- `src/content/` every text: rooms, year lines, voices, subtitles in English and Arabic.
- `src/rooms/` the challenges. The three team challenges are pages in `public/defis/`, opened by `src/kit/TeamFrame.tsx`.
- Visitor text is French, code is English. Nobody can lose; no jokes in the Health and Climate rooms; the voices stay French.
- `npm run check` before every push.
