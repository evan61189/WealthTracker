# Personal site: "Part builder. Part machine."

A single-page personal site, modelled on the scroll-driven portrait site from the Instagram reel. Plain HTML/CSS/JS, no build step.

- **Ink** (`ink.js`): a WebGL fluid simulation. Moving the cursor pours black ink that curls like smoke in water; on the dark side it turns rainbow. With no cursor (phones, or when idle) it flows on its own around the face.
- **Hero**: your cut-out portrait over a background of animated binary-digit contour lines. Moving the cursor reveals the "machine" layer under it: a chrome version of the photo with your 478-point face mesh scanning over it.
- **Scroll**: a dark panel slides in and parks on your nose, splitting the face into **PART BUILDER. / PART MACHINE.** It then floods the screen and a giant **BUILDER** rises.
- **Story**: a pinned horizontal timeline of six chapters with a progress rail.
- **Work with me**, then **Contact** with a copy-email button.

## Edit the copy
All text (name, email, socials, story chapters, offers) is in the `CONFIG` object at the top of `main.js`.

## Run locally
```
cd personal-site && python3 -m http.server 8000
```
Then open http://localhost:8000. To deploy, drag the `personal-site` folder onto Netlify, or point a Netlify site at it with no build command and `personal-site` as the publish directory.

## Assets
- `assets/portrait.webp`: background-removed, colour-corrected photo
- `assets/machine.webp`: procedurally rendered robot interior aligned to your face landmarks (chrome plating, temple processor bay, cheek cavity with gears and a hydraulic piston, lens eyes, mouth grille, cabled neck and spine, armour plating)
- `assets/mesh.js`: 478 face landmarks and mesh edges detected from the photo (MediaPipe)
