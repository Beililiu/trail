/* Sticker badges for Starlight Trail: original drawings, bold outline, flat colour, one small highlight.
   Each drawing lives in a 100 x 100 box and is placed on a round coloured disc by BADGES.draw(). */
(function (root) {
  const N = '#16224a';                       // outline navy
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 2.6}" fill="${N}" stroke="none"/><circle cx="${x + .9}" cy="${y - .9}" r="${(r || 2.6) * .35}" fill="#fff" stroke="none"/>`;
  const smile = (x, y, w) => `<path d="M${x - w} ${y} q${w} ${w * 1.1} ${w * 2} 0" fill="none" stroke-width="2"/>`;
  const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="#ffb37a" opacity=".75" stroke="none"/>`;
  const spark = (x, y, s, c) => `<path d="M${x} ${y - s} L${x + s * .28} ${y - s * .28} L${x + s} ${y} L${x + s * .28} ${y + s * .28} L${x} ${y + s} L${x - s * .28} ${y + s * .28} L${x - s} ${y} L${x - s * .28} ${y - s * .28}Z" fill="${c || '#fff'}" stroke="none"/>`;
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n, i)).join('');
  const LIST = [
    { id: 'b-snake', name: 'Jade snake', bg: ['#2b4fa8', '#17306f'], note: 'Calm, clever and quick.',
      svg: `<ellipse cx="50" cy="72" rx="27" ry="12" fill="#35b98f"/><ellipse cx="50" cy="61" rx="20" ry="10" fill="#47d3a6"/>
<path d="M38 60 C34 40 48 36 58 34" fill="none" stroke="${N}" stroke-width="18"/><path d="M38 60 C34 40 48 36 58 34" fill="none" stroke="#47d3a6" stroke-width="12.5"/>
<ellipse cx="62" cy="32" rx="14" ry="11" fill="#47d3a6"/><path d="M75 35 l8 1 m-8 -1 l7 5" fill="none" stroke="#f0563c" stroke-width="2.2"/>
<path d="M30 72 q6 4 12 0 m6 1 q6 4 12 0 m6 -1 q5 3 9 0" fill="none" stroke="#ffe9a8" stroke-width="2.4"/>${eye(57, 30)}${eye(67, 30)}${smile(59, 35, 3)}${blush(52, 35)}${spark(24, 30, 6, '#ffd45e')}` },
    { id: 'b-viola', name: 'Viola', bg: ['#1f6f8f', '#124a66'], note: 'A deeper, warmer voice than the violin.',
      svg: `<g transform="rotate(24 50 52)"><rect x="46.5" y="8" width="7" height="34" rx="2" fill="#3a2418"/><circle cx="50" cy="9" r="5.5" fill="#6b3f22"/>
<path d="M50 34 c-13 0 -16 9 -13 16 c2 4 2 6 -1 10 c-6 9 -1 24 14 24 c15 0 20 -15 14 -24 c-3 -4 -3 -6 -1 -10 c3 -7 0 -16 -13 -16Z" fill="#d98a3a"/>
<path d="M50 38 c-9 0 -11 6 -9 11" fill="none" stroke="#f6c07a" stroke-width="2.4"/>
<path d="M42 56 q-3 5 0 10 M58 56 q3 5 0 10" fill="none" stroke-width="2"/><rect x="45" y="68" width="10" height="3" rx="1" fill="#3a2418"/><path d="M46 76 h8 l-1 6 h-6Z" fill="#3a2418"/>
<path d="M48 12 V70 M52 12 V70" fill="none" stroke="#fff5dc" stroke-width="1" /></g>
<path d="M14 80 L80 16" fill="none" stroke="${N}" stroke-width="4.5"/><path d="M14 80 L80 16" fill="none" stroke="#fff5dc" stroke-width="1.8"/>${spark(80, 72, 6, '#ffd45e')}${spark(20, 26, 4)}` },
    { id: 'b-sunflower', name: 'Sunflower', bg: ['#2f62c4', '#1b3f8e'], note: 'Always turns toward the light.',
      svg: `<path d="M50 60 C50 74 48 84 46 92" fill="none" stroke="${N}" stroke-width="8"/><path d="M50 60 C50 74 48 84 46 92" fill="none" stroke="#3aa76d" stroke-width="4"/>
<path d="M48 80 c-12 -8 -20 -2 -22 4 c8 4 16 3 22 -4Z" fill="#47c482"/>
${ring(12, (a) => `<ellipse cx="50" cy="21" rx="7" ry="13" fill="#ffc93c" transform="rotate(${a} 50 44)"/>`)}
<circle cx="50" cy="44" r="15" fill="#8a5326"/>${eye(45, 42)}${eye(55, 42)}${smile(47, 47, 3)}${blush(41, 47)}${blush(59, 47)}` },
    { id: 'b-lotus', name: 'Lotus', bg: ['#1c7a86', '#0f4f5e'], note: 'Opens clean above the water every morning.',
      svg: `<ellipse cx="50" cy="76" rx="34" ry="9" fill="#2f9d74"/><path d="M50 76 l10 -6" fill="none" stroke-width="2"/>
<path d="M50 70 C28 70 20 56 18 46 C32 46 44 54 50 70Z" fill="#d8ecff"/><path d="M50 70 C72 70 80 56 82 46 C68 46 56 54 50 70Z" fill="#d8ecff"/>
<path d="M50 70 C36 62 32 44 36 30 C46 36 52 52 50 70Z" fill="#f4faff"/><path d="M50 70 C64 62 68 44 64 30 C54 36 48 52 50 70Z" fill="#f4faff"/>
<path d="M50 72 C40 58 42 36 50 24 C58 36 60 58 50 72Z" fill="#ffffff"/><circle cx="50" cy="60" r="4" fill="#ffc93c"/>${spark(78, 26, 6, '#ffd45e')}${spark(22, 28, 4)}` },
    { id: 'b-lolly', name: 'Swirl lollipop', bg: ['#3b56c8', '#233a94'], note: 'Round and round, sweet all the way.',
      svg: `<path d="M50 60 L58 94" fill="none" stroke="${N}" stroke-width="7"/><path d="M50 60 L58 94" fill="none" stroke="#fff5dc" stroke-width="3.4"/>
<circle cx="50" cy="42" r="25" fill="#ffffff"/><path d="M50 42 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 1 1 12 12 a18 18 0 1 1 -18 -18 a23 23 0 0 1 12 -6" fill="none" stroke="#1fb7d4" stroke-width="5.5"/>
<circle cx="50" cy="42" r="25" fill="none"/><path d="M44 66 l-9 -4 l2 9Z M56 66 l9 -4 l-2 9Z" fill="#ffc93c"/><circle cx="50" cy="67" r="3.4" fill="#ffc93c"/>${spark(82, 24, 5, '#ffd45e')}` },
    { id: 'b-candy', name: 'Honey candy', bg: ['#1f6f8f', '#143f6e'], note: 'Small treat, big smile.',
      svg: `<g transform="rotate(-18 50 50)"><path d="M30 50 L10 36 L14 50 L10 64Z" fill="#ffe9a8"/><path d="M70 50 L90 36 L86 50 L90 64Z" fill="#ffe9a8"/>
<ellipse cx="50" cy="50" rx="23" ry="17" fill="#ffb02e"/><path d="M38 36 q-6 14 0 28 M50 33 q-6 17 0 34 M62 36 q-6 14 0 28" fill="none" stroke="#fff5dc" stroke-width="3.2"/>
<ellipse cx="50" cy="50" rx="23" ry="17" fill="none"/>${eye(44, 49)}${eye(56, 49)}${smile(47, 54, 3)}</g>${spark(78, 22, 6)}${spark(22, 78, 4, '#ffd45e')}` },
    { id: 'b-piano', name: 'Piano keys', bg: ['#27408f', '#141f52'], note: 'Eighty-eight keys, endless songs.',
      svg: `<g transform="rotate(-8 50 50)"><rect x="16" y="30" width="68" height="44" rx="6" fill="#ffffff"/><path d="M29.6 30 V74 M43.2 30 V74 M56.8 30 V74 M70.4 30 V74" fill="none" stroke-width="2"/>
<rect x="24.5" y="30" width="10" height="26" rx="2" fill="${N}"/><rect x="38" y="30" width="10" height="26" rx="2" fill="${N}"/><rect x="65.5" y="30" width="10" height="26" rx="2" fill="${N}"/></g>
<g transform="translate(66 6)"><ellipse cx="6" cy="20" rx="6" ry="4.6" fill="#ffc93c"/><path d="M12 20 V2 l10 4" fill="none" stroke-width="3"/></g>${spark(20, 20, 5, '#ffd45e')}` },
    { id: 'b-shoe', name: 'Fast shoe', bg: ['#2f62c4', '#1a3a88'], note: 'For the runner who keeps going.',
      svg: `<g transform="rotate(-10 50 55)"><path d="M14 62 c0 -14 4 -24 12 -26 c4 8 12 12 20 12 c10 6 26 6 36 12 c6 3 6 10 2 12 H18 c-3 0 -4 -4 -4 -10Z" fill="#22b8cf"/>
<path d="M14 66 H86 v4 c0 4 -3 6 -6 6 H20 c-4 0 -6 -3 -6 -6Z" fill="#ffffff"/><path d="M40 47 l6 8 M48 50 l6 8 M56 53 l6 7" fill="none" stroke="#fff" stroke-width="2.6"/>
<path d="M22 44 c6 6 10 12 10 20" fill="none" stroke="#ffc93c" stroke-width="4"/></g>
<path d="M6 40 h14 M4 52 h10 M8 64 h8" fill="none" stroke="#fff" stroke-width="2.6" opacity=".9"/>${spark(80, 28, 6, '#ffd45e')}` },
    { id: 'b-palette', name: 'Paint palette', bg: ['#3b56c8', '#1f2f7a'], note: 'Every colour starts as a small dab.',
      svg: `<path d="M50 20 c22 0 36 13 36 28 c0 14 -12 16 -20 14 c-8 -2 -12 4 -8 10 c4 6 -2 10 -10 10 c-20 0 -34 -14 -34 -32 c0 -18 16 -30 36 -30Z" fill="#f1d7ad"/>
<circle cx="34" cy="40" r="6" fill="#2f7fe0"/><circle cx="52" cy="32" r="6" fill="#ffc93c"/><circle cx="70" cy="42" r="6" fill="#3fc28a"/><circle cx="30" cy="58" r="6" fill="#f0703c"/><circle cx="44" cy="70" r="5" fill="#ffffff"/>
<path d="M60 92 L88 60" fill="none" stroke="${N}" stroke-width="7"/><path d="M60 92 L88 60" fill="none" stroke="#c98a4a" stroke-width="3.4"/><path d="M84 66 l8 -10 l-10 2Z" fill="#2f7fe0"/>${spark(18, 22, 5)}` },
    { id: 'b-cupcake', name: 'Star cupcake', bg: ['#1c7a86', '#12495c'], note: 'Baked with care, gone in three bites.',
      svg: `<path d="M26 56 H74 L68 88 H32Z" fill="#3f7fe0"/><path d="M36 58 l3 28 M46 58 l1.5 28 M55 58 l-1.5 28 M64 58 l-3 28" fill="none" stroke="#bcd7ff" stroke-width="2.4"/>
<path d="M22 56 c-4 -10 6 -16 12 -14 c-2 -10 10 -14 16 -8 c6 -6 18 -2 16 8 c6 -2 16 4 12 14Z" fill="#fff5dc"/><path d="M34 42 c6 4 12 4 16 -8 M50 34 c2 10 10 10 16 8" fill="none" stroke-width="2"/>
<path d="M50 10 l3.6 7.6 l8.4 1 l-6.2 5.6 l1.8 8.2 L50 28 l-7.6 4.4 l1.8 -8.2 l-6.2 -5.6 l8.4 -1Z" fill="#ffc93c"/>${eye(43, 70)}${eye(57, 70)}${smile(47, 75, 3)}${blush(38, 75)}${blush(62, 75)}` },
    { id: 'b-boba', name: 'Boba tea', bg: ['#27408f', '#17275f'], note: 'Shake first. Chew the pearls.',
      svg: `<path d="M62 8 L52 40" fill="none" stroke="${N}" stroke-width="9"/><path d="M62 8 L52 40" fill="none" stroke="#22b8cf" stroke-width="5"/>
<path d="M28 34 H72 L66 90 H34Z" fill="#f1c58c"/><path d="M29.5 48 H70.5 L66 90 H34Z" fill="#d9a05e"/><rect x="24" y="28" width="52" height="9" rx="4.5" fill="#ffffff"/>
<circle cx="40" cy="80" r="4" fill="${N}" stroke="none"/><circle cx="50" cy="83" r="4" fill="${N}" stroke="none"/><circle cx="60" cy="80" r="4" fill="${N}" stroke="none"/><circle cx="45" cy="73" r="3.6" fill="${N}" stroke="none"/><circle cx="56" cy="73" r="3.6" fill="${N}" stroke="none"/>
${eye(43, 56)}${eye(57, 56)}${smile(47, 61, 3)}${blush(38, 61)}${blush(62, 61)}${spark(82, 46, 5, '#ffd45e')}` },
    { id: 'b-lion', name: 'Dancing lion', bg: ['#1f3f9a', '#101f5a'], note: 'Drums start, and the lion wakes up.',
      svg: `<path d="M24 30 l-8 -14 l16 6Z M76 30 l8 -14 l-16 6Z" fill="#ffc93c"/><circle cx="50" cy="50" r="31" fill="#e8492e"/>
<path d="M50 10 l6 12 h-12Z" fill="#ffc93c"/><circle cx="50" cy="27" r="5" fill="#bfe9ff"/>
${ring(7, (a, i) => `<circle cx="${22 + i * 9.3}" cy="${36 - Math.sin(i / 6 * Math.PI) * 4}" r="6" fill="#ffffff"/>`)}
<circle cx="38" cy="48" r="8.5" fill="#ffffff"/><circle cx="62" cy="48" r="8.5" fill="#ffffff"/><circle cx="39" cy="49" r="4" fill="${N}" stroke="none"/><circle cx="61" cy="49" r="4" fill="${N}" stroke="none"/><circle cx="40.4" cy="47.6" r="1.4" fill="#fff" stroke="none"/><circle cx="62.4" cy="47.6" r="1.4" fill="#fff" stroke="none"/>
<circle cx="50" cy="58" r="5" fill="#3fc28a"/><path d="M32 66 q18 14 36 0 q-2 14 -18 14 q-16 0 -18 -14Z" fill="#7a1f1a"/>
${ring(6, (a, i) => `<circle cx="${30 + i * 8}" cy="${80 + Math.sin(i / 5 * Math.PI) * 5}" r="5.4" fill="#ffffff"/>`)}` },
    { id: 'b-fan', name: 'Wushu fan', bg: ['#1c7a86', '#0e3f57'], note: 'Snap it open on the beat.',
      svg: `<path d="M50 84 L10 48 A54 54 0 0 1 90 48Z" fill="#e8492e"/><path d="M50 84 L17 55 A44 44 0 0 1 83 55Z" fill="#ffc93c"/>
<path d="M50 84 L24 34 M50 84 L38 28 M50 84 L50 26 M50 84 L62 28 M50 84 L76 34" fill="none" stroke-width="2"/>
<path d="M22 50 q6 -6 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#2f62c4" stroke-width="3"/><circle cx="50" cy="84" r="4.6" fill="#16224a"/>
<path d="M50 88 q-6 6 0 10" fill="none" stroke="#ffc93c" stroke-width="2.4"/>${spark(84, 22, 5)}${spark(16, 24, 4, '#ffd45e')}` },
    { id: 'b-yarn', name: 'Yarn ball', bg: ['#3b56c8', '#22357f'], note: 'One thread, a hundred things to make.',
      svg: `<circle cx="48" cy="50" r="28" fill="#22b8cf"/><path d="M24 42 q24 -18 46 -6 M21 54 q28 -20 54 -4 M26 68 q24 -18 46 -6 M36 24 q-10 26 6 52 M52 22 q-8 28 10 54" fill="none" stroke="#bff0f8" stroke-width="2.4"/>
<path d="M70 68 c10 6 4 16 -6 14 c-8 -2 -6 8 2 10" fill="none" stroke="${N}" stroke-width="6"/><path d="M70 68 c10 6 4 16 -6 14 c-8 -2 -6 8 2 10" fill="none" stroke="#22b8cf" stroke-width="2.8"/>
<path d="M66 12 L86 40" fill="none" stroke="${N}" stroke-width="6"/><path d="M66 12 L86 40" fill="none" stroke="#ffc93c" stroke-width="2.8"/>${eye(42, 50)}${eye(54, 50)}${smile(45, 55, 3)}${blush(37, 55)}${blush(59, 55)}` },
    { id: 'b-note', name: 'Twin notes', bg: ['#27408f', '#141f52'], note: 'Two notes that always travel together.',
      svg: `<path d="M36 70 V26 L74 18 V62" fill="none" stroke-width="5"/><path d="M36 26 L74 18 V28 L36 36Z" fill="${N}"/>
<ellipse cx="27" cy="72" rx="11" ry="8.5" fill="#ffc93c" transform="rotate(-18 27 72)"/><ellipse cx="65" cy="64" rx="11" ry="8.5" fill="#22b8cf" transform="rotate(-18 65 64)"/>
${eye(23, 71, 2.2)}${eye(30, 69, 2.2)}${eye(61, 63, 2.2)}${eye(68, 61, 2.2)}${spark(84, 42, 6)}${spark(18, 30, 5, '#ffd45e')}` },
    { id: 'b-panda', name: 'Panda', bg: ['#2f9d74', '#1b6a55'], note: 'Eats bamboo for half the day. Naps the rest.',
      svg: `<circle cx="27" cy="28" r="11" fill="${N}"/><circle cx="73" cy="28" r="11" fill="${N}"/><ellipse cx="50" cy="54" rx="31" ry="28" fill="#ffffff"/>
<ellipse cx="37" cy="52" rx="8" ry="10" fill="${N}" transform="rotate(18 37 52)"/><ellipse cx="63" cy="52" rx="8" ry="10" fill="${N}" transform="rotate(-18 63 52)"/>
<circle cx="38" cy="52" r="3" fill="#fff" stroke="none"/><circle cx="62" cy="52" r="3" fill="#fff" stroke="none"/><circle cx="38.6" cy="52.4" r="1.5" fill="${N}" stroke="none"/><circle cx="61.4" cy="52.4" r="1.5" fill="${N}" stroke="none"/>
<ellipse cx="50" cy="63" rx="4" ry="2.8" fill="${N}"/>${smile(46.5, 67, 3.5)}${blush(30, 66)}${blush(70, 66)}` },
    { id: 'b-bunny', name: 'Moon rabbit', bg: ['#27408f', '#17275f'], note: 'In the old story, it lives on the moon.',
      svg: `<path d="M38 44 C30 26 30 10 38 8 C46 10 46 28 44 44Z" fill="#ffffff"/><path d="M62 44 C70 26 70 10 62 8 C54 10 54 28 56 44Z" fill="#ffffff"/>
<path d="M39 38 C35 26 36 16 38.5 14 C41 18 41 28 41 38Z" fill="#ffd0a8" stroke="none"/><path d="M61 38 C65 26 64 16 61.5 14 C59 18 59 28 59 38Z" fill="#ffd0a8" stroke="none"/>
<ellipse cx="50" cy="62" rx="27" ry="24" fill="#ffffff"/>${eye(40, 60, 3)}${eye(60, 60, 3)}<path d="M48 67 h4 l-2 2.6Z" fill="#f0703c"/><path d="M50 70 q-4 4 -7 1 M50 70 q4 4 7 1" fill="none" stroke-width="2"/>${blush(33, 68)}${blush(67, 68)}${spark(84, 26, 5, '#ffd45e')}` },
    { id: 'b-owl', name: 'Night owl', bg: ['#1f2f7a', '#0f1848'], note: 'Sees in the dark and misses nothing.',
      svg: `<path d="M24 36 L22 16 L38 28Z M76 36 L78 16 L62 28Z" fill="#5f7fd0"/><ellipse cx="50" cy="56" rx="29" ry="32" fill="#6f8fe0"/><ellipse cx="50" cy="68" rx="17" ry="18" fill="#fff5dc"/>
<path d="M42 64 q4 4 8 0 q4 4 8 0 M44 74 q3 3 6 0 q3 3 6 0" fill="none" stroke="#d9a05e" stroke-width="2"/>
<circle cx="38" cy="44" r="11" fill="#ffffff"/><circle cx="62" cy="44" r="11" fill="#ffffff"/><circle cx="39" cy="45" r="5.6" fill="#ffc93c"/><circle cx="61" cy="45" r="5.6" fill="#ffc93c"/><circle cx="39" cy="45" r="2.6" fill="${N}" stroke="none"/><circle cx="61" cy="45" r="2.6" fill="${N}" stroke="none"/>
<path d="M46 52 h8 l-4 6Z" fill="#f0903c"/>${spark(84, 22, 5, '#ffd45e')}${spark(14, 70, 4)}` },
    { id: 'b-frog', name: 'Pond frog', bg: ['#2f62c4', '#1b3f8e'], note: 'Small jumper, loud singer.',
      svg: `<circle cx="32" cy="34" r="12" fill="#5fcf7a"/><circle cx="68" cy="34" r="12" fill="#5fcf7a"/><ellipse cx="50" cy="58" rx="34" ry="25" fill="#5fcf7a"/>
<circle cx="32" cy="33" r="7" fill="#ffffff"/><circle cx="68" cy="33" r="7" fill="#ffffff"/><circle cx="33" cy="34" r="3.4" fill="${N}" stroke="none"/><circle cx="67" cy="34" r="3.4" fill="${N}" stroke="none"/>
<path d="M30 60 q20 16 40 0" fill="none" stroke-width="2.6"/>${blush(26, 64)}${blush(74, 64)}<ellipse cx="50" cy="74" rx="14" ry="6" fill="#d8f5c8" stroke="none"/>${spark(84, 70, 5)}` },
    { id: 'b-mushroom', name: 'Forest mushroom', bg: ['#1c7a86', '#12495c'], note: 'Pops up overnight after rain.',
      svg: `<path d="M38 56 h24 c2 12 4 22 2 30 c-8 4 -20 4 -28 0 c-2 -8 0 -18 2 -30Z" fill="#fff5dc"/>
<path d="M12 56 C12 30 30 16 50 16 C70 16 88 30 88 56 C76 62 24 62 12 56Z" fill="#f0703c"/><circle cx="32" cy="38" r="6" fill="#ffffff"/><circle cx="54" cy="28" r="5" fill="#ffffff"/><circle cx="70" cy="44" r="6.5" fill="#ffffff"/><circle cx="46" cy="48" r="4" fill="#ffffff"/>
${eye(44, 70)}${eye(56, 70)}${smile(47, 75, 3)}${blush(39, 75)}${blush(61, 75)}` }
    ,{ id: 'b-egg', name: 'Cool egg', bg: ['#2f62c4', '#1b3f8e'], note: 'Sunny side up. Too cool to scramble.',
      svg: `<path d="M50 14 c16 -4 30 8 32 22 c2 12 10 18 6 32 c-4 14 -22 20 -38 18 c-16 -2 -36 0 -40 -18 c-4 -16 8 -20 10 -32 c2 -12 14 -18 30 -22Z" fill="#ffffff"/><circle cx="50" cy="52" r="20" fill="#ffc93c"/><path d="M38 44 q4 -6 10 -6" fill="none" stroke="#fff5dc" stroke-width="3"/><path d="M37 44 h11 v4 a5.5 5.5 0 0 1 -11 0Z M52 44 h11 v4 a5.5 5.5 0 0 1 -11 0Z" fill="${N}"/><path d="M48 45 h4" fill="none" stroke-width="2.4"/><path d="M44 62 q8 5 14 -1" fill="none" stroke-width="2.4"/>${spark(84, 20, 5, '#ffd45e')}` },
    { id: 'b-pickle', name: 'Big dill', bg: ['#27408f', '#17275f'], note: 'Kind of a big dill around here.',
      svg: `<g transform="rotate(14 50 50)"><rect x="33" y="10" width="34" height="80" rx="17" fill="#6fbf4a"/><path d="M41 22 q-3 26 0 54" fill="none" stroke="#a5e07a" stroke-width="3.4"/><circle cx="58" cy="26" r="1.8" fill="#3f8a2e" stroke="none"/><circle cx="60" cy="68" r="1.8" fill="#3f8a2e" stroke="none"/><circle cx="42" cy="80" r="1.8" fill="#3f8a2e" stroke="none"/><circle cx="56" cy="80" r="1.6" fill="#3f8a2e" stroke="none"/><path d="M37 38 h11 v4 a5.5 5.5 0 0 1 -11 0Z M52 38 h11 v4 a5.5 5.5 0 0 1 -11 0Z" fill="${N}"/><path d="M48 39 h4" fill="none" stroke-width="2.4"/><path d="M43 56 q7 8 15 -1" fill="none" stroke-width="2.4"/></g>${spark(18, 24, 5)}${spark(84, 76, 5, '#ffd45e')}` },
    { id: 'b-toast', name: 'Grumpy toast', bg: ['#1c7a86', '#12495c'], note: 'Not a morning person. Add butter and try again.',
      svg: `<path d="M22 40 c-12 -4 -8 -24 8 -24 h40 c16 0 20 20 8 24 v40 c0 4 -3 6 -6 6 H28 c-3 0 -6 -2 -6 -6Z" fill="#c98a4a"/><path d="M28 42 c-8 -4 -6 -20 4 -20 h36 c10 0 12 16 4 20 v36 H28Z" fill="#f6d9a0"/><rect x="40" y="26" width="20" height="12" rx="3" fill="#ffe16a" transform="rotate(-8 50 32)"/><path d="M36 50 l9 4 M64 50 l-9 4" fill="none" stroke-width="2.6"/>${eye(41, 58)}${eye(59, 58)}<path d="M43 71 q7 -6 14 0" fill="none" stroke-width="2.4"/>${blush(34, 66)}${blush(66, 66)}` },
    { id: 'b-sock', name: 'Stinky sock', bg: ['#3b56c8', '#22357f'], note: 'Lost its twin in the laundry. Smells like victory.',
      svg: `<path d="M38 12 h26 v40 c0 6 2 8 8 12 c10 6 12 22 -4 24 H42 c-12 0 -18 -10 -12 -20 c4 -6 8 -8 8 -16Z" fill="#ffffff"/><path d="M38 12 h26 v12 H38Z" fill="#22b8cf"/><path d="M38 32 h26 M38 40 h26" fill="none" stroke="#ffc93c" stroke-width="4"/><path d="M68 86 c10 -2 12 -12 6 -18" fill="none" stroke="#22b8cf" stroke-width="5"/><path d="M38 12 h26 v40 c0 6 2 8 8 12 c10 6 12 22 -4 24 H42 c-12 0 -18 -10 -12 -20 c4 -6 8 -8 8 -16Z" fill="none"/>${eye(44, 68)}${eye(56, 68)}<ellipse cx="50" cy="76" rx="3.4" ry="2.6" fill="${N}" stroke="none"/><path d="M78 40 q-6 -6 0 -12 q6 -6 0 -12 M90 46 q-5 -5 0 -10 q5 -5 0 -10" fill="none" stroke="#b8e986" stroke-width="2.6"/>` },
    { id: 'b-loaf', name: 'Cat loaf', bg: ['#27408f', '#141f52'], note: 'No paws, no tail. Fully baked.',
      svg: `<path d="M24 40 L22 20 L38 32Z M76 40 L78 20 L62 32Z" fill="#ffffff"/><path d="M14 78 c-4 -22 8 -46 36 -46 c28 0 40 24 36 46 c-1 6 -6 8 -12 8 H26 c-6 0 -11 -2 -12 -8Z" fill="#ffffff"/><path d="M36 56 q4 -4 8 0 M56 56 q4 -4 8 0" fill="none" stroke-width="2.6"/><path d="M48 62 h4 l-2 2.6Z" fill="#f0703c"/><path d="M50 65 q-3 3 -6 1 M50 65 q3 3 6 1" fill="none" stroke-width="2"/><path d="M22 60 l-10 -2 M22 66 l-10 2 M78 60 l10 -2 M78 66 l10 2" fill="none" stroke-width="1.8"/>${blush(34, 64)}${blush(66, 64)}<path d="M72 18 q4 -6 0 -10 M82 22 q4 -6 0 -10" fill="none" stroke="#fff5dc" stroke-width="2.4" opacity=".8"/>${spark(16, 26, 5, '#ffd45e')}` },
    { id: 'b-noodle', name: 'Noodle slurp', bg: ['#1f6f8f', '#143f6e'], note: 'Slurp loudly. It means the noodles are good.',
      svg: `<path d="M30 44 q4 -14 0 -22 q-4 -8 2 -14 M44 44 q4 -12 0 -20 q-4 -8 2 -12" fill="none" stroke="${N}" stroke-width="8"/><path d="M30 44 q4 -14 0 -22 q-4 -8 2 -14 M44 44 q4 -12 0 -20 q-4 -8 2 -12" fill="none" stroke="#ffe9a8" stroke-width="4"/><path d="M58 8 L70 46 M70 6 L78 46" fill="none" stroke="${N}" stroke-width="6"/><path d="M58 8 L70 46 M70 6 L78 46" fill="none" stroke="#c98a4a" stroke-width="2.6"/>
<path d="M10 46 H90 c0 24 -14 40 -40 40 c-26 0 -40 -16 -40 -40Z" fill="#e8492e"/><path d="M12 54 H88" fill="none" stroke="#ffc93c" stroke-width="3"/><ellipse cx="50" cy="46" rx="40" ry="6" fill="#ffe9a8"/>${eye(40, 66, 3)}${eye(60, 66, 3)}<ellipse cx="50" cy="74" rx="4" ry="3.4" fill="${N}" stroke="none"/>${blush(32, 72)}${blush(68, 72)}` },
    { id: 'b-potato', name: 'Couch potato', bg: ['#2f9d74', '#1b6a55'], note: 'Resting is a skill too.',
      svg: `<path d="M8 60 c0 -10 10 -12 12 -4 v-14 c0 -8 6 -12 14 -12 h32 c8 0 14 4 14 12 v14 c2 -8 12 -6 12 4 v20 c0 4 -3 6 -6 6 H14 c-3 0 -6 -2 -6 -6Z" fill="#3f7fe0"/><path d="M20 66 H80" fill="none" stroke-width="2"/>
<path d="M50 34 c14 0 22 10 22 22 c0 12 -8 18 -22 18 c-14 0 -22 -6 -22 -18 c0 -12 8 -22 22 -22Z" fill="#d9a05e"/><circle cx="36" cy="46" r="1.6" fill="#8a5326" stroke="none"/><circle cx="64" cy="62" r="1.6" fill="#8a5326" stroke="none"/><circle cx="58" cy="40" r="1.4" fill="#8a5326" stroke="none"/><path d="M39 54 q3 3 6 0 M55 54 q3 3 6 0" fill="none" stroke-width="2.4"/>${smile(47, 61, 3)}${blush(37, 61)}${blush(63, 61)}<path d="M74 22 h8 l-8 8 h8 M86 10 h6 l-6 6 h6" fill="none" stroke="#fff" stroke-width="2.2"/>` },
    { id: 'b-ghost', name: 'Shy ghost', bg: ['#1f2f7a', '#0f1848'], note: 'Says boo very quietly, then apologises.',
      svg: `<path d="M22 86 V46 c0 -18 12 -32 28 -32 c16 0 28 14 28 32 v40 l-9.5 -8 l-9.3 8 l-9.2 -8 l-9.2 8 l-9.3 -8Z" fill="#ffffff"/>${eye(41, 46, 3.4)}${eye(59, 46, 3.4)}<ellipse cx="50" cy="58" rx="3.6" ry="4.6" fill="${N}" stroke="none"/>${blush(33, 55)}${blush(67, 55)}<path d="M22 60 q-10 2 -10 -8 M78 60 q10 2 10 -8" fill="none" stroke-width="3"/>${spark(84, 22, 5, '#ffd45e')}${spark(14, 26, 4)}` }
  ];
  let uid = 0;
  function draw(b) {
    const g = 'bg' + (uid++);
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${b.name}"><defs><radialGradient id="${g}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${b.bg[0]}"/><stop offset="1" stop-color="${b.bg[1]}"/></radialGradient></defs>
<circle cx="50" cy="50" r="50" fill="url(#${g})"/><ellipse cx="34" cy="20" rx="26" ry="11" fill="#fff" opacity=".1" transform="rotate(-24 34 20)"/>
<g transform="translate(50 50) scale(.8) translate(-50 -50)" stroke="${N}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${b.svg}</g></svg>`;
  }
  root.BADGES = { LIST, draw };
  if (root.ART && root.ART.CARDS && !root.ART.CARDS.some((c) => c.svg)) {   // join the sketchbook; new ones go after the 30 animals so saved places never move
    const old = root.ART.head;
    LIST.forEach((x) => root.ART.CARDS.push({ id: x.id, k: 'new', name: x.name, fact: x.note, tip: '', bg: x.bg, svg: x.svg }));
    root.ART.head = (c) => c.svg ? draw(c) : old(c);
  }
})(typeof window !== 'undefined' ? window : globalThis);
