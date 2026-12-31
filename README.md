# vallaguitao.github.io

Val Laguitao's portfolio, told as one night in Japan. Scrolling moves the time from 7 PM to 8 AM, and each project sits at its own hour.

Plain HTML, CSS and JavaScript. No framework, no build step. GitHub Pages serves the `main` branch as it is.

## Files

| File | What it is |
|---|---|
| `index.html` | The homepage: all the words and every scene |
| `styles.css` | Shared look: fonts, links, video clips, case study pages |
| `story.css` | Homepage only. The still version comes first, the moving version (`.motion`) second |
| `story.js` | Homepage only. One scroll value drives the clock, street, pour, sky, kanji and sentence |
| `clips.js` | Plays a recording only while it is on screen, and adds the pause button |
| `projects/` | The three case studies |
| `images/scene/` | Drawings of the street and the hills |
| `images/pour/` | The cocktail as single pictures: 96 for wide screens, 60 for phones |
| `images/val.webp` | The photo in the About section |
| `images/shots/` | Screenshots used in the case studies |
| `video/` | Recordings of the live sites, each with a still picture for before it plays |
| `fonts/` | Font files and licences |
| `resume.pdf` | Linked from the menu and the contact section. Keep this file name when replacing it |
| `resume.html` | The page `resume.pdf` is printed from. Edit it, then print to PDF from Chrome |

## Good to know

- **Adding Japanese text.** The font files only hold the Japanese characters the site already uses, to keep them small. A new kanji will show in a different font until the files are cut again from the full fonts on Google Fonts.
- **Reduced motion.** Visitors who ask their device for less motion get a normal, still page. So do visitors without JavaScript. Check both after changing a scene.
- **Recordings go out of date.** The clips, the pour and the screenshots were recorded from the live sites in December 2026. Record them again after a redesign.
- **Previewing on your computer.** Run `python3 -m http.server` in this folder and open `http://localhost:8000`.

## Credits

- Shippori Mincho and Zen Kaku Gothic New, SIL Open Font License. Licences are in `fonts/`.
- The brush strokes of 朝 come from [Hanzi Writer](https://hanziwriter.org/) and [Make Me a Hanzi](https://github.com/skishore/makemeahanzi), Arphic Public License. A copy is in `fonts/kanji-strokes-ARPHICPL.txt`. The shapes are unchanged, and the site draws them one after another.
