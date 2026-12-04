# Le musée peint: the 13 images

Generate each image with Gemini (Antigravity, or gemini.google.com). **Landscape 16:9, as large as possible.**
Paste the STYLE block, then the image's own line, in the same message. One image per message.
If a result has text, letters, logos, a recognisable real person or a modern UI on a screen: regenerate.

Save each one as **`public/painted/<name>.webp`** (or `.jpg` if you cannot export webp; keep the name).
Under 600 KB each: if bigger, open it in Paint → Resize to 1920 px wide → Save as JPG.

## STYLE (paste first, every time)

> Cinematic matte painting, oil and gouache texture, painted by hand, dark museum at night inside a giant human brain: the walls and vaults are made of glowing nerve fibres and dendrites like warm amber light running through dark tissue, polished black floor reflecting the lights. Chiaroscuro lighting: one warm spotlight on the subject, everything else falls into deep darkness. Palette: near-black, deep plum, warm amber and brass, small touches of cold blue. Calm, melancholic, wonder. Wide 16:9 composition, subject in the centre third, generous dark negative space at the top and the bottom-left (text will go there). No text, no letters, no numbers, no logos, no brand, no recognisable real person, no screens showing an interface. Consistent series, same painter, same light.

## The images

| File | Line to add after STYLE |
|---|---|
| `exterior` | Exterior at night: a huge dark dome shaped like a brain cell body rising from still black water, a long thin luminous causeway (like an axon) leading to its small lit door, a crescent moon, stars, mist on the water. Seen from far, low on the causeway. |
| `hall` | The grand hall inside: a round nave of nerve-fibre columns, a great chandelier made of hundreds of small warm bulbs in five branches, five tall arched doors around the curve each glowing faintly, a small ticket desk with a lamp. A single man in a long dark coat stands in the centre, seen from behind, his face never visible, backlit. |
| `office` | A small private office in the brain museum: a walnut desk with two drawers, one green-brass desk lamp the only light, a small round window with the moon, shelves in shadow with old objects, a folded yellowed letter on the desk. Intimate, silent. |
| `r1-past` | "Connected life", 2007 to 2026: a long dark gallery; in the centre a glass case on a slim black plinth, a single luminous paper ribbon falls from the darkness above into the case like an endless scroll; behind, in the dark, hundreds of small warm lit windows of a city. |
| `r1-2046` | The same gallery in 2046, calm and warm: wooden floor, a soft morning light, one simple old phone resting face down on a small table, a chair, a plant. Peaceful, nothing urgent. |
| `r2-past` | "Health", 2020: a silent street at night seen from the museum, rows of lit windows in dark buildings and walking human shadows; in the foreground, on a plinth, a single brass laboratory lamp lighting an old research notebook and a small glass vial. Sober, respectful. |
| `r2-2046` | The same room in 2046: an almost empty white room in daylight, birds outside a tall window, a small framed calendar on the wall, a feeling of relief and air. |
| `r3-past` | "Generative AI": a river of paper words and old photographs falling in a thin stream from the dark into a vast web of glowing nerves; in the centre, small, one warm glowing light bulb on a plinth; far behind in the fog, the black silhouette of an enormous power station with cooling towers. Huge contrast of scale. |
| `r3-2046` | The same room in 2046: a tall wall of hundreds of small wooden drawers ("the vault of human thought"), a warm brass pipe running to a small lit model house, gentle light. |
| `r4-past` | "Climate": in the centre a model of small low islands in a real basin of dark water lit from above; around it, a ring of many small wooden desks each with its own little lamp, like a world assembly; one old fountain pen on a plinth in front. |
| `r4-2046` | The same room in 2046: a round wooden table at sea level, a wide window where the sea is at the height of the table, calm grey-blue light, and one small empty wooden chair, slightly pulled out, waiting for someone. |
| `r5-past` | "Happy accidents": a tall cabinet of curiosities made of sixty small wooden drawers, many half open, each with its own tiny warm light inside, curious small objects visible; the cabinet is the whole wall. |
| `r5-2046` | The same room in 2046: two closed wooden crates on the floor under one lamp, one stamped only with a small moon symbol, dust in the light, the drawers behind now dark and closed. |

## When done
Put the 13 files in `public/painted/`, then tell Cursor (or Claude) « images are in ». Missing images are fine: the site shows a dark gradient instead.
Add to the credits (Cursor does it): « Images des salles générées avec Gemini, retouchées par l'équipe. »
