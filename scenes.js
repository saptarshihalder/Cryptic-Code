(() => {
  const art = {
    blackout: {
      colors: ["#eac49a", "#263758", "#4c5978", "#10192c"],
      picture: `<path d="M0 67 302 147h166L760 60v260H0Z" fill="#18243b"/>
        <path d="M0 39 300 135h170L760 32M0 116l300 56h168l292-62M0 301l300-93h170l290 81" fill="none" stroke="#53637f" stroke-width="2"/>
        <path d="M298 134h172v83H298z" fill="#1a263e" stroke="#667594"/><path d="M320 148h128v62H320z" fill="#10192b"/>
        <path d="M340 177h18l7-11 10 22 8-17 9 6h32" fill="none" stroke="#cfc59c" stroke-width="2"/>
        <path d="M618 64v188m23-192v198M138 74v189" stroke="#40516b" stroke-width="3"/>
        <path d="M40 300h670m-650-22h600" fill="none" stroke="#293956"/>`
    },
    service: {
      colors: ["#f0bd9b", "#34405a", "#3b5c6a", "#142330"],
      picture: `<path d="M0 32 460 92l300-51v279H0Z" fill="#202d40"/>
        <path d="M0 60 397 119h140L760 73M0 83l397 61h140l223-59M0 290l397-113h140l223 88" fill="none" stroke="#64748b" stroke-width="2"/>
        <path d="M394 119h145v60H394Z" fill="#0e1a2a" stroke="#92a5b2"/>
        <path d="M390 180h153l121 140H275Z" fill="#2c3d52" stroke="#74869b"/>
        <path d="M367 209h196m-225 29h248m-275 32h308m-337 28h370" stroke="#7c8996" stroke-width="2"/>
        <path d="M294 312l93-133m155 0 115 134" stroke="#a6a0a3" stroke-width="3"/>
        <path d="M460 119V77m-21 0h42" stroke="#b0a9ad" stroke-width="2"/><ellipse cx="460" cy="84" rx="18" ry="7" fill="#e58b6b"/>`
    },
    ghost: {
      colors: ["#b5dfdc", "#274e5a", "#376877", "#122a37"],
      picture: `<path d="M0 270 151 235l102 35 96-71 96 45 133-64 182 41v99H0Z" fill="#16313e"/>
        <path d="M559 237 612 57l58 168M573 205h83m-71-37h58m-49-35h34m-23-42h16" fill="none" stroke="#88adb1" stroke-width="3"/>
        <circle cx="612" cy="57" r="7" fill="#e2ce9a"/><g fill="none" stroke="#83b7b8" opacity=".6"><path d="M584 50q28-34 56 0m-70-9q42-50 84 0m-98-8q56-66 112 0"/></g>
        <path d="M80 277h190l38-15h136m-224-14 141-31h85" stroke="#668c99" fill="none"/>
        <path d="M425 288 489 231h58l45 57Z" fill="#244451" stroke="#68919a"/><path d="M480 251h70v15h-70z" fill="#1a333f"/>`
    },
    brine: {
      colors: ["#f1c399", "#334b69", "#52778c", "#142438"],
      picture: `<path d="M0 39h760v174H0Z" fill="#243c55"/><path d="M0 47h760m0 15H0m0 62h760m0 70H0M102 48v146m105-146v146m113-146v146m108-146v146m112-146v146m110-146v146" fill="none" stroke="#516b83" stroke-width="1.6"/>
        <path d="M428 197V75h204v122" fill="#1a2b42" stroke="#7190a6" stroke-width="3"/><path d="M468 190V90h125v100" fill="#111e31" stroke="#49647d"/>
        <path d="M472 173h115m-115-15h115m-113-15h111m-107-15h104" stroke="#455b72"/>
        <path d="M0 211h760v109H0Z" fill="#263e57"/><path d="M0 225h760M0 257h760M-20 320l240-109m93 109 41-109m280 109-119-109" fill="none" stroke="#64829a" opacity=".54"/>
        <path d="M579 86h71m-34 0v17" stroke="#b5a49c" stroke-width="2"/><ellipse cx="616" cy="107" rx="18" ry="8" fill="#f08972"/>
        <path d="M552 236h104m-91 5h76m-120 9h141" stroke="#c78c83" stroke-width="2" opacity=".56"/>
        <path d="M648 191v-34h43v34m-41-25h40" fill="none" stroke="#9a9297"/>`
    },
    moth: {
      colors: ["#f4ca89", "#5c4439", "#84664b", "#281f29"],
      picture: `<path d="M0 92 360 34l400 62v155H0Z" fill="#453440"/><path d="M0 94 359 37l401 60m-614-28v175M310 45v206M523 60v187M666 79v169" stroke="#9b7663" stroke-width="3" fill="none"/>
        <path d="M0 250h760v70H0Z" fill="#2b2736"/><path d="M0 262h760m-690 58 154-70m390 70-102-70" stroke="#9a7761" opacity=".55"/>
        <path d="M471 228h224v-79H471Z" fill="#292331" stroke="#c08f67"/><circle cx="528" cy="186" r="27" fill="#5f453f" stroke="#d6a277" stroke-width="3"/><circle cx="528" cy="186" r="10" fill="#282431"/><circle cx="609" cy="186" r="22" fill="#5f453f" stroke="#bb916f" stroke-width="2"/><circle cx="609" cy="186" r="8" fill="#282431"/>
        <path d="M528 159h80m-79 54h80m-154-91h215" stroke="#987764" opacity=".7"/>
        <path d="M568 59v52m-15 0h30l-4 10h-22Z" fill="#f2ce8a"/><path d="M516 247h142l30 73H492Z" fill="#986a47" opacity=".27"/>`
    },
    cinder: {
      colors: ["#f1bbbd", "#4c4867", "#796980", "#231e38"],
      picture: `<path d="M0 207h760v113H0Z" fill="#36334f"/><path d="M0 206h760m-650 27h618m-498 29h451m-350 29h331" stroke="#766e88" opacity=".55"/>
        <path d="M388 213V77h303v136" fill="#3c3a57" stroke="#aaa0ac" stroke-width="2"/><path d="M374 78 537 28 708 78Z" fill="#57546e" stroke="#a69ba9"/>
        <path d="M411 207V84h29v123m47 0V84h29v123m47 0V84h29v123m47 0V84h29v123" fill="#555169" stroke="#a398a5"/>
        <ellipse cx="537" cy="236" rx="135" ry="23" fill="#25263d" stroke="#9087a4" stroke-width="3"/><ellipse cx="537" cy="233" rx="115" ry="15" fill="#41425b"/>
        <path d="M524 222v-30l13-9 13 9v30" fill="#6b637a" stroke="#b5a2ad"/>
        <g fill="#e4afbd" opacity=".8"><circle cx="472" cy="237" r="3"/><circle cx="510" cy="233" r="2"/><circle cx="578" cy="242" r="3"/><circle cx="615" cy="234" r="2"/><circle cx="697" cy="180" r="2"/></g>`
    },
    ash: {
      colors: ["#dfcbb0", "#3f4650", "#596773", "#1a202c"],
      picture: `<path d="M0 65 294 34h417l49 33v186H0Z" fill="#282e3d"/>
        <g fill="none" stroke="#6f7781" stroke-width="2"><path d="M304 56h403v145H304zM316 87h380m-380 36h380m-380 36h380m-324-103v145m82-145v145m82-145v145m81-145v145"/></g>
        <g fill="#8e8b85" opacity=".58"><path d="M323 72h31v10h-31zm60 34h33v11h-33zm169-34h48v10h-48zm13 72h31v10h-31zm61-40h54v11h-54zm-215 73h35v10h-35z"/></g>
        <path d="M292 239h427l40 81H226Z" fill="#3a414c" stroke="#84898f"/>
        <path d="M474 239v-67l17-12h111l18 12v67Z" fill="#222b39" stroke="#818d9a"/><path d="M489 178h113v46H489z" fill="#2f4950"/><path d="M505 198h37m-37 10h69" stroke="#aed0bf" stroke-width="2"/>
        <path d="M642 224h24l-3 20h-18Z" fill="#b7a88e"/><path d="M666 227q14-2 9 9-3 4-10 3" fill="none" stroke="#a99e89"/>`
    },
    glass: {
      colors: ["#c1e1cb", "#34575a", "#568082", "#172939"],
      picture: `<path d="M0 57 309 105h390l61-50v200H0Z" fill="#243e46"/>
        <path d="M350 212v-90q0-47 48-47t48 47v90m24 0v-90q0-47 48-47t48 47v90m24 0v-90q0-47 48-47t48 47v90" fill="#28474e" stroke="#769f9e" stroke-width="2"/>
        <path d="M398 88v109m120-109v109m120-109v109m-289-61h337" stroke="#6c8c90" opacity=".6"/>
        <path d="M0 228h760v92H0Z" fill="#223641"/><path d="M381 262h307m-355 19h386m-440 18h470" stroke="#648687" opacity=".58"/>
        <path d="M562 248h56l-10-14h-34Zm19-14 6-23h9l5 23" fill="#d6d9ac"/>
        <path d="M589 212 533 96h119l-56 116" fill="#d5e5af" opacity=".17"/>
        <path d="M637 246h18v19h-18z" fill="#718b7f"/><path d="M642 246q1-10 13-16" fill="none" stroke="#b1d2a6"/>`
    },
    rain: {
      colors: ["#c6daf3", "#38466b", "#6e81a4", "#182b45"],
      picture: `<path d="M0 269 118 203l102 34 148-39 128 25 164-69 100 29v137H0Z" fill="#263d58"/>
        <path d="M0 249q190 11 345 11t415-32m-760 55q186 8 350 3t410-30" stroke="#91a8bf" opacity=".29" fill="none"/>
        <path d="M546 239v-70l32-30 21 29v71m-66 0h79" fill="#324b69" stroke="#a5b9ce" stroke-width="2"/>
        <path d="M477 67q21 81 115 102-20-39-115-102Z" fill="#677e9a" stroke="#d0d9e7" stroke-width="2"/>
        <path d="M528 123l60-68m-11 9 16-19" stroke="#b5c9e0" stroke-width="2"/><circle cx="594" cy="46" r="4" fill="#eee2c1"/>
        <path d="M422 241h232m-260 17h290m-260-17 18 17m201-17-18 17" fill="none" stroke="#acb7c9"/>
        <path d="m443 38-23 49m77-61-25 55m175-46-28 60m98-74-28 64m-95 48-23 45" stroke="#b2c7e1" opacity=".38" stroke-width="2"/>`
    },
    root: {
      colors: ["#f4c5aa", "#58445d", "#ac7585", "#292641"],
      picture: `<path d="M0 236 134 184l75 19 106-52 94 52 79-23 96 18 63-44 113 54v112H0Z" fill="#48425d"/>
        <path d="M0 271 168 220l97 21 112-40 114 33 77-33 87 19 105-22v122H0Z" fill="#333650"/>
        <path d="M528 255V89l26-31h68l26 31v166Z" fill="#4c4058" stroke="#ba9cab" stroke-width="2"/>
        <path d="M551 250V101h76v149" fill="#30364f" stroke="#a1849a"/><path d="M573 60V29m17 29V17m17 41V29" stroke="#e3afaa" stroke-width="2"/>
        <ellipse cx="590" cy="85" rx="32" ry="8" fill="#facfba"/><path d="M452 267h264m-293 19h307" stroke="#907a93"/>
        <path d="M600 224h18v19h-18zM560 224h16v19h-16z" fill="#8f7288"/>`
    },
    broadcast: {
      colors: ["#ffd2a1", "#63465a", "#bf8775", "#423248"],
      picture: `<path d="M0 188 218 161l129 36 413-47v170H0Z" fill="#453747"/>
        <path d="M343 59 760 78v155l-417-8Z" fill="#746071" stroke="#b69892" stroke-width="2"/>
        <g fill="#e9c6a7" opacity=".8"><path d="M367 89h133v3H367zm0 13h119v3H367zm0 13h145v3H367zm0 13h109v3H367zm0 13h140v3H367zm0 13h132v3H367zm0 13h95v3h-95zm173-77h165v3H540zm0 13h153v3H540zm0 13h127v3H540zm0 13h162v3H540zm0 13h146v3H540zm0 13h122v3H540zm0 13h166v3H540z"/></g>
        <path d="M487 259v-33l-7-11 5-13h12l5 13-5 11v33m83 0v-31l-8-11 4-14h13l5 14-7 11v31" stroke="#201f32" stroke-width="6" fill="#2c2638"/>`
    },
    silence: {
      colors: ["#b8d4e3", "#354d64", "#668399", "#202d45"],
      picture: `<path d="M0 237q150-62 381 14 159 52 379-55v124H0Z" fill="#23364a"/>
        <path d="M0 317q243-42 445-59t315-62m-760 110q243-42 445-58t315-62" fill="none" stroke="#7e94aa" stroke-width="2"/>
        <path d="M503 244l72-26 91-10 8 9-83 23-79 14Z" fill="#162338" stroke="#7994ac"/>
        <path d="m533 235 115-21m-102 15 9-2m8-2 9-2m8-2 9-2" stroke="#4e6479"/>
        <path d="M684 203v-61h38m-21 0v13" fill="none" stroke="#9ea6b3" stroke-width="2"/><ellipse cx="701" cy="158" rx="11" ry="5" fill="#f09882"/>`
    },
    witness: {
      colors: ["#f2d6a9", "#5e5a62", "#b5a089", "#333745"],
      picture: `<path d="M365 0h395v240H365Z" fill="#55535e"/><path d="M467 176V42h200v134" fill="#b0a08c" stroke="#e0c9a3" stroke-width="3"/><path d="M567 43v132m-100-67h200" stroke="#655f68" stroke-width="4"/>
        <path d="M365 239h395v81H365Z" fill="#454753"/><path d="M420 241h276l51 79H382Z" fill="#807161" stroke="#ac997e"/>
        <path d="M508 266l52-9 20 26-53 9Zm89-10 51 6-3 29-54-8Z" fill="#ead4aa" stroke="#c7ab84"/>
        <path d="m521 271 29-5m-26 10 30-6m54-8 31 4m-31 1 31 4" stroke="#857464"/>
        <path d="M700 251v-58h32v58m-40 0h45" fill="none" stroke="#b1a398" stroke-width="3"/>`
    }
  };

  function render(name, css = "", lit = false) {
    const entry = art[name];
    if (!entry) return "";
    const [accent, , sky, shade] = entry.colors;
    const id = `scene-${name}`;
    return `<svg class="place-art ${css}" viewBox="0 0 760 320" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs><linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
        <radialGradient id="${id}-light"><stop stop-color="${accent}" stop-opacity=".54"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs>
      <rect width="760" height="320" fill="url(#${id}-sky)"/>
      ${entry.picture}
      <ellipse cx="597" cy="168" rx="200" ry="137" fill="url(#${id}-light)" opacity="${lit ? ".88" : ".38"}"/>
      <path d="M0 314h760" stroke="${accent}" opacity=".3"/>
    </svg>`;
  }

  const relics = {
    hex: '<g transform="rotate(-10 89 45)"><rect x="39" y="25" width="75" height="47" rx="5" fill="#d0b58e"/><rect x="53" y="16" width="75" height="47" rx="5" fill="#8197a3" stroke="#c7d5d3"/><path d="M62 32h54m-54 8h39m-39 8h25" stroke="#374c65"/><circle cx="119" cy="24" r="3" fill="#273849"/></g>',
    reuse: '<ellipse cx="82" cy="59" rx="48" ry="10" fill="#704c43"/><path d="M43 43q5 27 38 29 34-2 40-29Z" fill="#d8b395" stroke="#edc6a3"/><ellipse cx="82" cy="43" rx="39" ry="10" fill="#9d756a" stroke="#e8c2a4"/><path d="m104 57-9 6 2 6" stroke="#845849" fill="none"/>',
    lwe: '<path d="M57 14h68v63H57Z" fill="#c4b0b8" stroke="#f4ccd0"/><path d="M66 28h48m-48 11h31m-31 10h47m-47 11h27" stroke="#6c5c7b"/><circle cx="107" cy="60" r="10" fill="none" stroke="#a06477" stroke-width="2"/>',
    indist: '<rect x="43" y="21" width="94" height="51" rx="4" fill="#536073" stroke="#9eaaaf"/><path d="M50 48h13l6-12 8 20 5-8h27l5-9 7 13 4-4h5" stroke="#b5d3c1" fill="none" stroke-width="2"/>',
    zk: '<path d="M74 64h36l-5-10H79Zm11-10 5-23h5l5 23" fill="#dde4ad"/><path d="M89 33 61 13h63L96 33" fill="#a9c8a8" opacity=".45"/><path d="M43 69h98" stroke="#a2b9b1"/>',
    bb84: '<g stroke="#c9e6f0" stroke-width="2" fill="none"><path d="M38 47h13l4-14 4 26 5-12h15l4-14 4 26 5-12h13l5-19 5 34 4-26 5 19 5-8h15"/></g>',
    "relay-repair": '<rect x="45" y="18" width="89" height="56" rx="4" fill="#4e4260" stroke="#d0a9a8"/><path d="M57 34h42m-42 10h62m-62 14h53" stroke="#c4a3a9"/><path d="M108 58h11" stroke="#ffe4c6" stroke-width="2"/>'
  };

  function relic(id) {
    const picture = relics[id];
    return picture ? `<svg class="relic-art" viewBox="0 0 180 90" aria-hidden="true"><rect width="180" height="90" rx="5" fill="#242a3d"/>
      <path d="M12 75V15h156v60Z" fill="none" stroke="#7f7486" opacity=".55"/>${picture}</svg>` : "";
  }

  window.cairnScenes = { render, relic, palette: name => art[name]?.colors ?? art.blackout.colors };
})();
