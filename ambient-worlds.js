(function (root) {
  'use strict';
  const sky = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 220" preserveAspectRatio="xMidYMid slice" fill="none">
    <defs>
      <linearGradient id="airship-skin" x1="20" y1="0" x2="180" y2="70" gradientUnits="userSpaceOnUse"><stop stop-color="#eee2b9"/><stop offset=".5" stop-color="#d8dcb1"/><stop offset="1" stop-color="#a7b68b"/></linearGradient>
      <linearGradient id="airship-copper" x2="1" y2="1"><stop stop-color="#d4b27b"/><stop offset="1" stop-color="#9a7748"/></linearGradient>
      <pattern id="sky-pv" width="18" height="13" patternUnits="userSpaceOnUse"><rect width="18" height="13" fill="#77947c"/><rect x="1" y="1" width="16" height="11" rx="1" stroke="#b9cbb0" stroke-width=".65"/><path d="M9 1v11" stroke="#a7bd9e" stroke-width=".5"/></pattern>
      <g id="solar-airship">
        <path d="m170 30 43-14-8 20 8 22-44-14Z" fill="#bac5a0" stroke="#859970"/>
        <path d="M8 34C17-8 144-12 183 32c-26 49-150 47-175 2Z" fill="url(#airship-skin)" stroke="#97a782" stroke-width="1.5"/>
        <path d="M12 33c37-22 127-20 166 0M21 49c42 19 112 20 143-1M45 11c-12 14-12 31 0 49m42-61c-9 20-8 45 1 65m43-58c12 17 12 40-1 56" stroke="#a8b58a" stroke-width="1"/>
        <path d="m52 3 30-4 50 8 17 12-97-7Z" fill="url(#sky-pv)" stroke="#c8d2ad" stroke-width="1"/>
        <path d="m59 64 6 23m65-25-7 26m-48-23 8 23m23-23-7 23" stroke="#9c8f61" stroke-width="1.2"/>
        <path d="m57 86 73-1-12 20-45 1Z" fill="url(#airship-copper)" stroke="#8c875b"/>
        <path d="M65 94h55" stroke="#e6d2a1"/><rect x="79" y="90" width="19" height="9" rx="2" fill="#899e79" stroke="#c1cca0"/>
        <path d="m69 83 1-10m0 5-7-5m43 12 2-12m-1 8 6-7" stroke="#829b64" stroke-width="2"/>
        <path d="m175 40 14-5 10 4-8 5Z" fill="#c6bb8a" stroke="#8a9367"/>
        <g transform="translate(198 40)"><g class="ambient-motion sky-propeller"><path d="M-2-11h4v22h-4Z" fill="#9f9469"/><circle r="2.5" fill="#d1c59b" stroke="#8b936a"/></g></g>
        <path d="M29 37h15m4 0h4" stroke="#f6eed2" stroke-width="1.5" opacity=".8"/>
      </g>
      <g id="solar-balloon">
        <path d="M-37 1C-45-62 43-65 39 1c-3 27-28 46-32 61H-8C-14 45-34 30-37 1Z" fill="url(#airship-skin)" stroke="#97a782" stroke-width="1.4"/>
        <path d="M0-47c-19 29-18 71 0 109M0-47c22 26 20 76 0 109M-34-10h69M-25 32h49" stroke="#a8b58a"/>
        <path d="m-22-29 19-12 26 10-1 13-43-1Z" fill="url(#sky-pv)" stroke="#c8d2ad"/>
        <path d="m-8 62-5 18m20-18 6 18" stroke="#a59263"/>
        <path d="M-17 78h34l-4 18h-25Z" fill="url(#airship-copper)" stroke="#918455"/><path d="m-11 85 22 0" stroke="#dfc896"/>
      </g>
      <g id="orbit-satellite">
        <path d="M-20-9h-46v29h46m39-29h46v29H19" fill="url(#sky-pv)" stroke="#a3b897" stroke-width="1.3"/>
        <path d="M-42-9v29m-14-29v29m-10-15h46m62-14v29m14-29v29M20 5h46" stroke="#b9cbb0" stroke-width=".65"/>
        <path d="m-14-14 24-2 11 17-5 25-28-3-8-17Z" fill="#d2d7b3" stroke="#93a47f" stroke-width="1.5"/>
        <path d="m-8-11 12 0M-11 18h19" stroke="#b1925e" stroke-width="2"/>
        <path d="M0-15v-15m0 0 13-7M6 24l8 17" stroke="#a6996d" stroke-width="1.5"/>
        <path d="M9 38c8-11 25-10 30 0-6 12-23 12-30 0Z" fill="#d9d8b4" stroke="#9cab86"/><path d="m20 38 7 0" stroke="#b09463"/>
      </g>
    </defs>
    <g stroke="#bdc7a2" stroke-width="1" opacity=".45"><path d="M1180 52c-73-53-243-41-269 38-19 59 76 87 162 77 109-13 179-48 133-101" stroke-dasharray="3 8"/><path d="M39 176c62-13 142-11 181 0m1058 22c83-13 152-14 243-5"/></g>
    <g fill="#faf6e7" opacity=".65"><path d="M0 77c62-28 144-17 201 0 76-28 139-21 213 6H0Z"/><path d="M1053 184c52-18 93-15 130 0 49-21 102-18 156 5h-286Z"/></g>
    <g class="ambient-motion sky-airship-one"><g class="ambient-motion sky-bob"><use href="#solar-airship"/></g></g>
    <g class="ambient-motion sky-airship-two"><g transform="scale(.65)"><g class="ambient-motion sky-bob-slow"><use href="#solar-airship"/></g></g></g>
    <g class="ambient-motion sky-balloon-flight"><g transform="scale(.64)"><use href="#solar-balloon"/></g></g>
    <g class="ambient-motion sky-satellite-orbit"><g transform="rotate(-16)"><use href="#orbit-satellite"/></g></g>
  </svg>`;

  const airspace = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 700" preserveAspectRatio="xMidYMin meet" fill="none">
    <defs>
      <linearGradient id="near-envelope" x1="-65" y1="-90" x2="65" y2="60" gradientUnits="userSpaceOnUse"><stop stop-color="#efe3bc"/><stop offset=".35" stop-color="#dce0b6"/><stop offset="1" stop-color="#a5b786"/></linearGradient>
      <linearGradient id="near-copper" x2="1" y2="1"><stop stop-color="#d7b78a"/><stop offset="1" stop-color="#a38151"/></linearGradient>
      <pattern id="near-pv" width="19" height="15" patternUnits="userSpaceOnUse"><rect width="19" height="15" fill="#7d9d83"/><rect x="1.5" y="1.5" width="16" height="12" rx="1" stroke="#bfcdae" stroke-width=".75"/><path d="M9.5 2v11" stroke="#b8c8a8" stroke-width=".5"/></pattern>
      <g id="near-solar-balloon">
        <path d="M-67-7c-7-113 139-127 137-9-2 44-32 74-52 113H-15C-27 64-63 44-67-7Z" fill="url(#near-envelope)" stroke="#92a476" stroke-width="1.5"/>
        <path d="M-2-103C-43-68-40 24-9 98M-2-103c39 33 46 118 14 201M-63-39C-21-58 28-54 65-34M-54 29c31 15 69 18 111 0M-29 75c17 9 38 9 61 0" stroke="#aab98e" stroke-width="1.1"/>
        <path d="m-45-74 33-21 45 17 15 22-94-3Z" fill="url(#near-pv)" stroke="#cdd5b1" stroke-width="1.5"/>
        <path d="m-47-59 93 3" stroke="#d4d9b6" stroke-width="1"/>
        <path d="m-15 96-9 39m42-39 6 39m-27-37 0 37" stroke="#a79669" stroke-width="1.6"/>
        <path d="m-31 132 62 0-5 26-49 0Z" fill="url(#near-copper)" stroke="#969365" stroke-width="1.5"/>
        <rect x="-14" y="137" width="27" height="12" rx="3" fill="#a8b995" stroke="#d0d6b1"/>
        <path d="M-25 151h49M-21 128l-1-11m2 6-8-7m41 12 3-12m-3 8 9-8" stroke="#87a06a" stroke-width="2"/>
        <path d="M-47-28c6-25 12-38 22-50" stroke="#f7f0d6" stroke-width="3" opacity=".65"/>
      </g>
      <g id="near-observation-satellite">
        <path d="M-18-8h-40v28h40m36-28h40v28H18" fill="url(#near-pv)" stroke="#aebf98" stroke-width="1.2"/>
        <rect x="-16" y="-14" width="32" height="38" rx="5" fill="#d3d9b7" stroke="#a2b08a" stroke-width="1.2"/>
        <path d="M0-14v-23l9-5m-3 67 12 21" stroke="#a7996b" stroke-width="1.4"/>
        <path d="M5 44c7-9 21-9 28 0-8 10-21 10-28 0Z" fill="#dedbbb" stroke="#acb891"/>
        <path d="M-9-5h18m-18 10h18" stroke="#bea77d" stroke-width="2"/>
      </g>
    </defs>
    <g class="ambient-motion future-balloon-far"><g transform="scale(.45)"><g class="ambient-motion future-envelope-bob"><use href="#near-solar-balloon"/></g></g></g>
    <g class="ambient-motion future-orbit-far"><g transform="scale(.55) rotate(-18)"><use href="#near-observation-satellite"/></g></g>
    <g class="ambient-motion future-balloon-near"><g class="ambient-motion future-envelope-bob"><use href="#near-solar-balloon"/></g></g>
  </svg>`;

  const ocean = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 660" fill="none">
    <defs>
      <linearGradient id="marine-water" x1="800" y1="20" x2="800" y2="660" gradientUnits="userSpaceOnUse"><stop stop-color="#e1ead0"/><stop offset=".28" stop-color="#bdd3c0"/><stop offset="1" stop-color="#8cb19c"/></linearGradient>
      <linearGradient id="marine-sand" x2="0" y2="1"><stop stop-color="#d4d3a9"/><stop offset="1" stop-color="#d5ddbc"/></linearGradient>
      <linearGradient id="marine-whale" x2="1" y2="1"><stop stop-color="#739b85"/><stop offset="1" stop-color="#527f70"/></linearGradient>
      <linearGradient id="marine-shell" x2="1" y2="1"><stop stop-color="#becb94"/><stop offset="1" stop-color="#7c9e68"/></linearGradient>
      <pattern id="marine-pv" width="21" height="18" patternUnits="userSpaceOnUse"><rect width="21" height="18" fill="#6c9781"/><rect x="2" y="2" width="17" height="14" stroke="#c2d5b5" stroke-width=".7"/><path d="M10 2v14" stroke="#b4cda9" stroke-width=".5"/></pattern>
      <g id="marine-fish"><path d="M-23 0C-9-18 17-16 30 0 16 17-11 17-23 0L-39-14v28Z" fill="#bad0a3" stroke="#789d7c"/><path d="m1-12 9-12 7 14" fill="#93b891"/><circle cx="20" cy="-2" r="2" fill="#527b61"/><path d="M-10 3c10 5 16 5 24 0" stroke="#d8e3bf"/></g>
      <g id="marine-kelp"><path d="M0 0c-7-45 15-77 1-118-9-30 7-47 0-79" stroke="#597e55" stroke-width="4"/><path d="M0-41c-32-3-43-23-34-34C-13-71-1-57 0-41Zm1-41c30-3 45-17 37-33-23 4-35 22-37 33Zm1-36c-32 1-36-20-30-30 16 0 27 14 30 30Zm0-37c23-2 31-18 23-26-15 5-20 13-23 26Z" fill="#81a56a"/><path d="m0-41-22-24m23-17 26-23m-25-13-20-21" stroke="#b0c58b" stroke-width="1"/></g>
      <g id="marine-coral"><path d="M0 0v-63m0 36-22-12v-31m22 30 24-12v-34m-46 32-13-10m37 16 13-12M0-48l-11-14m11 38 12-8" stroke="#b5ae7c" stroke-width="9" stroke-linecap="round"/></g>
    </defs>
    <path d="M0 50c153-33 236 33 390 0 156-34 241 29 401 0 151-28 287 25 438-1 112-20 220 11 371 2v609H0Z" fill="url(#marine-water)"/>
    <path class="ambient-motion ocean-surface" d="M0 50c153-33 236 33 390 0 156-34 241 29 401 0 151-28 287 25 438-1 112-20 220 11 371 2" stroke="#f3f4df" stroke-width="4"/>
    <g class="ambient-motion ocean-light-rays" fill="#f7f3d8" opacity=".18"><path d="m340 50 33 0 109 410-137 0Z"/><path d="m896 49 39 0-130 477-105 0Z"/><path d="m1189 50 21 0 207 471-91 0Z"/></g>
    <g stroke="#d9e5c7" opacity=".35" stroke-width="1.5"><path d="M39 169c197-26 262 20 365-2m494 34c122-16 213 13 344-2M346 415c167-25 247 20 373 0m441 37c88-17 189 2 328-8"/></g>
    <path d="M0 559c158-29 260 13 409-8 185-26 341 23 511-7 264-46 431 37 680-2v118H0Z" fill="url(#marine-sand)"/>
    <path d="M0 604c187-37 295 17 425-6 194-35 339 9 544-7 237-19 372 8 631-10" stroke="#a1b38b" stroke-width="2" opacity=".6"/>

    <!-- A whale moves slowly through the open water, with small fin movement. -->
    <g transform="translate(170 239)"><g class="ambient-motion ocean-whale-glide">
      <path d="M4 10C56-35 162-42 227-10c65 33 118 39 180 22l12 17c-90 63-172 56-248 48C99 70 19 57 4 10Z" fill="url(#marine-whale)" stroke="#5e8a75" stroke-width="2"/>
      <path d="M17 33c66 19 126 29 204 30 68 1 123-11 170-27-50 40-115 51-220 40C99 70 51 60 17 33Z" fill="#b2c6a2"/>
      <g transform="translate(404 20)"><g class="ambient-motion ocean-whale-tail"><path d="M-5 0c20-10 40-16 61-46 9 28-3 48-27 53 29 4 41 23 42 43-28-3-48-17-70-32Z" fill="#699481" stroke="#5f8772" stroke-width="2"/></g></g>
      <g transform="translate(139 39)"><g class="ambient-motion ocean-whale-fin"><path d="M-8-5c27 8 41 30 45 65-30-5-50-24-54-52Z" fill="#668f76" stroke="#5c836a"/></g></g>
      <circle cx="40" cy="14" r="3" fill="#3f6e5b"/><path d="M19 26c20 5 34 7 51 5m19 19 6 23m10-20 6 23m10-20 6 20m10-17 6 16" stroke="#689477" stroke-width="1.4"/>
    </g></g>
    <!-- Turtle, rays, and small fish travel at different, unhurried rhythms. -->
    <g transform="translate(825 256)"><g class="ambient-motion ocean-turtle-glide"><path d="m-34-19-47-22c-15 28 14 42 36 37m55-11 32-30c26 23 4 44-21 43m-23 27-32 34c30 15 47-5 45-28m-10-30 41 10c-3 23-24 24-42 6" fill="#93b389" stroke="#759d73"/>
      <ellipse rx="45" ry="35" fill="url(#marine-shell)" stroke="#75996c" stroke-width="2"/><path d="m-17-22 29-3 18 19-4 26-26 9-23-17Z" stroke="#718d5a" stroke-width="2"/><path d="m-17-22-15-2m-9 11 18 6m-16 19 18-1m23 29 0-11m24-9 12 8m3-42-12 8M13-25l5-9" stroke="#86a56d"/>
      <path d="M43-10c33-19 43 14 16 21L43 8Z" fill="#a6c29a" stroke="#789e73"/><circle cx="62" cy="-2" r="2" fill="#52775b"/>
    </g></g>
    <g transform="translate(643 389)"><g class="ambient-motion ocean-ray-glide"><path d="M-13-10c-37-2-60-26-91-34 18 58 39 77 84 54l12 7c40 37 74 17 99-26-40 6-59-7-79-10Z" fill="#8bb0a0" stroke="#6f9b8a" stroke-width="2"/><path d="M-4 12c-4 45 14 53 29 75" stroke="#698e7c" stroke-width="2"/><circle cx="-8" cy="-9" r="2" fill="#547965"/><circle cx="4" cy="-7" r="2" fill="#547965"/></g></g>
    <g transform="translate(752 157)"><g class="ambient-motion ocean-school-one"><use href="#marine-fish" transform="scale(.65)"/><use href="#marine-fish" transform="translate(64 14) scale(.5)"/><use href="#marine-fish" transform="translate(103 -18) scale(.6)"/><use href="#marine-fish" transform="translate(151 13) scale(.45)"/><use href="#marine-fish" transform="translate(27 -34) scale(.4)"/></g></g>
    <g transform="translate(1137 468)"><g class="ambient-motion ocean-school-two"><use href="#marine-fish" transform="rotate(180) scale(.6)"/><use href="#marine-fish" transform="translate(62 22) rotate(180) scale(.48)"/><use href="#marine-fish" transform="translate(122 -9) rotate(180) scale(.5)"/></g></g>

    <!-- Imagined tidal generator, clearly an illustration rather than a product claim. -->
    <path d="M314 511v74m-34 0h71" stroke="#859f78" stroke-width="9"/>
    <circle cx="315" cy="466" r="68" fill="#b8ceb0" fill-opacity=".24" stroke="#8baa83" stroke-width="5"/>
    <circle cx="315" cy="466" r="58" stroke="#c1d3b2" stroke-width="2"/>
    <g transform="translate(315 466)"><g class="ambient-motion ocean-turbine"><path d="M0 0c-19-42-5-59 9-50 10 12 10 34-9 50Zm0 0c46 5 54 27 39 35-16 4-37-9-39-35Zm0 0c-27 34-51 36-52 18 3-16 25-28 52-18Z" fill="#8da989" stroke="#779570" stroke-width="2"/><circle r="12" fill="#c6cba2" stroke="#83956e" stroke-width="3"/></g></g>
    <path d="M326 572c185 22 327-17 476-5" stroke="#a3af7f" stroke-width="3"/>

    <!-- A solar buoy links a surface platform to a quiet underwater sensor. -->
    <g transform="translate(1104 50)"><g class="ambient-motion ocean-buoy-bob"><path d="M-59 12h118l-14 18h-74Z" fill="#c9bd89" stroke="#a29666" stroke-width="2"/>
      <path d="m-42 3 16-36 66 0 15 36Z" fill="url(#marine-pv)" stroke="#d3d7ac" stroke-width="3"/><path d="M-7-33v-31m0 0 12-8" stroke="#98a279" stroke-width="2"/><circle cx="-7" cy="-66" r="3" fill="#bcb781"/>
      <path d="M0 29c-10 84 6 125-1 179" stroke="#8ea480" stroke-width="2"/><rect x="-17" y="208" width="35" height="56" rx="7" fill="#a9b794" stroke="#839d78" stroke-width="2"/><rect x="-9" y="221" width="19" height="18" rx="3" fill="#749a80"/><circle cx="0" cy="250" r="3" fill="#d7ca85"/>
    </g></g>

    <!-- A small observation ROV, with caged propellers and a steady camera. -->
    <g transform="translate(1184 357)"><g class="ambient-motion ocean-rov-hover"><path d="m-72-12 136-8 27 27-137 19Z" fill="#c7c79c" stroke="#8da080" stroke-width="2"/><path d="m-72-12 26 40 137-21" stroke="#a8b18c" stroke-width="5"/>
      <rect x="-32" y="-31" width="62" height="46" rx="8" fill="#aebc98" stroke="#869e7c" stroke-width="2"/><rect x="-17" y="-20" width="32" height="18" rx="4" fill="#7d9e86"/><circle cx="70" cy="-1" r="15" fill="#829d80" stroke="#d3d8ad" stroke-width="5"/><circle cx="70" cy="-1" r="7" fill="#638b78"/>
      <path d="m-38 24-13 26 89 0 16-28" stroke="#9aa984" stroke-width="4"/>
      <g transform="translate(-57 7)"><circle r="19" stroke="#a2b38a" stroke-width="3"/><g class="ambient-motion ocean-rov-propeller"><path d="M0-13c11 3 11 9 0 13-11-3-11-9 0-13Zm0 13c-11-3-11-9 0-13 11 3 11 9 0 13Z" fill="#879f7b"/><circle r="3" fill="#d1cca1"/></g></g>
      <path d="m-27-29 9-10 34 0 10 8" stroke="#91a17b" stroke-width="3"/>
    </g></g>

    <!-- Kelp and reef animals move with the current; scenery never covers text. -->
    <g transform="translate(105 585)"><g class="ambient-motion ocean-kelp"><use href="#marine-kelp" transform="scale(1.1)"/></g></g>
    <g transform="translate(153 592)"><g class="ambient-motion ocean-kelp-delayed"><use href="#marine-kelp" transform="scale(.76)"/></g></g>
    <g transform="translate(1488 574)"><g class="ambient-motion ocean-kelp"><use href="#marine-kelp" transform="scale(1.15)"/></g></g>
    <g transform="translate(1424 595)"><g class="ambient-motion ocean-kelp-delayed"><use href="#marine-kelp" transform="scale(.85)"/></g></g>
    <use href="#marine-coral" transform="translate(888 571) scale(.9)"/><use href="#marine-coral" transform="translate(927 582) scale(.6)"/>
    <g fill="#b5c098" stroke="#96a884"><ellipse cx="1318" cy="585" rx="39" ry="13"/><ellipse cx="179" cy="598" rx="32" ry="10"/><path d="m529 585 9-15 10 14 18-3-10 13 7 17-19-6-16 9 2-19-14-8Z" fill="#c0b383"/></g>
    <g transform="translate(505 456)"><g class="ambient-motion ocean-bubbles"><circle cy="0" r="4" stroke="#d6e3c5"/><circle cx="14" cy="-35" r="3" stroke="#d6e3c5"/><circle cx="-3" cy="-64" r="2" stroke="#d6e3c5"/></g></g>
    <g transform="translate(1248 282)"><g class="ambient-motion ocean-bubbles-slow"><circle r="3" stroke="#d6e3c5"/><circle cx="-9" cy="-24" r="2" stroke="#d6e3c5"/></g></g>
    <g transform="translate(976 389)"><g class="ambient-motion ocean-jellyfish"><g class="ambient-motion ocean-jelly-pulse"><path d="M-23 0c-4-47 51-48 48 0Z" fill="#d4ddbd" fill-opacity=".55" stroke="#a7c2aa" stroke-width="1.5"/><path d="M-23 0c12 6 30 6 48 0" stroke="#c9dcc4"/><path d="M-15 2c-14 19 14 28 0 51m11-51c-11 23 14 36 1 64M7 2c14 21-12 30 1 57m10-57c14 15-10 27 1 42" stroke="#b3d0b8" stroke-width="1.2"/></g></g></g>
  </svg>`;

  function init(document, window) {
    const skyPlaceholder = document.getElementById('sky-canopy');
    const workshop = document.querySelector('#workshop-scene > svg');
    let skyElement = skyPlaceholder;
    if (skyPlaceholder && workshop) {
      const namespace = 'http://www.w3.org/2000/svg';
      const layer = document.createElementNS(namespace, 'g');
      layer.id = 'sky-canopy';
      layer.setAttribute('class', 'sky-layer');
      layer.setAttribute('data-ambient', 'sky');
      layer.setAttribute('aria-hidden', 'true');
      const source = new window.DOMParser().parseFromString(sky, 'image/svg+xml').documentElement;
      const illustration = document.importNode(source, true);
      illustration.setAttribute('x', '0');
      illustration.setAttribute('y', '-105');
      illustration.setAttribute('width', '760');
      illustration.setAttribute('height', '105');
      illustration.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      layer.append(illustration);
      const defs = workshop.querySelector('defs');
      const gradient = document.createElementNS(namespace, 'linearGradient');
      gradient.id = 'joined-sky-wash';
      gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
      gradient.setAttribute('x1', '0'); gradient.setAttribute('x2', '0');
      gradient.setAttribute('y1', '-105'); gradient.setAttribute('y2', '0');
      for (const [offset, color] of [['0', '#f0eddf'], ['1', '#f4efce']]) {
        const stop = document.createElementNS(namespace, 'stop');
        stop.setAttribute('offset', offset); stop.setAttribute('stop-color', color);
        gradient.append(stop);
      }
      defs.append(gradient);
      const wash = document.createElementNS(namespace, 'rect');
      wash.setAttribute('x', '0'); wash.setAttribute('y', '-105');
      wash.setAttribute('width', '760'); wash.setAttribute('height', '106');
      wash.setAttribute('fill', 'url(#joined-sky-wash)');
      workshop.insertBefore(wash, defs.nextSibling);
      workshop.insertBefore(layer, wash.nextSibling);
      workshop.setAttribute('viewBox', '0 -105 760 665');
      skyPlaceholder.remove();
      skyElement = layer;
    } else if (skyPlaceholder) skyPlaceholder.innerHTML = sky;
    const oceanElement = document.getElementById('ocean-landscape');
    if (oceanElement) oceanElement.innerHTML = ocean;
    const airspaceElement = document.getElementById('future-airspace');
    if (airspaceElement) airspaceElement.innerHTML = airspace;
    if (workshop) {
      ['lab-water-stream', 'lab-river-flow'].forEach(id => workshop.querySelector(`#${id}`)?.classList.add('ambient-garden-motion', 'garden-current'));
      workshop.querySelector('#lab-sun-rays')?.classList.add('ambient-garden-motion', 'garden-ray-turn');
      workshop.querySelectorAll('use[href="#lab-sprig"]').forEach(sprig => {
        const sway = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        sway.setAttribute('class', 'ambient-garden-motion garden-sprig');
        sprig.parentNode.insertBefore(sway, sprig);
        sway.append(sprig);
      });
    }
    const elements = [skyElement, oceanElement, airspaceElement, workshop].filter(Boolean);
    const preference = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    const visibility = new Map(elements.map(element => [element, !('IntersectionObserver' in window)]));
    function sync() {
      elements.forEach(element => {
        const active = String(Boolean(visibility.get(element)) && !document.hidden && !preference.matches);
        if (element === workshop) element.dataset.gardenRunning = active;
        else element.dataset.ambientRunning = active;
      });
    }
    if ('IntersectionObserver' in window) {
      const observer = new window.IntersectionObserver(entries => {
        entries.forEach(entry => visibility.set(entry.target, entry.isIntersecting));
        sync();
      }, { threshold: .02 });
      elements.forEach(element => observer.observe(element));
    }
    document.addEventListener('visibilitychange', sync);
    if (preference.addEventListener) preference.addEventListener('change', sync);
    sync();
  }
  root.AmbientWorlds = { sky, ocean, airspace, init };
  if (typeof module !== 'undefined' && module.exports) module.exports = { sky, ocean, airspace, init };
  if (typeof document !== 'undefined') init(document, root);
})(typeof window !== 'undefined' ? window : globalThis);
