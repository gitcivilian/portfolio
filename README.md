# Dilukshan’s personal workshop

An interactive solarpunk portfolio for Dilukshan Subramaniyam. Graphite, sage and weathered copper frame an illustrated workshop and a collection of real projects. Plain HTML, CSS, and JavaScript; no build step needed.

[View the portfolio](https://gitcivilian.github.io/portfolio/). GitHub Pages publishes the root of the `main` branch.

Open `index.html` in a browser, or serve this directory with `python -m http.server 5173` and visit http://localhost:5173.

## Make it personal

- Biography, name, email, links, title, and page description are in `index.html`. The site already contains Dilukshan’s documented background and contact details.
- Six selected projects: PhysioAI, a Verilog anomaly-detector experiment, a walking–flying robot concept, the Smart Adaptive Cabin proposal, bike-sharing research, and CareSi. The searchable archive contains seventeen additional entries, including Wincy, WincyRobo, Watch SLM, CairBox, WehiSteth, Intrevistant, Xvorbit, Smart Track, and smaller experiments. All project descriptions, domains, and stages are in `projects.js`; interaction code is in `script.js`.
- Edit colors and fonts in the variables at the top of `style.css`.

The hero’s inline landscape is defined in `workshop-scene.js`, with direct object interaction and motion in `workshop-motion.js`. `daylight.css` applies the light-material palette over the structural styles in `style.css`. A gear/circuit/plant identity illustration lives in `builder-mark.svg`, and `patina.svg` supplies lightweight material wear. Google Fonts supplies Barlow Condensed, IBM Plex Mono, and Manrope; system fonts are used when offline. Project cards open native keyboard-accessible dialogs. The contact button opens the visitor’s email application.

`ambient-worlds.js` defines original sky and marine SVG artwork, with animation paths and timing in `ambient-worlds.css`. Solar airships, a solar balloon, and a satellite are composed into the workshop’s SVG canvas above the garden. A separate near/far balloon layer floats within the illustration’s own stacking context; it cannot intercept controls or outrank the hero copy. Garden water, vegetation, and sunlight have gently paced ambient motion. The bottom landscape contains marine life, jellyfish, moving light rays, and imagined ocean technology as decorative footer artwork. Theme-explanation headings, captions, and ocean-innovation notes remain absent; the written content focuses on Dilukshan and his actual work.

Content uses a shared fluid page gutter and panel radius. Workshop pointer coordinates are mapped from the actual SVG viewBox, including the joined sky extension, so direct manipulation stays aligned with the artwork.

## Story structure

The sticky navigation follows four chapters: **How I think**, **What I build**, **What I’m learning**, and **What’s next**. The project archive belongs to the work chapter. The learning chapter connects independent builds, founding Smartan Innovations, and university/team leadership, followed by a chronological experience timeline. Small chapter links connect the work to the learning section and the timeline to the conversation. Anchor spacing measures the sticky header, and navigation reflects the current chapter, including archive/timeline deep links.

The learning chapter includes a visible longer-term direction based on the documented interests in practical intelligent devices, care systems, robotics, energy, space, and marine systems. It describes a direction to build toward, not a claim that the imagined technology in the scenery has been deployed.

Layering keeps the biography and navigation foremost: the header is above page content, the hero copy is above the joined illustration, and the marine scene sits behind the final signature. Visible theme-only scene labels and duplicate topic strips are removed. Object-interaction announcements remain available to assistive technology without becoming foreground page copy. Solarpunk is the setting for Dilukshan’s story, rather than its subject.

`workshop-night.css` gives the site its darker graphite, warm bronze, and sage treatment. `portfolio-editorial.css` styles the name-led opening, workshop project caption, and gallery covers. `story-depth.js` moves the scenery through perspective, while `story-axis.js` banks and dollies the actual opening panels and selected projects along a three-axis path. Vertical wheel input stays native; horizontal drag or trackpad gestures move the pinned gallery, and keyboard focus brings clipped items into view. The gallery uses compact cards in short windows and a native horizontal strip when it cannot pin. **Use simple scrolling** turns off the 3D passages. Ambient animation and inertial camera easing still respect the system setting. The archive and later chapters stay in normal flow.

## Interactions

- **Living illustration:** directly drag the wheel, sunlight, or robot arm. Turning the wheel lights up its connection, moving the sun lights up the solar connection, and clicking the arm waters the seedling. Once all three have been used the seedling blooms. Each object also surfaces a related project in the workshop caption. The illustrated objects are not depictions of those projects. There are no range bars or playback controls.
- Object movement uses eased interpolation. Robotic tending follows a finite approach/hold/return sequence with a droplet moving from the tool toward the seedling. The objects themselves have keyboard equivalents and accessible descriptions.
- Motion responds to the visitor’s actions, suspends offscreen or in a hidden tab, and uses discrete changes under reduced-motion preferences. The illustration is part of the portfolio, not a power-simulation dashboard.

- **Notice / Decide / Make:** a small explorer connecting real projects across disciplines.
- **Selected work:** use the previous and next buttons to center one card at a time. The counter follows scrolling and dragging in the pinned gallery. Simple scrolling shows the cards as a regular list or grid.
- **On the bench:** a full view of the walking–flying robot in its deployed pose. Drag, swipe, or use the arrow keys to orbit. **Separate parts** lets visitors select components in the model or by their labels. Separation animates on request and snaps when reduced motion is enabled. The viewer loads geometry nearby, draws only when needed, and keeps a still preview if canvas is unavailable. The robot project dialog links to it.
- **Archive search and filters:** match project names, ideas, technologies, domains, and stages. The initial eight entries can expand to all seventeen; searches show every match.
- **Project details:** cards and archive rows show the project name and summary without repeated badge labels. Project status remains in the write-up, and implementation notes are under **How it works**. The originating collection determines previous/next navigation. Closing restores focus to the initiating control.
- **Copy email:** uses the Clipboard API when available and selects the email text for manual copying otherwise.
- **Contact:** choose a collaboration, an idea, or a hello through quiet, inline choices. The invitation and decorative wiring change with the selection, and the email link prepares that topic as the subject. Short preview transitions respect reduced motion. Messages open in the visitor’s email app.
- Native expandable personal notes, active navigation markers, and reduced-motion support. The requested sky and ocean ambient animation runs only while its scene is visible, pauses in hidden tabs, and remains static for reduced-motion preferences. Text and links remain outside the animated artwork; no artificial live readings or scroll-triggered content hiding.

## Development checks

The site itself has no runtime dependencies or build step. To run the Node/jsdom development checks:

```sh
npm install
npm run check
npm test
```

Tests cover search/category combinations, archive expansion, empty states/reset, project navigation/link cleanup, focus restoration, direct illustration gestures, email-copy paths, ambient visibility/motion-preference behavior, SVG definitions, and internal file/section references. jsdom uses a small dialog API shim; native dialog painting, focus trapping, and visual animation quality require a browser check.

## Content sources

Project write-ups distinguish proposals, simulations, prototypes, and working implementations. Underlying project documents are not included in this repository. The c302 entry is a learning exploration and credits the OpenWorm contributors.

The bench shows the full hybrid assembly from Dilukshan's `g1_concept` Gazebo study: the G1 body, backpack frame, four deployable limbs, and rotor stations. The base body uses the [Unitree G1 description](https://github.com/unitreerobotics/unitree_ros/tree/5994d4faef0a9cadd3287f8de0199a67eeb2a259/robots/g1_description) under the [BSD 3-Clause license](UNITREE-LICENSE.txt). `bench-meshes.js` contains normalized, simplified display geometry, not engineering CAD. Separation is illustrative, not a physical simulation. `robot-preview.png` is a still from the viewer.

To refresh the mesh with access to the source study, run `python tools/export-robot-preview.py /path/to/g1_concept` in a Linux or WSL environment with NumPy, `fast-simplification`, and the study's Unitree description (`G1_MODEL_DIR`).
