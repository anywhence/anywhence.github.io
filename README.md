# The website of Anywhence

Two pages, plain HTML, no build. Every push to `main` goes live (`.github/workflows/pages.yml`).

| | |
| --- | --- |
| `index.html` | The home page. Its movement is in `assets/site.js` |
| `brand/index.html` | The brand guidelines, on a single page |
| `brand/parts/` | The parts shown there. Each is a small page of its own, in a frame that takes its height |
| `brand/files/` | Logos, icons and pictures to download, and `anywhence-brand.zip` with all of them |
| `assets/brand.css`, `assets/brand.js` | Tones, type and parts of the brand. Other projects can copy them |

Look at it with `python3 -m http.server`, then open `http://localhost:8000`.

Archivo is under the SIL Open Font License (`assets/archivo-LICENSE.txt`).
