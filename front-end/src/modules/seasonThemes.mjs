// Drawings and settings of the seasonal decorations other than Christmas (ChristmasDecor and ChristmasGarland keep
// their own components). Each theme is read by SeasonDecor (app bar) and SeasonGarland (below the bar):
//
//   particles  things falling through the bar: { count, kind: 'snow' } or { count, arts: [art...], size: [min, max] }
//   scenery    still drawings behind the bar content: { art, className } placed by the CSS of SeasonDecor, or
//              { tile: art, tileWidth, tileHeight, className } repeated along the bar
//   peekers    characters popping in at a free spot of the bar: { art, width, height, from: 'bottom' | 'top' }
//   crossers   characters crossing the whole bar now and then: { art, width, height, path: [y start, y middle, y end] }
//              { art, place: 'free', width, minWidth } is centered in the largest free zone of the bar (no text)
//              { art, fallback: true } is only shown when no 'free' drawing found a zone
//   garland    optional, { wire: color | null, sag, spacing, top, motion: 'swing' | 'twinkle' | 'shimmer', glow, items: [art...] }
//
// An art is { viewBox, body }: the inner markup of an <svg>, written here (never user data). Inner animations use the
// classes sd-palm, sd-blink, sd-flap, sd-flutter, sd-bob, sd-spin-slow, sd-legs, sd-glow, sd-wiggle (styles in SeasonDecor).

const art = (viewBox, body) => Object.freeze({ viewBox, body })
const blush = (x1, x2, y, r = 2.4) =>
    `<circle cx="${x1}" cy="${y}" r="${r}" fill="#FF8A80" opacity=".65"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#FF8A80" opacity=".65"/>`
const eyes = (x1, x2, y, color = '#2B2B2B', rx = 1.8, ry = 2.2) =>
    `<g class="sd-blink" style="transform-origin:${(x1 + x2) / 2}px ${y}px">` +
    `<ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/></g>`

// ---------------------------------------------------------------- ski: mountains, snow, marmot, snowman, skier

const MOUNTAINS = art('0 0 1600 64',
    '<path d="M0 64 L70 30 L120 44 L210 12 L290 40 L340 28 L430 58 L520 22 L600 44 L690 8 L790 48 L860 30 L950 56 ' +
    'L1040 16 L1120 42 L1190 26 L1280 54 L1370 18 L1450 46 L1520 30 L1600 50 L1600 64 Z" fill="#C9D8F2"/>' +
    '<path d="M210 12 L188 23 L200 21 L210 27 L222 20 L236 22 Z M690 8 L664 22 L680 20 L692 26 L704 19 L718 21 Z ' +
    'M1040 16 L1016 28 L1030 26 L1042 31 L1054 25 L1066 27 Z M1370 18 L1346 30 L1360 28 L1372 33 L1384 27 L1396 29 Z ' +
    'M520 22 L500 32 L512 31 L522 35 L532 30 L544 31 Z" fill="#FFFFFF"/>')

const MARMOT = art('0 0 64 64',
    '<path d="M12 64 C12 40 20 27 32 27 C44 27 52 40 52 64 Z" fill="#9C6B43"/>' +
    '<ellipse cx="32" cy="50" rx="13" ry="10" fill="#D9B48A"/>' +
    '<path d="M17 34 C17 18 47 18 47 34 Z" fill="#E53935"/>' +
    '<rect x="15" y="31" width="34" height="6" rx="3" fill="#FFFFFF"/><circle cx="32" cy="19" r="4" fill="#FFFFFF"/>' +
    eyes(25.5, 38.5, 42) + '<ellipse cx="32" cy="47.5" rx="3.2" ry="2.2" fill="#4A2E1C"/>' +
    '<rect x="29.6" y="50.5" width="2.3" height="3.6" rx=".6" fill="#FFFFFF"/><rect x="32.1" y="50.5" width="2.3" height="3.6" rx=".6" fill="#FFFFFF"/>' +
    blush(21, 43, 48))

const SNOWMAN = art('0 0 64 64',
    '<circle cx="32" cy="74" r="25" fill="#FFFFFF"/>' +
    '<circle cx="32" cy="38" r="13" fill="#FFFFFF"/>' +
    '<path d="M18 50 Q32 56 46 50 L46 55 Q32 61 18 55 Z" fill="#3B5BDB"/><path d="M38 54 L43 64 L36 64 Z" fill="#3B5BDB"/>' +
    '<rect x="19" y="23" width="26" height="4" rx="2" fill="#263238"/><rect x="24" y="8" width="16" height="17" rx="2" fill="#263238"/>' +
    '<rect x="24" y="19" width="16" height="3.4" fill="#E53935"/>' +
    eyes(27.5, 36.5, 35, '#263238', 1.6, 1.9) + '<path d="M32 39 L45 41.5 L32 42.6 Z" fill="#FF8F00"/>' +
    '<circle cx="27.5" cy="45.5" r=".9" fill="#263238"/><circle cx="30.5" cy="46.8" r=".9" fill="#263238"/>' +
    '<circle cx="33.5" cy="46.8" r=".9" fill="#263238"/><circle cx="36.5" cy="45.5" r=".9" fill="#263238"/>' +
    blush(24, 40, 41, 2))

const SKIER = art('0 0 80 48',
    '<g class="sd-bob">' +
    '<circle class="sd-spray" cx="6" cy="40" r="2.2" fill="#FFFFFF"/><circle class="sd-spray" cx="2" cy="36" r="1.6" fill="#FFFFFF" style="animation-delay:-.3s"/>' +
    '<circle class="sd-spray" cx="10" cy="35" r="1.3" fill="#FFFFFF" style="animation-delay:-.6s"/>' +
    '<path d="M10 43 L70 43 Q76 43 77 38" fill="none" stroke="#FFC107" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M50 26 L28 39" stroke="#B0BEC5" stroke-width="1.4"/>' +
    '<path d="M31 42 L37 32 L45 41" fill="none" stroke="#1E3A8A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path class="sd-flutter" d="M45 20 Q37 16 30 19 Q36 21 44 23 Z" fill="#FFC107"/>' +
    '<path d="M37 32 L45 20" stroke="#E53935" stroke-width="7.5" stroke-linecap="round"/>' +
    '<path d="M43 23 L51 27" stroke="#E53935" stroke-width="3.6" stroke-linecap="round"/>' +
    '<circle cx="50" cy="15" r="5.6" fill="#FFD7B5"/><path d="M44.2 14.5 A5.9 5.9 0 0 1 55.8 13.4 Z" fill="#3B5BDB"/>' +
    '<rect x="49.5" y="13.8" width="6.5" height="3.2" rx="1.6" fill="#FFB300"/>' +
    '</g>')

const SNOWFLAKE = art('0 0 12 12',
    '<g stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round"><path d="M6 0.8 V11.2 M1.5 3.4 L10.5 8.6 M1.5 8.6 L10.5 3.4"/>' +
    '<path d="M4.6 1.8 L6 3 L7.4 1.8 M4.6 10.2 L6 9 L7.4 10.2" fill="none"/></g>')
const icicle = length => art(`0 0 8 ${length}`,
    `<path d="M0 0 H8 L4.6 ${length - 0.5} Q4 ${length} 3.4 ${length - 0.5} Z" fill="#DCEBFF"/>` +
    `<path d="M2 0 L3.6 ${length * 0.7}" stroke="#FFFFFF" stroke-width="1" opacity=".8"/>`)

// ---------------------------------------------------------------- easter: grass, petals, bunny, chick, flying bell

const GRASS = art('0 0 48 12',
    '<path d="M0 12 Q2 4 4 12 Q6 2 9 12 Q11 5 13 12 Q16 1 18 12 Q20 6 22 12 Q25 3 27 12 Q29 5 31 12 Q34 2 36 12 ' +
    'Q38 6 40 12 Q43 3 45 12 Q47 6 48 12 Z" fill="#7BC67E"/>' +
    '<circle cx="11" cy="5" r="2" fill="#FFF59D"/><circle cx="11" cy="5" r=".8" fill="#FFB300"/>' +
    '<circle cx="33" cy="4" r="2" fill="#F8BBD0"/><circle cx="33" cy="4" r=".8" fill="#FFB300"/>')

const BUNNY = art('0 0 64 64',
    '<g class="sd-wiggle" style="transform-origin:24px 34px"><ellipse cx="24" cy="18" rx="6" ry="17" fill="#F5F0EB"/>' +
    '<ellipse cx="24" cy="19" rx="3" ry="12" fill="#F8BBD0"/></g>' +
    '<g transform="rotate(14 40 34)"><ellipse cx="40" cy="18" rx="6" ry="17" fill="#F5F0EB"/><ellipse cx="40" cy="19" rx="3" ry="12" fill="#F8BBD0"/></g>' +
    '<ellipse cx="32" cy="48" rx="18" ry="15" fill="#F5F0EB"/><rect x="14" y="48" width="36" height="16" fill="#F5F0EB"/>' +
    eyes(25.5, 38.5, 45) + '<path d="M30 50 L34 50 L32 52.4 Z" fill="#F48FB1"/>' +
    '<path d="M32 52.4 Q30 55.5 28 54 M32 52.4 Q34 55.5 36 54" fill="none" stroke="#8D6E63" stroke-width="1.1" stroke-linecap="round"/>' +
    '<path d="M22 51 L13 49.5 M22 53 L13 54 M42 51 L51 49.5 M42 53 L51 54" stroke="#BCAAA4" stroke-width=".8"/>' +
    blush(22, 42, 50))

const CHICK = art('0 0 64 64',
    '<circle cx="32" cy="40" r="13" fill="#FFD54F"/>' +
    '<path d="M20 44 Q14 40 15 48 Z M44 44 Q50 40 49 48 Z" fill="#FFC107"/>' +
    eyes(27, 37, 38) + '<path d="M29.5 42 L34.5 42 L32 45.5 Z" fill="#FF8F00"/>' + blush(24, 40, 43, 2) +
    '<path d="M20 31 C20 15 44 15 44 31 L40 27 L36 31 L32 27 L28 31 L24 27 Z" fill="#FFF8E1" stroke="#E0C9A6" stroke-width="1" transform="rotate(-10 32 24)"/>' +
    '<path d="M13 64 L13 48 L19 42 L25 48 L32 42 L39 48 L45 42 L51 48 L51 64 Z" fill="#FFF8E1" stroke="#E0C9A6" stroke-width="1"/>' +
    '<path d="M18 56 Q32 52 46 56" fill="none" stroke="#81D4FA" stroke-width="2.4" stroke-linecap="round"/>' +
    '<circle cx="22" cy="60" r="1.6" fill="#F48FB1"/><circle cx="32" cy="61" r="1.6" fill="#F48FB1"/><circle cx="42" cy="60" r="1.6" fill="#F48FB1"/>')

const wing = side => side < 0
    ? '<path d="M20 17 C8 6 1 13 7 19 C1 21 5 28 16 25 Z" fill="#FFFFFF" stroke="#E3E8F0" stroke-width=".8"/>'
    : '<path d="M40 17 C52 6 59 13 53 19 C59 21 55 28 44 25 Z" fill="#FFFFFF" stroke="#E3E8F0" stroke-width=".8"/>'
const BELL = art('0 0 60 48',
    '<g class="sd-bob"><g class="sd-flap" style="transform-origin:30px 20px">' + wing(-1) + wing(1) + '</g>' +
    '<path d="M22 11 C22 4 38 4 38 11 C38 21 40 28 44 32 L16 32 C20 28 22 21 22 11 Z" fill="#F5B700" stroke="#C88A00" stroke-width="1"/>' +
    '<path d="M25 12 C25 18 24 25 21 30" fill="none" stroke="#FFE082" stroke-width="1.6" stroke-linecap="round"/>' +
    '<rect x="21.5" y="20" width="17" height="3" fill="#E53935"/>' +
    '<rect x="14" y="31" width="32" height="4" rx="2" fill="#E0A000"/><circle cx="30" cy="37.5" r="3" fill="#C88A00"/>' +
    '<path d="M30 7 L22 1 L22 12 Z M30 7 L38 1 L38 12 Z" fill="#E53935"/><circle cx="30" cy="7" r="2" fill="#C62828"/></g>')

const petal = color => art('0 0 10 10', `<ellipse cx="5" cy="5" rx="4.4" ry="2.4" fill="${color}"/><path d="M1.5 5 H8" stroke="#FFFFFF" stroke-width=".5" opacity=".6"/>`)

// ---------------------------------------------------------------- summer: sun, waves, crab, duck, seagull, sailboat

const SUN = art('0 0 100 100',
    '<g class="sd-spin-slow" style="transform-origin:50px 50px" stroke="#FFD54F" stroke-width="4" stroke-linecap="round">' +
    Array.from({ length: 12 }, (_, i) => {
        const a = i * Math.PI / 6
        const p = r => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`
        return `<path d="M${p(31)} L${p(i % 2 ? 40 : 46)}"/>`
    }).join('') + '</g><circle cx="50" cy="50" r="24" fill="#FFD54F"/><circle cx="50" cy="50" r="18" fill="#FFE082"/>')

const frond = (d, color) => `<path d="${d}" fill="${color}"/>`
const ISLAND = art('0 0 140 64',
    '<circle cx="106" cy="22" r="13" fill="#FFD54F"/>' +
    '<circle cx="106" cy="22" r="9" fill="#FFE082"/>' +
    '<path d="M10 64 C30 45 108 43 130 64 Z" fill="#F2CF84"/><path d="M62 64 C82 51 110 51 130 64 Z" fill="#E3B866"/>' +
    '<path d="M36 58 l1.6 -3.4 l1.6 3.4 l3.6 .4 l-2.7 2.4 l.8 3.6 l-3.3 -1.9 l-3.3 1.9 l.8 -3.6 l-2.7 -2.4 Z" fill="#FF8A65"/>' +
    '<path d="M92 53 C92 47 100 46 101 51 C104 47 110 50 107 54 Z" fill="#43A047"/>' +
    '<path d="M60 57 C61 43 67 31 75 22" fill="none" stroke="#8D6E63" stroke-width="4.6" stroke-linecap="round"/>' +
    '<path d="M59.4 50 h4.2 M60.6 44 h4.2 M62.6 38 h4.2 M65.4 32.4 h4.2 M68.8 27.4 h4" stroke="#6D4C41" stroke-width="1.1" stroke-linecap="round"/>' +
    '<g class="sd-palm" style="transform-origin:75px 22px">' +
    frond('M75 22 C83 13 95 13 103 21 C93 18 85 20 75 25 Z', '#2E7D32') +
    frond('M75 22 C87 21 97 27 101 37 C93 29 85 26 75 25 Z', '#43A047') +
    frond('M75 22 C67 13 55 13 47 21 C57 18 65 20 75 25 Z', '#43A047') +
    frond('M75 22 C63 21 53 27 49 37 C57 29 65 26 75 25 Z', '#2E7D32') +
    frond('M75 22 C73 13 77 7 85 5 C81 11 79 16 77 23 Z', '#388E3C') +
    '</g><circle cx="72.6" cy="26" r="2.3" fill="#6D4C41"/><circle cx="76.8" cy="26.6" r="2.3" fill="#795548"/>' +
    '<circle cx="74.6" cy="29.2" r="2.3" fill="#5D4037"/>')

const WAVE = art('0 0 40 10', '<path d="M0 6 Q10 0 20 6 T40 6 V10 H0 Z" fill="#4FC3F7"/><path d="M0 6 Q10 0 20 6 T40 6" fill="none" stroke="#FFFFFF" stroke-width="1.2"/>')

const claw = side => `<g class="sd-wiggle" style="transform-origin:${side < 0 ? 14 : 50}px 44px">` + (side < 0
    ? '<path d="M14 44 L9 32" stroke="#E64A19" stroke-width="3" stroke-linecap="round"/><path d="M4 22 C1 31 10 35 12 29 L8 27 L11 23 C9 18 5 18 4 22 Z" fill="#FF7043"/>'
    : '<path d="M50 44 L55 32" stroke="#E64A19" stroke-width="3" stroke-linecap="round"/><path d="M60 22 C63 31 54 35 52 29 L56 27 L53 23 C55 18 59 18 60 22 Z" fill="#FF7043"/>') + '</g>'
const CRAB = art('0 0 64 64',
    claw(-1) + claw(1) +
    '<path d="M26 46 L25 35 M38 46 L39 35" stroke="#E64A19" stroke-width="2.4" stroke-linecap="round"/>' +
    '<ellipse cx="32" cy="58" rx="21" ry="15" fill="#FF7043"/>' +
    '<circle cx="25" cy="33" r="4.4" fill="#FFFFFF"/><circle cx="39" cy="33" r="4.4" fill="#FFFFFF"/>' +
    eyes(25.6, 38.4, 33.4, '#2B2B2B', 1.9, 2.2) +
    '<path d="M26 54 Q32 59 38 54" fill="none" stroke="#BF360C" stroke-width="1.6" stroke-linecap="round"/>' + blush(21, 43, 53))

const DUCK = art('0 0 64 64',
    '<ellipse cx="30" cy="50" rx="16" ry="11" fill="#FFD54F"/><path d="M16 46 Q10 40 14 52 Z" fill="#FFD54F"/>' +
    '<circle cx="36" cy="33" r="10.5" fill="#FFD54F"/><path d="M45.5 34 Q54 35 45.5 38.5 Z" fill="#FF8F00"/>' +
    '<path d="M30 29.5 H43 V33 A2.7 2.7 0 0 1 37.6 33 V31.6 H35.4 V33 A2.7 2.7 0 0 1 30 33 Z" fill="#263238"/>' +
    '<path d="M28 47 Q32 52 37 47" fill="none" stroke="#FFB300" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="33" cy="38" r="2" fill="#FF8A80" opacity=".65"/>' +
    '<ellipse cx="32" cy="59" rx="25" ry="7.5" fill="none" stroke="#E53935" stroke-width="7"/>' +
    '<ellipse cx="32" cy="59" rx="25" ry="7.5" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-dasharray="11 14"/>')

const SEAGULL = art('0 0 48 24',
    '<g class="sd-bob"><g class="sd-flap" style="transform-origin:24px 12px">' +
    '<path d="M24 12 C19 4 10 2 2 6 C10 6 15 9 18 14 Z" fill="#ECEFF1" stroke="#90A4AE" stroke-width=".6"/>' +
    '<path d="M24 12 C29 4 38 2 46 6 C38 6 33 9 30 14 Z" fill="#ECEFF1" stroke="#90A4AE" stroke-width=".6"/></g>' +
    '<ellipse cx="24" cy="14" rx="8" ry="4.4" fill="#FFFFFF"/><circle cx="31" cy="12" r="3.4" fill="#FFFFFF"/>' +
    '<path d="M34 12 L39 13 L34 14 Z" fill="#FFB300"/><circle cx="32" cy="11.3" r=".8" fill="#263238"/>' +
    '<path d="M16 14 L12 16 L16 16 Z" fill="#B0BEC5"/></g>')

const SAILBOAT = art('0 0 60 48',
    '<g class="sd-rock" style="transform-origin:30px 40px">' +
    '<path d="M29 4 V36" stroke="#6D4C41" stroke-width="1.6"/>' +
    '<path d="M31 6 L50 34 H31 Z" fill="#FFFFFF" stroke="#CFD8DC" stroke-width=".6"/>' +
    '<path d="M31 22 L41 34 H31 Z" fill="#E53935"/>' +
    '<path d="M27 10 L13 34 H27 Z" fill="#FFFFFF" stroke="#CFD8DC" stroke-width=".6"/>' +
    '<path class="sd-flutter" d="M29 4 L37 6 L29 8 Z" fill="#FFC107"/>' +
    '<path d="M6 36 H56 L49 45 H13 Z" fill="#3B5BDB"/><rect x="10" y="36" width="42" height="2.4" fill="#FFFFFF"/>' +
    '<circle cx="22" cy="41" r="1.6" fill="#FFFFFF"/><circle cx="30" cy="41" r="1.6" fill="#FFFFFF"/><circle cx="38" cy="41" r="1.6" fill="#FFFFFF"/></g>')


// ---------------------------------------------------------------- halloween: cobwebs, leaves, ghost, pumpkin, bat, spider, witch

const COBWEB = art('0 0 80 80',
    '<g fill="none" stroke="#C5CAE9" stroke-width=".8">' +
    '<path d="M0 0 L80 8 M0 0 L72 40 M0 0 L44 72 M0 0 L8 80"/>' +
    [16, 32, 48, 64].map(r => {
        const k = r / 64
        return `<path d="M${(80 * k).toFixed(1)} ${(8 * k).toFixed(1)} Q${(64 * k).toFixed(1)} ${(16 * k).toFixed(1)} ${(72 * k).toFixed(1)} ${(40 * k).toFixed(1)} ` +
            `Q${(50 * k).toFixed(1)} ${(46 * k).toFixed(1)} ${(44 * k).toFixed(1)} ${(72 * k).toFixed(1)} ` +
            `Q${(18 * k).toFixed(1)} ${(60 * k).toFixed(1)} ${(8 * k).toFixed(1)} ${(80 * k).toFixed(1)}"/>`
    }).join('') + '</g>')

const leaf = color => art('0 0 10 10',
    `<path d="M5 0 C9.5 2.5 9.5 7 5 10 C0.5 7 0.5 2.5 5 0 Z" fill="${color}"/><path d="M5 1 V9.4 M5 4 L7 2.6 M5 6 L3 4.6" stroke="#7B3F00" stroke-width=".5" fill="none"/>`)

const GHOST = art('0 0 64 64',
    '<path d="M12 64 L12 32 C12 18 21 10 32 10 C43 10 52 18 52 32 L52 64 Z" fill="#F4F6FB"/>' +
    '<path d="M12 40 Q3 37 5 29 Q9 34 13 33 Z M52 40 Q61 37 59 29 Q55 34 51 33 Z" fill="#F4F6FB"/>' +
    eyes(25, 39, 30, '#263238', 3.4, 4.8) + '<ellipse cx="32" cy="42" rx="3.4" ry="4.4" fill="#263238"/>' + blush(20, 44, 38, 2.6))

const PUMPKIN = art('0 0 64 64',
    '<path d="M30 30 C30 23 33 20 37 18 L38.4 21 C35.6 23 34.6 26 34.6 30 Z" fill="#5D7B2E"/>' +
    '<path d="M35 22 Q44 14 48 22 Q42 20 37 24 Z" fill="#7CB342"/>' +
    '<ellipse cx="32" cy="50" rx="25" ry="19" fill="#F57C00"/><ellipse cx="32" cy="50" rx="12" ry="19" fill="#FB8C00"/>' +
    '<path d="M20 34 Q14 50 20 66 M44 34 Q50 50 44 66" fill="none" stroke="#E65100" stroke-width="1.4"/>' +
    '<g class="sd-glow"><path d="M19 47 L25 40 L28 48 Z M45 47 L39 40 L36 48 Z" fill="#FFE082"/>' +
    '<path d="M19 55 Q32 64 45 55 L41 57 L38.6 55 L35 58 L32 56 L29 58 L25.4 55 L23 57 Z" fill="#FFE082"/></g>')

const HANGING_BAT = art('0 0 48 48',
    '<path d="M21 0 L22 7 M27 0 L26 7" stroke="#3E2A4F" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M14 9 C14 4 34 4 34 9 C38 22 34 33 24 37 C14 33 10 22 14 9 Z" fill="#4A3560"/>' +
    '<path d="M18 11 Q20 24 24 35 M30 11 Q28 24 24 35" stroke="#33234A" stroke-width="1" fill="none"/>' +
    '<path d="M18 36 L15.5 46 L22 40 Z M30 36 L32.5 46 L26 40 Z" fill="#4A3560"/>' +
    '<circle cx="24" cy="36" r="7" fill="#5B4373"/>' + eyes(21, 27, 37, '#FFD54F', 1.6, 1.6) +
    '<path d="M22 32.4 L23 30.4 L24 32.4 Z M24 32.4 L25 30.4 L26 32.4 Z" fill="#FFFFFF"/>')

const spiderLegs = side => [0, 1, 2, 3].map(i => {
    const y = 66 + i * 4
    const x = 20 + side * 7
    return `<path d="M${x} ${y} Q${x + side * 8} ${y - 8 + i * 3} ${x + side * 12} ${y + 2 + i * 2}" />`
}).join('')
const SPIDER = art('0 0 40 90',
    '<path d="M20 0 V62" stroke="#CFD8DC" stroke-width=".8"/>' +
    '<g class="sd-legs" fill="none" stroke="#263238" stroke-width="1.8" stroke-linecap="round" style="transform-origin:20px 72px">' +
    spiderLegs(-1) + spiderLegs(1) + '</g>' +
    '<ellipse cx="20" cy="76" rx="9" ry="10" fill="#263238"/><circle cx="20" cy="64" r="6.4" fill="#37474F"/>' +
    '<circle cx="17.6" cy="63" r="2.2" fill="#FFFFFF"/><circle cx="22.4" cy="63" r="2.2" fill="#FFFFFF"/>' +
    '<circle cx="17.9" cy="63.4" r="1" fill="#263238"/><circle cx="22.1" cy="63.4" r="1" fill="#263238"/>' +
    '<path d="M17 67.5 Q20 69.5 23 67.5" fill="none" stroke="#FFFFFF" stroke-width=".8" stroke-linecap="round"/>' +
    '<path d="M16 79 L20 73 L24 79 L20 84 Z" fill="#FF7043"/>')

const FLYING_BAT = art('0 0 48 24',
    '<g class="sd-bob"><g class="sd-flap" style="transform-origin:24px 12px">' +
    '<path d="M24 12 C18 2 8 2 2 6 C6 8 6 12 4 14 C8 12 12 14 14 18 C16 14 20 14 24 12 Z" fill="#3E2A4F"/>' +
    '<path d="M24 12 C30 2 40 2 46 6 C42 8 42 12 44 14 C40 12 36 14 34 18 C32 14 28 14 24 12 Z" fill="#3E2A4F"/></g>' +
    '<ellipse cx="24" cy="13" rx="5" ry="6" fill="#4A3560"/><path d="M20 9 L20.6 4 L23 7.6 Z M28 9 L27.4 4 L25 7.6 Z" fill="#4A3560"/>' +
    '<circle cx="22.2" cy="11.6" r="1.1" fill="#FFD54F"/><circle cx="25.8" cy="11.6" r="1.1" fill="#FFD54F"/></g>')

const WITCH = art('0 -14 80 62',
    '<g class="sd-bob">' +
    '<path class="sd-flutter" d="M36 18 Q24 15 16 26 Q26 25 35 29 Z" fill="#6A1B9A"/>' +
    '<path d="M10 34 L74 30" stroke="#8D6E63" stroke-width="2.6" stroke-linecap="round"/>' +
    '<path d="M1 27 L14 31 L14 37.6 L1 42 Q5 34.5 1 27 Z" fill="#D4A04A"/><rect x="12.6" y="30" width="3" height="8" rx="1" fill="#8D6E63"/>' +
    '<path d="M33 32 L37 16 L47 16 L49 32 Z" fill="#7B1FA2"/>' +
    '<path d="M45 32 L53 38" stroke="#263238" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M43 20 L53 28" stroke="#7B1FA2" stroke-width="3.6" stroke-linecap="round"/>' +
    '<path d="M37 8 Q34 16 37.5 20" fill="none" stroke="#FF7043" stroke-width="3.2" stroke-linecap="round"/>' +
    '<circle cx="43" cy="12" r="6.2" fill="#B9E3A1"/>' +
    '<circle cx="45.6" cy="11.4" r="1" fill="#263238"/><path d="M48.6 12.4 L50.6 14 L48.4 14.6 Z" fill="#9CCC65"/>' +
    '<path d="M43.6 15.4 Q45.4 16.8 47.2 15.4" fill="none" stroke="#263238" stroke-width=".8" stroke-linecap="round"/>' +
    '<circle cx="41.4" cy="14.4" r="1.6" fill="#FF8A80" opacity=".6"/>' +
    '<path d="M35 7.6 L51 7.6 L46 -4 L53 -11 L42 -6 Z" fill="#2E1A47"/><rect x="37.6" y="4" width="11" height="2.6" fill="#FF9800"/>' +
    '<rect x="32" y="6.6" width="22" height="2.6" rx="1.3" fill="#2E1A47"/></g>')

const tinyPumpkin = art('0 0 12 12',
    '<path d="M5.6 1.6 L6.4 0 L7.2 .4 L6.6 2 Z" fill="#5D7B2E"/><ellipse cx="6" cy="7" rx="5.6" ry="4.6" fill="#F57C00"/>' +
    '<path d="M3.4 6.2 L4.6 5 L5 6.6 Z M8.6 6.2 L7.4 5 L7 6.6 Z M3.6 8.4 Q6 10.2 8.4 8.4 Z" fill="#FFE082"/>')
const tinyGhost = art('0 0 12 12',
    '<path d="M2 12 V6 C2 2.6 3.8 1 6 1 C8.2 1 10 2.6 10 6 V12 L8.6 10.8 L7.2 12 L6 10.8 L4.8 12 L3.4 10.8 Z" fill="#F4F6FB"/>' +
    '<circle cx="4.6" cy="5.6" r=".8" fill="#263238"/><circle cx="7.4" cy="5.6" r=".8" fill="#263238"/>')

// ---------------------------------------------------------------- themes

export const SEASON_THEMES = Object.freeze({
    ski: {
        particles: { count: 34, kind: 'snow' },
        scenery: [{ art: MOUNTAINS, className: 'sd-scenery--mountains' }],
        peekers: [
            { art: MARMOT, width: 40, height: 40, from: 'bottom' },
            { art: SNOWMAN, width: 40, height: 40, from: 'bottom' }
        ],
        crossers: [{ art: SKIER, width: 80, height: 48, path: [2, 12, 22], speed: 230 }],
        garland: {
            wire: '#E3F2FD', sag: 2, spacing: 18, top: 1, motion: 'shimmer',
            items: [icicle(14), icicle(9), SNOWFLAKE, icicle(18), icicle(11), icicle(7), SNOWFLAKE, icicle(15), icicle(10)]
        }
    },
    easter: {
        particles: { count: 18, arts: [petal('#F8BBD0'), petal('#FFFFFF'), petal('#FCE4EC'), petal('#FFF59D')], size: [7, 11] },
        scenery: [{ tile: GRASS, tileWidth: 48, tileHeight: 12, className: 'sd-scenery--grass' }],
        peekers: [
            { art: BUNNY, width: 40, height: 40, from: 'bottom' },
            { art: CHICK, width: 38, height: 38, from: 'bottom' }
        ],
        crossers: [{ art: BELL, width: 60, height: 48, path: [10, 0, 8], speed: 140 }]
    },
    summer: {
        particles: { count: 0 },
        scenery: [
            // the desert island takes the largest free zone of the bar, with the sun behind it; when no zone is wide
            // enough (small screens), the sun alone takes its usual place
            { art: ISLAND, className: 'sd-scenery--island', place: 'free', width: 140, minWidth: 90 },
            { art: SUN, className: 'sd-scenery--sun', fallback: true },
            { tile: WAVE, tileWidth: 40, tileHeight: 10, className: 'sd-scenery--waves' }
        ],
        peekers: [
            { art: CRAB, width: 40, height: 40, from: 'bottom' },
            { art: DUCK, width: 40, height: 40, from: 'bottom' }
        ],
        crossers: [
            { art: SEAGULL, width: 48, height: 24, path: [14, 4, 10], speed: 150 },
            { art: SAILBOAT, width: 50, height: 40, path: [26, 26, 26], speed: 70 }
        ]
    },
    halloween: {
        particles: { count: 14, arts: [leaf('#E67E22'), leaf('#C0392B'), leaf('#D4A017'), leaf('#A0522D')], size: [8, 12] },
        scenery: [
            { art: COBWEB, className: 'sd-scenery--cobweb-left' },
            { art: COBWEB, className: 'sd-scenery--cobweb-right' }
        ],
        peekers: [
            { art: GHOST, width: 40, height: 40, from: 'bottom' },
            { art: PUMPKIN, width: 42, height: 42, from: 'bottom' },
            { art: HANGING_BAT, width: 34, height: 34, from: 'top' },
            { art: SPIDER, width: 26, height: 58, from: 'top' }
        ],
        crossers: [
            { art: FLYING_BAT, width: 44, height: 22, path: [16, 2, 12], speed: 190 },
            { art: WITCH, width: 84, height: 65, path: [-2, -8, 0], speed: 160 }
        ],
        garland: {
            wire: '#4A3560', sag: 6, spacing: 28, top: 5, motion: 'twinkle', glow: '#FF9800',
            items: [tinyPumpkin, tinyPumpkin, tinyGhost]
        }
    }
})

/** True if the decoration of this season has a garland below the bar. */
export const hasGarland = season => !!SEASON_THEMES[season]?.garland
