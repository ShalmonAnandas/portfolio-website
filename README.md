# shalmon.exe

[Shalmon Anandas](https://github.com/ShalmonAnandas)'s portfolio and a tiny browser arcade. The website lives in `web/` and uses HTML, CSS, JavaScript, SVG and Canvas. There is no Node or Flutter build step for the website. The existing Flutter application in `lib/` is separate and can still be used for native targets.

## Preview locally

From the repository root, run `python3 -m http.server 8080 --directory web` and open [localhost:8080](http://localhost:8080/). Serve over HTTP so the external SVG symbols load correctly.

Vercel publishes `web/` directly using `vercel.json`. The legacy `/blog` route redirects to [shalmon.blog](https://www.shalmon.blog/) on Vercel. An ordinary static file server only serves the portfolio and its assets.

## Editing the site

- `web/index.html` contains the project links, star counts, timeline, and contact details. The featured repositories are a snapshot of the most-starred public original projects on 17 December 2026. Sudoku won the tie for fourth by recent activity. Update these values together when refreshing the selection.
- `web/style.css` controls the responsive layout, CRT effects, and motion settings. The computer silhouette in the HTML matches the 1254 × 1254 terminal image. Adjust the clip path and screen position if replacing it.
- `web/site.js` handles the navigation, opt-in sound effects, pointer input and decorative canvases. The canvases stop animating offscreen. Motion follows the device preference by default and can be toggled in the footer.
- `web/arcade.js` runs Bit Shift. The game keeps its best score on the device when local storage is available.

## Smoke checks

1. Check the menu, section links, project links, experience disclosures and footer at desktop and phone widths.
2. Select the CRT, start Bit Shift and catch green squares while dodging pink crosses. Test dragging, directional buttons and arrow keys. Space pauses or resumes, and Escape exits.
3. Check replay and the best score after reload. Repeat with sound enabled, reduced motion enabled, and storage blocked.

## Assets

The hardware illustrations are generated artwork. The brand glyphs in `web/images/brands.svg` come from [Simple Icons](https://simpleicons.org/) v16.41.0 (CC0). Brand names and marks belong to their respective owners. Inter Tight, Space Grotesk, IBM Plex Mono and Press Start 2P are self-hosted via [Fontsource](https://fontsource.org/) with their licenses in `web/fonts/`.
