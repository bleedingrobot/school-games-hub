# Credits

## Marble Loco

Marble Rush's marble shader, sky and sparks borrow looks from **Marble Loco** by John Lockwood
(<https://github.com/johnwlockwood/marble-loco>), used under the MIT licence.

- `fx/marbleLook.ts`: the marble shader (object-space swirl and veining, fresnel reflection of the sky, sparkle flecks) is adapted from `src/render/MarbleMaterial.ts` and the noise functions in `src/render/glsl.ts`.
- `fx/sky.ts`: the sky colour function is adapted from `src/render/glsl.ts` (`skyColor`, `skyAmbient`) and `Environment.ts`.
- `fx/particles.ts`: the spark burst follows the idea of `src/render/Sparks.ts` (rewritten for this game's own particle pool).
- `renderer.ts`: the adaptive render scale uses the thresholds from Marble Loco's "Performance" notes (22 ms down, 18 ms up).

Marble Loco's licence, copied in full:

```
MIT License

Copyright (c) 2026 John Lockwood

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
