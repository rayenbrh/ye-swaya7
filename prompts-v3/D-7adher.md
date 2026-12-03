# Prompt D: finished

You are the finishing team. Nothing new unless listed. Fix, cut, ship. Work to the end without asking.

**Budget rules:** same as prompt A. One full `npm run shots` run, then single spaces. Commit and push after each block.

**Read:** `prompts-v3/V3.md`. Search section 9 of `prompts-v3/SCENARIO-V3.txt` (edge cases) and turn it into a checklist.

1. **Teams.** Merge the défi branches that exist. Check each in its slot: complete, leave, crash, replay from the jury menu, keyboard, without the AI key. Missing = restore button. Update the three `BRIEF.md` with the new place in the story: Casse-site breaks room 1's glitched memory open; Turing-46 guards room 3 and feeds the false trail; the casino mechanic of room 5 must help the visitor, with a useful AI.
2. **Play it**: one complete visit by mouse, one by keyboard in reduced motion, one on a 390 px phone, one `?jury=1` in 3 minutes, one from the ending directly. Fix what blocks or confuses first.
3. **Edge cases** of section 9: name empty, Arabic, emoji, `<script>`; letter empty, 500 characters, right to left; skipped rooms; storage blocked; reload in each phase; audio blocked; no WebGL → `/plan`.
4. **`/plan`**, the version without 3D: same five rooms with slider, objects, challenges, letter and reveal as a printed catalogue page. Reuse the same data and components.
5. **English and Arabic** for interface, curator lines and cartel titles, by meaning, French as fallback line by line, right to left for Arabic. Skip this block if credits are low.
6. **The ten weakest pictures**: fix light and composition first, delete objects that float, clip or look like plastic.
7. **Ship:** 404 as a lost roulette ball, sources and « voix humaine » in the credits, AI-made media declared, no key in the code, length and rate limits in `api/ai.ts`, `README.md` (address, 3-minute path, where each défi is), `docs/DEMO.md` (3-minute script and the 5-minute Casse-site one). `npm run check` passes.
Final commit, tag `v1.0`, push: `7adher lel jury: rabbi m3ana`
