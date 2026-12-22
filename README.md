# You Had to Be There — toolkit prototype

A static website for the First-Year Seminar. Students open it in a browser; they never use GitHub, create an account or log in.

## What's here

| File | What it is |
|---|---|
| `index.html` | Home page listing the four modules |
| `talking.html` | Unit 1 module, complete: three machines, first write, layered reader, rewrite, from the room, revision note, export |
| `sorting.html` | Unit 2 module, complete: the card sort with a machine sort to compare, first write, layered reader, the form, rewrite, from the room, revision note, export |
| `hidden.html` | Unit 3 module, complete: a ten-minute labeling shift with a quality check, first write, layered reader, the repair log, the interview, rewrite, from the room, revision note, export |
| `future.html` | Unit 4 module, complete: the ad wall, the trial, layered reader, a charter section, a studio draft of the position statement, the unsealed week 1 letter, the final statement, revision note, export |
| `assets/toolkit.css` | Styles (bluebook palette; Literata and Atkinson Hyperlegible, fonts and OFL licences in `assets/fonts`) |
| `assets/store.js` | Saving in the browser, word-level change marking, export file |
| `assets/module.js` | What every module shares: the layered reader, versions, change marking, revision note, progress marks, export |
| `assets/machines.js` | The two in-browser machines for Talking: random yes/no, and a pattern-matching script in the spirit of ELIZA |
| `assets/talking.js` | Talking: passage, machines, guesses |
| `assets/sorting.js` | Sorting: passage, the thirty cards, the keyword machine, the sort |
| `assets/hidden.js` | Hidden work: passage, the labeling items and answer key, the shift, the sample draft, the repair log |
| `assets/future.js` | Whose future?: passage, the sample ads and six futures, the trial's case file, the charter sections, the seed shelf |

A new module is an HTML page with the same element ids plus a short script that calls `Toolkit.module({...})` with its passage, glosses, progress rules and export sections.

## Where student work lives

- Drafts are saved in the student's own browser (`localStorage`). Nothing is sent to any server.
- The **Export** step downloads one HTML file with transcripts, all versions, marked changes and the revision note. Students upload that file to the LMS.
- The Whose future? page shows each student's seeds from Units 1–3 by reading the other modules' saved work in the same browser. It only reads them. On another computer the shelf is empty and students copy seeds from their exported files.
- Clearing the browser or switching computers loses drafts that weren't exported. Tell students to use one browser per unit, and to export at every due date.

## Try it locally

```bash
python3 -m http.server 8417 --directory toolkit
```

Then open http://localhost:8417.

## Published on GitHub Pages

- Live site: https://hamedyaghoobian.com/fys-toolkit/ (the address follows the custom domain of your GitHub user site).
- Repository: https://github.com/hamedyaghoobian/fys-toolkit (public; Pages serves branch `main`, folder `/`).
- To update the site, commit in this `toolkit` folder and push. Pages rebuilds in about a minute.

```bash
git add -A && git commit -m "Describe the change" && git push
```

- Students' saved work is tied to the site's address. If the address changes (a new domain, a renamed repository), drafts saved under the old address stop appearing, so change it only between units, after students have exported.

Keep the repository free of student work: no names, photos or quotes from class.

## Before it goes to students

- **Replace the stand-in passages** (`PASSAGE` and `GLOSS`) in `assets/talking.js` with the cleared Suchman excerpt, in `assets/sorting.js` with the cleared Bowker and Star excerpt, in `assets/hidden.js` with the cleared Gray and Suri and Jackson excerpts, and in `assets/future.js` with the cleared Jasanoff and Kim and Suchman (2023) excerpts.
- **Check the Unit 4 samples** in `assets/future.js`: the sixteen practice ads (`ADS`) and the trial's case file (`EXHIBITS`) are invented. Swap in your own case if you prefer; the charter sections (`SECTIONS`) should match what you hand out in class.
- **Check the shift numbers** in `assets/hidden.js`: `SHIFT_SECONDS` (ten minutes), `RATE` (one cent per accepted label, made up) and `MIN_WAGE` (the federal figure as of 2026).
- **Due dates** in `talking.html` assume a Tuesday/Thursday section in Fall 2027.
- **Accessibility review** with a screen reader before launch.
- **IT and registrar sign-off** on the browser-only, LMS-upload approach.
