(function (root) {
  'use strict';
  function cog(radius, teeth) {
    const points = [];
    for (let index = 0; index < teeth * 4; index++) {
      const angle = index * Math.PI * 2 / (teeth * 4);
      const length = index % 4 === 1 || index % 4 === 2 ? radius : radius * .86;
      points.push(`${index ? 'L' : 'M'}${(Math.cos(angle) * length).toFixed(2)},${(Math.sin(angle) * length).toFixed(2)}`);
    }
    return `${points.join(' ')}Z`;
  }
  const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 560" role="group" aria-labelledby="landscape-title landscape-description">
    <title id="landscape-title">A sunlit, working solarpunk landscape</title>
    <desc id="landscape-description">A water wheel drives reclaimed gears beside solar panels and a robot tending a seedling. Drag or click the wheel, sunlight, or robot directly. Keyboard users can focus those objects and use Enter or arrow keys.</desc>
    <defs>
      <linearGradient id="lab-sky" x2="0" y2="1"><stop stop-color="#f4efce"/><stop offset="1" stop-color="#dae5bd"/></linearGradient>
      <linearGradient id="lab-copper" x2="1" y2="1"><stop stop-color="#d8b080"/><stop offset=".4" stop-color="#ae794d"/><stop offset="1" stop-color="#986c43"/></linearGradient>
      <linearGradient id="lab-steel" x2="1" y2="1"><stop stop-color="#d8dbc0"/><stop offset=".5" stop-color="#99ad80"/><stop offset="1" stop-color="#c1cc9f"/></linearGradient>
      <linearGradient id="lab-leaf" x2="1" y2="1"><stop stop-color="#b8cc7b"/><stop offset="1" stop-color="#638a47"/></linearGradient>
      <pattern id="lab-pv" width="31" height="28" patternUnits="userSpaceOnUse"><rect width="31" height="28" fill="#749c87"/><rect x="2" y="2" width="27" height="24" rx="2" stroke="#c3d4b6" fill="none"/><path d="M15.5 2v24M2 14h27" stroke="#abc5a6" stroke-width=".7"/></pattern>
      <pattern id="lab-wear" width="80" height="70" patternUnits="userSpaceOnUse"><path d="m3 10 15-2m17 4 21-3m-31 38 18-2m11 17 20-1" stroke="#f2d3a4" opacity=".4"/><path d="m12 24 11-4 9 3-7 4Zm41 24 16-3 5 3-14 4Z" fill="#886038" opacity=".15"/></pattern>
      <g id="lab-bolt"><circle r="4" fill="#d3d4ae" stroke="#667b4c"/><path d="m-2-2 4 4" stroke="#667b4c"/></g>
      <g id="lab-sprig"><path d="M0 0c3-23-2-44 2-71" stroke="#70934a" stroke-width="2" fill="none"/><path d="M1-22C-20-21-28-34-27-46-9-44 1-35 1-22Zm1-20C25-37 31-48 32-61 12-62 5-53 2-42Z" fill="url(#lab-leaf)"/><path d="m1-22-18-17m19-3 22-12" stroke="#d4dda4" fill="none"/></g>
    </defs>
    <path d="M0 0h760v560H0z" fill="url(#lab-sky)"/>
    <path d="M0 298c64-43 95-21 142-37 78-27 135 4 206-27 98-43 164 38 250 8 75-26 125-8 162 11v307H0Z" fill="#b7c993"/>
    <path d="M0 345c111-57 188 16 262-9 111-38 211 30 309-2 77-25 139-7 189 4v222H0Z" fill="#a1bb7f"/>
    <g id="lab-sun-position"><g transform="translate(455 81)"><circle r="37" fill="#e3c87b"/><circle r="45" stroke="#d1bd74" fill="none"/><g id="lab-sun-rays" stroke="#cab56a" stroke-width="2"><path d="M0-57v-10M0 57v10M57 0h10M-57 0h-10M40-40l7-7M-40 40l-7 7M40 40l7 7M-40-40l-7-7"/></g><circle class="workshop-handle" r="19"/></g></g>
    <g fill="none" stroke="#9eaf79" stroke-width="1.5"><path d="m590 64 8-5 8 3m-382 61 10-4 9 3M53 186c23-11 35-9 49-4"/></g>
    <!-- A small greenhouse is integrated with reused industrial parts. -->
    <path d="M289 349V182c0-102 209-102 209 0v167Z" fill="#dbe6b9" stroke="#728d57" stroke-width="5"/>
    <path d="M289 349V182c0-102 209-102 209 0M394 108v241M290 181h207M290 257h207M342 124v225M447 124v225" stroke="#83985f" stroke-width="4" fill="none"/>
    <path d="m316 218 14-13m28 37 15-14m82-47 13-13" stroke="#f5f3d4" stroke-width="5" opacity=".8"/>
    <use href="#lab-sprig" transform="translate(329 336) scale(.8)"/><use href="#lab-sprig" transform="translate(444 343) scale(.9)"/>
    <path d="m298 335 29-5 8 25-27 4Zm132 2 27-4 8 23-25 4Z" fill="#b1895b" stroke="#708353"/>
    <rect x="284" y="344" width="219" height="15" fill="url(#lab-copper)" stroke="#789158"/>
    <!-- Recycled water trough feeds the wheel and returns into the river. -->
    <path d="M0 203h105l34 24v32" fill="none" stroke="#9e7146" stroke-width="20"/>
    <path d="M0 195h106l35 24" fill="none" stroke="#b9c89b" stroke-width="5"/>
    <path d="M0 203h105l34 24v32" fill="none" stroke="#72a993" stroke-width="10"/>
    <path class="water-path" id="lab-water-stream" d="M140 237c5 34 39 37 61 68 25 36 20 58 10 92s-15 54 8 74" stroke="#83bba2" stroke-width="12" fill="none"/>
    <path d="M0 476c87-28 119 29 215 2 90-25 146 26 220 5 98-28 180 27 325-2v79H0Z" fill="#8db6a0"/>
    <path d="M0 487c91-23 136 26 224 2 101-27 146 30 232 4 120-36 185 30 304 0" stroke="#c9d9b7" stroke-width="3" fill="none"/>
    <path class="water-path" id="lab-river-flow" d="M18 514c75-25 105 25 193 0s164 24 262 0 164 18 252 0" stroke="#cadebf" stroke-width="2" fill="none"/>
    <path d="M65 360v115m173-115v114M65 452h173" stroke="#8d9460" stroke-width="12"/>
    <path d="M64 361v113m173-113v113" stroke="#c5c992" stroke-width="2"/>
    <g transform="translate(153 327)"><g id="lab-water-wheel" role="button" tabindex="0" aria-label="Turn the water wheel and meshing gears one step">
      <circle class="wheel-rim" r="93" fill="#b7b484" stroke="#9e6c40" stroke-width="7"/>
      <circle r="79" fill="#d3d3a4" stroke="#b28b54" stroke-width="5"/>
      <g fill="#b38b54" stroke="#7c8553" stroke-width="1.5"><path d="M-5-84H5V84H-5Z"/><path d="M-84-5H84V5H-84Z"/><path d="m-63-55 8-8 118 118-8 8Z"/><path d="m55-63 8 8-118 118-8-8Z"/></g>
      <g fill="url(#lab-copper)" stroke="#8e693f" stroke-width="1.5">${Array.from({ length: 12 }, (_, index) => `<rect x="-15" y="-105" width="30" height="16" rx="2" transform="rotate(${index * 30})"/>`).join('')}</g>
      <circle r="26" fill="url(#lab-steel)" stroke="#7b8c56" stroke-width="4"/><circle r="10" fill="#a67949" stroke="#ead6a7" stroke-width="2"/>
      <circle r="88" fill="url(#lab-wear)" pointer-events="none" opacity=".5"/>
      <circle class="workshop-handle" r="29"/>
    </g></g>
    <path d="M153 327h108v82" stroke="#8b9660" stroke-width="13" fill="none"/><path d="M153 327h108v82" stroke="#c6cca0" stroke-width="3" fill="none"/>
    <g transform="translate(261 409)"><g id="lab-gear-large"><path d="${cog(42, 12)}" fill="url(#lab-copper)" stroke="#6d8251" stroke-width="2"/><circle r="27" fill="#cad3a6" stroke="#8d9c66" stroke-width="3"/><path d="M-26 0h52M0-26v52" stroke="#a7844e" stroke-width="7"/><circle r="8" fill="#ebdfb4" stroke="#6e8252" stroke-width="2"/></g></g>
    <g transform="translate(316 426)"><g id="lab-gear-small"><path d="${cog(22, 8)}" fill="#b7c39b" stroke="#768b54" stroke-width="2"/><circle r="12" fill="#bd945a"/><circle r="4" fill="#f3e7bf"/></g></g>
    <!-- Reclaimed solar panel and visible copper/electronic connections. -->
    <path d="M569 167v84m93-53v56M551 253h128" stroke="#8a9761" stroke-width="6"/>
    <g id="lab-solar-panel"><path d="m509 127 135-17 60 75-138 18Z" fill="url(#lab-steel)" stroke="#81915f" stroke-width="4"/><path d="m518 131 122-15 54 63-123 17Z" fill="url(#lab-pv)" stroke="#e2e8c7" stroke-width="2"/><path d="m522 142 121-16m-110 31 121-16m-110 30 121-16" stroke="#c7d7b7" opacity=".4"/></g>
    <path class="energy-wire" id="lab-solar-wire" d="M657 198v73h-5v38" stroke="#a97846" stroke-width="4" fill="none"/>
    <path class="energy-wire" id="lab-water-wire" d="M328 425h54v-64h153" stroke="#a97846" stroke-width="4" fill="none"/>
    <path d="M356 459h369v15H356Z" fill="url(#lab-copper)" stroke="#728c53" stroke-width="2"/>
    <rect x="615" y="267" width="90" height="108" rx="3" fill="#a8bd85" stroke="#6c8850" stroke-width="3"/>
    <rect x="623" y="275" width="74" height="92" fill="#c1d39d" stroke="#90a96b"/>
    <g stroke="#ab8950" fill="none" stroke-width="2"><path d="M631 291h18l7 12h20m-45 28h19v13h29m-19-24h24v-23m-46 60h19l6-11h17"/><circle cx="631" cy="291" r="3"/><circle cx="678" cy="297" r="3"/><circle cx="638" cy="357" r="3"/></g>
    <rect x="649" y="302" width="26" height="27" rx="2" fill="#718e54" stroke="#e0e4bb"/>
    <path d="M655 296v6m8-6v6m8-6v6m-16 27v6m8-6v6m8-6v6" stroke="#879958" stroke-width="2"/>
    <circle id="lab-controller-led" cx="688" cy="354" r="5" fill="#e7c775" stroke="#92a665"/>
    <use href="#lab-bolt" x="627" y="279"/><use href="#lab-bolt" x="693" y="279"/><use href="#lab-bolt" x="627" y="364"/><use href="#lab-bolt" x="693" y="364"/>
    <!-- Articulated robot links share pivots, instead of floating in the drawing. -->
    <path d="M473 444h89v15h-89Z" fill="url(#lab-copper)" stroke="#6e8650" stroke-width="2"/><path d="m489 444 9-39h34l10 39Z" fill="url(#lab-steel)" stroke="#71874f" stroke-width="3"/>
    <circle cx="515" cy="402" r="22" fill="url(#lab-copper)" stroke="#7c8c52" stroke-width="3"/>
    <g id="lab-arm-upper">
      <path d="m502 400-47-111 30-12 45 113Z" fill="#a9ba7b" stroke="#758e50" stroke-width="3"/>
      <path d="m514 392-36-93" stroke="#c6ce9b" stroke-width="6"/><path d="m514 392-36-93" stroke="#b3854f" stroke-width="2"/>
      <circle cx="470" cy="288" r="22" fill="url(#lab-copper)" stroke="#718750" stroke-width="3"/><circle cx="470" cy="288" r="11" fill="#ced6a4" stroke="#8da169" stroke-width="2"/>
      <g id="lab-arm-forearm"><path d="m465 274 90-45 13 22-89 51Z" fill="url(#lab-steel)" stroke="#728b4e" stroke-width="3"/><path d="m481 278 69-33" stroke="#b9844f" stroke-width="3"/><circle cx="559" cy="243" r="14" fill="url(#lab-copper)" stroke="#73834c" stroke-width="2"/><path d="m570 246 23 9-3 24m-25-23 11 21 14 3" stroke="#7e9862" stroke-width="7" fill="none" stroke-linecap="round"/><path d="m571 247 20 9-3 17" stroke="#d8deb4" stroke-width="2" fill="none"/><circle cx="592" cy="265" r="3" fill="#a9bf8b"/></g>
      <circle class="workshop-handle" cx="470" cy="288" r="27"/>
    </g>
    <circle cx="515" cy="402" r="11" fill="#d9deb5" stroke="#798d56" stroke-width="2"/>
    <path d="M515 388v27m-8-13h16" stroke="#8b9c62"/>
    <path d="M505 353c55 0 20 50 33 65" stroke="#b38550" stroke-width="4" fill="none"/>
    <!-- A seedling and water droplet make the useful purpose visible. -->
    <ellipse cx="646" cy="442" rx="32" ry="8" fill="#899867" opacity=".35"/>
    <path d="m617 396 56 0-8 40h-40Z" fill="url(#lab-copper)" stroke="#839259" stroke-width="2"/><ellipse cx="645" cy="396" rx="28" ry="7" fill="#7f8555" stroke="#b39057" stroke-width="2"/>
    <path d="M646 396c0-25-3-47 1-73" stroke="#74994e" stroke-width="3" fill="none"/>
    <g class="seedling-leaves"><path d="M646 355c-35 0-43-16-42-32 27 1 40 14 42 32Zm0-19c29 4 49-9 51-29-31 1-45 12-51 29Z" fill="url(#lab-leaf)" stroke="#92ac62"/><path d="m646 355-30-23m30 4 37-20" stroke="#d5e0a5"/></g>
    <g class="workshop-flower" aria-hidden="true" pointer-events="none"><path d="M647 325c-14 4-22-2-21-10 1-7 9-9 14-4-3-8 1-15 8-15 7 0 10 8 6 15 7-5 14-1 14 6 0 8-10 10-21 8Z" fill="#f7c484" stroke="#ac7042" stroke-width="2"/><circle cx="647" cy="317" r="5" fill="#8e5230"/></g>
    <path id="lab-water-drop" d="M638 314c0-5 8-14 8-14s8 9 8 14c0 11-16 11-16 0Z" fill="#8bbba1" stroke="#729e85" opacity="0"/>
    <circle id="scene-worklight" cx="553" cy="208" r="7" fill="#ebd994" stroke="#c6b16b"/>
    <!-- Repairability, vegetation, and a visible water return complete the landscape. -->
    <path d="M0 449c43-32 73-14 100-12 35-19 65-3 94 20l-11 26c-60-2-121-13-183-3Z" fill="#96b473"/>
    <path d="M760 421c-40-26-65-2-83 12-31-7-46 13-38 40 53 2 87 20 121 9Z" fill="#8fab6c"/>
    <use href="#lab-sprig" transform="translate(46 470) scale(1.05)"/><use href="#lab-sprig" transform="translate(743 452) scale(.95)"/><use href="#lab-sprig" transform="translate(699 476) scale(.7)"/>
    <path d="m22 434 2-69m0 30-10-10m10 22 11-13" stroke="#7e984f" stroke-width="3"/><path d="M24 366v-18" stroke="#ae8251" stroke-width="5"/>
    <g fill="#7d9363"><ellipse cx="102" cy="459" rx="16" ry="5"/><ellipse cx="714" cy="467" rx="10" ry="4"/></g>
  </svg>`;
  root.WorkshopScene = scene;
  if (typeof module !== 'undefined' && module.exports) module.exports = scene;
})(typeof window !== 'undefined' ? window : globalThis);
