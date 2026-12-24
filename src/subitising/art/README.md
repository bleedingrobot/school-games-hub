# Quick looks painted art

WebP files, found by name (`index.ts`), each with a `-small` copy for narrow screens. Anything missing is drawn as a stand-in.

| Name | What |
|---|---|
| `scene-1`, `scene-2`, `scene-3` | The cottage, pond and moonlight gardens, 1600 wide. Empty lawn along the bottom: the code lays out the beds. |
| `bed`, `bed-2`, `bed-3` | The raised bed under each plant, one for each garden |
| `seed` | Step 0 of every plant |
| `plant-<stage>-1` to `-4` | Sprout, leafy, bud, in flower, for stages 1 to 21. 512 x 512, every soil mound the same width with its foot at y 500, so they line up in the beds |
| `visitor-<id>` | The garden friends (`../visitors.ts`) |
| `friend-happy`, `friend-calm` | Dot the ladybird, beside the feedback |
