/* Question generators for Starlight Trail. Every generator returns
   {q, kind:'num'|'mc', a, show, frac, unit, ch, ci, h:[nudge, first step], s:[worked steps]} */
(function (root) {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[ri(0, a.length - 1)];
  const nz = (a, b) => { let v = 0; while (!v) v = ri(a, b); return v; };
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const lcm = (a, b) => a * b / gcd(a, b);
  const n = (v) => { v = +(+v).toFixed(6); return (v < 0 ? '−' : '') + Math.abs(v); };
  const pn = (v) => v < 0 ? '(' + n(v) + ')' : n(v);           // negative in parentheses
  const x = '<i>x</i>', y = '<i>y</i>', x2 = '<i>x</i><sup>2</sup>';
  const F = (a, b) => (a < 0 ? '−' : '') + '<span class="fr"><b>' + Math.abs(a) + '</b><u>/</u><b>' + b + '</b></span>';
  const R = (a, b) => { if (b < 0) { a = -a; b = -b; } const g = gcd(a, b); a /= g; b /= g; return b === 1 ? n(a) : F(a, b); }; // reduced
  const sup = (b, e) => b + '<sup>' + (typeof e === 'number' ? n(e) : e) + '</sup>';
  // polynomial printer: P([3,x],[-5,'']) -> 3x − 5
  const P = (...t) => { let s = ''; for (const [c, v] of t) { if (!c) continue; const ac = Math.abs(c), body = (v && ac === 1 ? '' : n(ac)) + v; s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body; } return s || '0'; };
  const undo = (b) => b > 0 ? 'Subtract ' + b + ' from both sides' : 'Add ' + (-b) + ' to both sides';
  const num = (q, a, h, s, o) => Object.assign({ q, kind: 'num', a, show: n(a), h, s }, o || {});
  const fq = (q, a, b, h, s, o) => Object.assign({ q, kind: 'num', a: a / b, show: R(a, b), frac: b / gcd(a, b) !== 1 && b / gcd(a, b) !== -1, h, s }, o || {});
  const mc = (q, c, ds, fill, h, s) => {
    const set = [c]; for (const d of ds) if (!set.includes(d) && set.length < 4) set.push(d);
    let guard = 0; while (set.length < 4 && guard++ < 60) { const d = fill(); if (!set.includes(d)) set.push(d); }
    const ch = shuffle(set.slice()); return { q, kind: 'mc', ch, ci: ch.indexOf(c), show: c, h, s };
  };
  const eq = (l, r) => '<span class="eq">' + l + ' = ' + r + '</span>';

  /* ---------- number skills (Kumon-gap warm-ups) ---------- */
  const SK = [
    { id: 'mental', name: 'Mental multiplying & dividing', g: [
      () => { const a = ri(12, 29), b = ri(3, 9), t = Math.floor(a / 10) * 10, u = a % 10;
        return num(eq(a + ' × ' + b, '?'), a * b, ['Split ' + a + ' into ' + t + ' and ' + u + '.', 'Do ' + t + ' × ' + b + ' first, then ' + u + ' × ' + b + ', and add them.'],
          [t + ' × ' + b + ' = ' + t * b, u + ' × ' + b + ' = ' + u * b, t * b + ' + ' + u * b + ' = <b>' + a * b + '</b>']); },
      () => { const b = ri(3, 9), k = pick([12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29]), t = Math.floor(k / 10) * 10, u = k % 10, p = b * k;
        return num(eq(p + ' ÷ ' + b, '?'), k, ['Think: ' + b + ' times what makes ' + p + '?', 'Take out an easy chunk first: ' + b + ' × ' + t + ' = ' + b * t + '.'],
          [b + ' × ' + t + ' = ' + b * t + ', which leaves ' + (p - b * t), (p - b * t) + ' ÷ ' + b + ' = ' + u, t + ' + ' + u + ' = <b>' + k + '</b>']); },
      () => { const a = pick([11, 12, 13, 14, 15, 16, 18, 21, 25]), b = pick([11, 12, 13, 14, 15, 20, 22]), t = Math.floor(b / 10) * 10, u = b % 10;
        return num(eq(a + ' × ' + b, '?'), a * b, ['Split ' + b + ' into ' + t + ' and ' + u + '.', a + ' × ' + t + ' = ' + a * t + '. Now add ' + a + ' × ' + u + '.'],
          [a + ' × ' + t + ' = ' + a * t, a + ' × ' + u + ' = ' + a * u, a * t + ' + ' + a * u + ' = <b>' + a * b + '</b>']); }] },
    { id: 'fradd', name: 'Adding & subtracting fractions', g: [
      () => { const d = ri(5, 12), a = ri(1, d - 2), b = ri(1, d - 1 - a), sub = Math.random() < .4, A = sub ? a + b : a, r = sub ? a : a + b;
        return fq(eq(F(A, d) + (sub ? ' − ' : ' + ') + F(b, d), '?'), r, d, ['The pieces are the same size (' + d + 'ths), so only the tops change.', (sub ? 'Subtract' : 'Add') + ' the tops and keep ' + d + ' on the bottom. Then simplify if you can.'],
          [A + (sub ? ' − ' : ' + ') + b + ' = ' + r + ', so you get ' + F(r, d), 'Simplest form: <b>' + R(r, d) + '</b>']); },
      () => { const d1 = ri(2, 6), k = ri(2, 3), d2 = d1 * k, a = ri(1, d1 - 1), b = ri(1, d2 - 1), top = a * k + b;
        return fq(eq(F(a, d1) + ' + ' + F(b, d2), '?'), top, d2, ['The pieces are different sizes. Can you turn ' + F(a, d1) + ' into ' + d2 + 'ths?', 'Multiply top and bottom of ' + F(a, d1) + ' by ' + k + '.'],
          [F(a, d1) + ' = ' + F(a * k, d2), F(a * k, d2) + ' + ' + F(b, d2) + ' = ' + F(top, d2), 'Simplest form: <b>' + R(top, d2) + '</b>']); },
      () => { const [d1, d2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8], [3, 8], [6, 9]]), L = lcm(d1, d2); let a = ri(1, d1 - 1), b = ri(1, d2 - 1); const sub = Math.random() < .5;
        let A = a * L / d1, B = b * L / d2; if (sub && A < B) { return fq(eq(F(b, d2) + ' − ' + F(a, d1), '?'), B - A, L, ['Find a bottom number both ' + d1 + ' and ' + d2 + ' go into.', 'Use ' + L + ' as the common denominator.'], [F(b, d2) + ' = ' + F(B, L) + ' and ' + F(a, d1) + ' = ' + F(A, L), F(B, L) + ' − ' + F(A, L) + ' = ' + F(B - A, L), 'Simplest form: <b>' + R(B - A, L) + '</b>']); }
        if (sub && A === B) a = a; const r = sub ? A - B : A + B;
        return fq(eq(F(a, d1) + (sub ? ' − ' : ' + ') + F(b, d2), '?'), r, L, ['Find a bottom number both ' + d1 + ' and ' + d2 + ' go into.', 'Use ' + L + ' as the common denominator.'],
          [F(a, d1) + ' = ' + F(A, L) + ' and ' + F(b, d2) + ' = ' + F(B, L), F(A, L) + (sub ? ' − ' : ' + ') + F(B, L) + ' = ' + F(r, L), 'Simplest form: <b>' + R(r, L) + '</b>']); }] },
    { id: 'frmul', name: 'Multiplying & dividing fractions', g: [
      () => { const b = ri(2, 6), d = ri(2, 7), a = ri(1, b - 1), c = ri(1, d - 1);
        return fq(eq(F(a, b) + ' × ' + F(c, d), '?'), a * c, b * d, ['No common denominator needed for multiplying.', 'Multiply top × top and bottom × bottom.'],
          ['Tops: ' + a + ' × ' + c + ' = ' + a * c, 'Bottoms: ' + b + ' × ' + d + ' = ' + b * d, F(a * c, b * d) + ' in simplest form is <b>' + R(a * c, b * d) + '</b>']); },
      () => { const b = ri(2, 6), d = ri(2, 6), a = ri(1, b - 1), c = ri(1, d - 1);
        return fq(eq(F(a, b) + ' ÷ ' + F(c, d), '?'), a * d, b * c, ['Dividing by a fraction is the same as multiplying by its flip.', 'Keep ' + F(a, b) + ', flip ' + F(c, d) + ' to ' + F(d, c) + ', then multiply.'],
          [F(a, b) + ' ÷ ' + F(c, d) + ' = ' + F(a, b) + ' × ' + F(d, c), '= ' + F(a * d, b * c), 'Simplest form: <b>' + R(a * d, b * c) + '</b>']); },
      () => { const w = ri(1, 3), b = pick([2, 3, 5]), a = ri(1, b - 1), d = ri(2, 6), c = ri(1, d - 1), t = w * b + a;
        return fq(eq(w + '\u2009' + F(a, b) + ' × ' + F(c, d), '?'), t * c, b * d, ['Turn the mixed number into one fraction first.', w + '\u2009' + F(a, b) + ' = ' + F(t, b) + ' because ' + w + ' × ' + b + ' + ' + a + ' = ' + t + '.'],
          [w + '\u2009' + F(a, b) + ' = ' + F(t, b), F(t, b) + ' × ' + F(c, d) + ' = ' + F(t * c, b * d), 'Simplest form: <b>' + R(t * c, b * d) + '</b>'], { note: 'Type it as a single fraction, like 7/4.' }); }] },
    { id: 'dec', name: 'Decimals', g: [
      () => { const a = ri(11, 99) / 10, b = ri(101, 999) / 100, sub = Math.random() < .4 && a > b, r = sub ? a - b : a + b;
        return num(eq(n(a) + (sub ? ' − ' : ' + ') + n(b), '?'), +r.toFixed(2), ['Line up the decimal points.', 'Write ' + n(a) + ' as ' + a.toFixed(2) + ' so both have two decimal places.'],
          [a.toFixed(2) + (sub ? ' − ' : ' + ') + b.toFixed(2), 'Work column by column, right to left', '= <b>' + n(+r.toFixed(2)) + '</b>']); },
      () => { if (Math.random() < .5) { const a = ri(2, 9), b = ri(2, 9); return num(eq('0.' + a + ' × 0.' + b, '?'), a * b / 100, ['Forget the decimal points for a second: what is ' + a + ' × ' + b + '?', 'There are 2 decimal places in total, so the answer needs 2 decimal places.'], [a + ' × ' + b + ' = ' + a * b, 'Two decimal places in the question, two in the answer', '= <b>' + n(a * b / 100) + '</b>']); }
        const a = ri(11, 49), b = ri(2, 9); return num(eq(n(a / 10) + ' × ' + b, '?'), a * b / 10, ['Forget the decimal point for a second: what is ' + a + ' × ' + b + '?', 'There is 1 decimal place, so the answer needs 1 decimal place.'], [a + ' × ' + b + ' = ' + a * b, 'One decimal place in the question, one in the answer', '= <b>' + n(a * b / 10) + '</b>']); },
      () => { if (Math.random() < .5) { const b = ri(2, 9), k = ri(2, 12); return num(eq(n(b * k / 10) + ' ÷ ' + n(b / 10), '?'), k, ['Make the divisor a whole number.', 'Multiply both numbers by 10: ' + b * k + ' ÷ ' + b + '.'], ['×10 on both: ' + b * k + ' ÷ ' + b, '= <b>' + k + '</b>']); }
        const b = ri(2, 9), k = ri(2, 9); return num(eq(n(b * k / 10) + ' ÷ ' + b, '?'), k / 10, ['What is ' + b * k + ' ÷ ' + b + '?', 'The answer keeps the same 1 decimal place as ' + n(b * k / 10) + '.'], [b * k + ' ÷ ' + b + ' = ' + k, 'Put the decimal place back: <b>' + n(k / 10) + '</b>']); }] },
    { id: 'pct', name: 'Percents', g: [
      () => { const p = pick([10, 20, 25, 50, 75, 5, 30, 40, 60]), N = ri(1, 12) * 20, fr = { 10: '1/10', 20: '1/5', 25: '1/4', 50: '1/2', 75: '3/4' }[p];
        return num('What is ' + p + '% of ' + N + '?', p * N / 100, [fr ? p + '% is the same as ' + fr + '.' : 'Find 10% first: move the decimal point one place left.', '10% of ' + N + ' is ' + N / 10 + '. Build ' + p + '% from that.'],
          ['10% of ' + N + ' = ' + N / 10, p + '% = ' + n(p / 10) + ' lots of 10%', n(p / 10) + ' × ' + N / 10 + ' = <b>' + n(p * N / 100) + '</b>']); },
      () => { if (Math.random() < .6) { const b = pick([2, 4, 5, 10, 20, 25]), a = ri(1, b - 1); return num('Write ' + F(a, b) + ' as a percent.', a * 100 / b, ['Percent means out of 100.', 'Multiply top and bottom by ' + 100 / b + ' so the bottom is 100.'], [F(a, b) + ' = ' + F(a * 100 / b, 100), '= <b>' + n(a * 100 / b) + '%</b>'], { unit: '%' }); }
        const d = ri(1, 99); return num('Write ' + n(d / 100) + ' as a percent.', d, ['Percent means out of 100.', 'Multiply by 100: move the decimal point two places right.'], [n(d / 100) + ' × 100 = ' + d, '= <b>' + d + '%</b>'], { unit: '%' }); },
      () => { if (Math.random() < .5) { const P0 = ri(1, 9) * 20, p = pick([10, 15, 20, 25, 30, 40]), off = P0 * p / 100; return num('A sketchbook set costs $' + P0 + '. It is ' + p + '% off. What is the sale price?', P0 - off, ['Find the discount first, then take it off.', '10% of ' + P0 + ' is ' + P0 / 10 + '.'], [p + '% of ' + P0 + ' = ' + n(off), P0 + ' − ' + n(off) + ' = <b>$' + n(P0 - off) + '</b>'], { unit: '$', pre: true }); }
        const a = pick([20, 40, 50, 80, 200]), p = pick([10, 20, 25, 50]), b = a + a * p / 100; return num('A plant grows from ' + a + ' cm to ' + n(b) + ' cm. What is the percent increase?', p, ['Percent change = change ÷ original.', 'The change is ' + n(b - a) + ' cm. Divide by the starting ' + a + '.'], ['Change: ' + n(b) + ' − ' + a + ' = ' + n(b - a), n(b - a) + ' ÷ ' + a + ' = ' + n(p / 100), '= <b>' + p + '%</b>'], { unit: '%' }); }] },
    { id: 'int', name: 'Negative numbers', g: [
      () => { let a = nz(-12, 12), b = nz(-12, 12); if (a > 0 && b > 0) { if (Math.random() < .5) a = -a; else b = -b; } const sub = Math.random() < .5, r = sub ? a - b : a + b;
        return num(eq(n(a) + (sub ? ' − ' : ' + ') + pn(b), '?'), r, [sub ? 'Subtracting is the same as adding the opposite.' : 'Picture a number line. Start at ' + n(a) + '.', sub ? 'Rewrite it as ' + n(a) + ' + ' + pn(-b) + '.' : 'Move ' + Math.abs(b) + (b > 0 ? ' to the right.' : ' to the left.')],
          [sub ? n(a) + ' − ' + pn(b) + ' = ' + n(a) + ' + ' + pn(-b) : 'Start at ' + n(a) + ' and move ' + Math.abs(b) + (b > 0 ? ' right' : ' left'), '= <b>' + n(r) + '</b>']); },
      () => { let a = nz(-12, 12), b = nz(-9, 9); if (a > 0 && b > 0) { if (Math.random() < .5) a = -a; else b = -b; } if (Math.random() < .5) return num(eq(pn(a) + ' × ' + pn(b), '?'), a * b, ['Work out the size first, then the sign.', 'Same signs give a positive. Different signs give a negative.'], [Math.abs(a) + ' × ' + Math.abs(b) + ' = ' + Math.abs(a * b), (a * b > 0 ? 'Same signs, so positive' : 'Different signs, so negative'), '= <b>' + n(a * b) + '</b>']);
        return num(eq(n(a * b) + ' ÷ ' + pn(b), '?'), a, ['Work out the size first, then the sign.', 'Same signs give a positive. Different signs give a negative.'], [Math.abs(a * b) + ' ÷ ' + Math.abs(b) + ' = ' + Math.abs(a), (a > 0 ? 'Same signs, so positive' : 'Different signs, so negative'), '= <b>' + n(a) + '</b>']); },
      () => { const t = ri(0, 2);
        if (t === 0) { const a = nz(-9, 9), b = ri(2, 6), c = nz(-6, -2); return num(eq(n(a) + ' + ' + b + ' × ' + pn(c), '?'), a + b * c, ['Multiplying comes before adding.', 'Do ' + b + ' × ' + pn(c) + ' first.'], [b + ' × ' + pn(c) + ' = ' + n(b * c), n(a) + ' + ' + pn(b * c) + ' = <b>' + n(a + b * c) + '</b>']); }
        if (t === 1) { const a = ri(2, 6), b = ri(2, 12); return num(eq('(' + n(-a) + ')<sup>2</sup> − ' + b, '?'), a * a - b, ['Exponents come first.', '(' + n(-a) + ')<sup>2</sup> means ' + pn(-a) + ' × ' + pn(-a) + '.'], [pn(-a) + ' × ' + pn(-a) + ' = ' + a * a, a * a + ' − ' + b + ' = <b>' + n(a * a - b) + '</b>']); }
        const a = ri(4, 12), b = ri(2, 5), c = ri(1, 5), d = c + ri(1, 5); return num(eq(a + ' − ' + b + '(' + c + ' − ' + d + ')', '?'), a - b * (c - d), ['Parentheses first.', c + ' − ' + d + ' = ' + n(c - d) + '. Then multiply by ' + b + '.'], ['Parentheses: ' + c + ' − ' + d + ' = ' + n(c - d), b + ' × ' + pn(c - d) + ' = ' + n(b * (c - d)), a + ' − ' + pn(b * (c - d)) + ' = <b>' + n(a - b * (c - d)) + '</b>']); }] },
    { id: 'ratio', name: 'Ratios & rates', g: [
      () => { const b = ri(2, 9), a = ri(1, b - 1), k = ri(2, 6);
        return num(eq(F(a, b), '<span class="fr"><b>?</b><u>/</u><b>' + b * k + '</b></span>'), a * k, ['What was the bottom multiplied by to get from ' + b + ' to ' + b * k + '?', b + ' × ' + k + ' = ' + b * k + ', so multiply the top by ' + k + ' too.'], ['Bottom: ' + b + ' × ' + k + ' = ' + b * k, 'Top: ' + a + ' × ' + k + ' = <b>' + a * k + '</b>']); },
      () => { const k = ri(2, 6), u = ri(2, 9), m = k + ri(1, 6);
        return num(k + ' markers cost $' + k * u + '. At the same price, how much do ' + m + ' markers cost?', m * u, ['Find the price of one marker first.', '$' + k * u + ' ÷ ' + k + ' = $' + u + ' each.'], ['One marker: ' + k * u + ' ÷ ' + k + ' = $' + u, m + ' × ' + u + ' = <b>$' + m * u + '</b>'], { unit: '$', pre: true }); },
      () => { const a = ri(1, 5), b = ri(1, 5), k = ri(2, 8), T = (a + b) * k;
        return num('At a rescue shelter the ratio of cats to foxes is ' + a + ' : ' + b + '. There are ' + T + ' animals in total. How many are cats?', a * k, ['Count the parts: ' + a + ' + ' + b + ' = ' + (a + b) + ' parts in total.', 'Each part is ' + T + ' ÷ ' + (a + b) + ' = ' + k + ' animals.'], ['Total parts: ' + (a + b), 'One part: ' + T + ' ÷ ' + (a + b) + ' = ' + k, 'Cats: ' + a + ' × ' + k + ' = <b>' + a * k + '</b>']); }] },
  ];

  /* ---------- Algebra I units ---------- */
  const SYM = ['<', '>', '≤', '≥'], FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  const fac = (p) => '(' + P([1, x], [p, '']) + ')';
  const tbl = (xs, ys) => '<table class="xy"><tr><th>' + x + '</th>' + xs.map(v => '<td>' + n(v) + '</td>').join('') + '</tr><tr><th>' + y + '</th>' + ys.map(v => '<td>' + n(v) + '</td>').join('') + '</tr></table>';
  const pt = (a, b) => '(' + n(a) + ', ' + n(b) + ')';

  const ALG = [
    { id: 'expr', name: 'Expressions', star: 'Kitsune', g: [
      () => { const a = pick([2, 3, 4, 5, 6, -2, -3]), b = nz(-9, 9), k = nz(-5, 6);
        return num('Find the value of ' + P([a, x], [b, '']) + ' when ' + x + ' = ' + n(k) + '.', a * k + b, ['Swap the ' + x + ' for ' + n(k) + '.', n(a) + x + ' means ' + n(a) + ' × ' + x + ', so work out ' + n(a) + ' × ' + pn(k) + ' first.'],
          ['Replace ' + x + ': ' + n(a) + pn(k).replace(/^(?!\()(.*)$/, '($1)') + (b < 0 ? ' − ' : ' + ') + Math.abs(b), n(a) + ' × ' + pn(k) + ' = ' + n(a * k), n(a * k) + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + ' = <b>' + n(a * k + b) + '</b>']); },
      () => { const a = ri(2, 9), b = nz(-9, 9), d = nz(-9, 9); let c = nz(-6, 6); if (a + c === 0) c++;
        const f = () => P([nz(-12, 12), x], [nz(-12, 12), '']);
        return mc('Simplify: ' + P([a, x], [b, ''], [c, x], [d, '']), P([a + c, x], [b + d, '']), [P([a - c, x], [b + d, '']), P([a + c, x], [b - d, '']), P([a + c + b + d, x])], f,
          ['Like terms have the same letter part. Which terms have an ' + x + '?', 'Group them: (' + P([a, x], [c, x]) + ') and (' + P([b, ''], [d, '']) + ').'],
          [x + ' terms: ' + P([a, x], [c, x]) + ' = ' + P([a + c, x]), 'Plain numbers: ' + P([b, ''], [d, '']) + ' = ' + n(b + d), 'Together: <b>' + P([a + c, x], [b + d, '']) + '</b>']); },
      () => { const a = pick([2, 3, 4, 5, 6, -2, -3]), b = nz(-6, 6); let c = nz(-5, 5); if (a + c === 0) c--; if (c === 0) c = -1; if (a + c === 0) c--;
        const f = () => P([nz(-9, 9), x], [nz(-30, 30), '']);
        return mc('Simplify: ' + n(a) + '(' + P([1, x], [b, '']) + ')' + (c < 0 ? ' − ' : ' + ') + P([Math.abs(c), x]), P([a + c, x], [a * b, '']), [P([a + c, x], [b, '']), P([a + c, x], [a + b, '']), P([a - c, x], [a * b, ''])], f,
          ['The ' + n(a) + ' outside multiplies everything inside the parentheses.', n(a) + ' × ' + x + ' = ' + P([a, x]) + ' and ' + n(a) + ' × ' + pn(b) + ' = ' + n(a * b) + '.'],
          ['Distribute: ' + P([a, x], [a * b, '']) + (c < 0 ? ' − ' : ' + ') + P([Math.abs(c), x]), 'Combine the ' + x + ' terms: ' + P([a, x], [c, x]) + ' = ' + P([a + c, x]), '<b>' + P([a + c, x], [a * b, '']) + '</b>']); }] },
    { id: 'eqn', name: 'Solving equations', star: 'Lantern', g: [
      () => { const a = ri(2, 9), b = nz(-12, 12), x0 = nz(-9, 9), c = a * x0 + b;
        return num('Solve for ' + x + ': ' + eq(P([a, x], [b, '']), n(c)), x0, ['Undo things in reverse order. What was done to ' + x + ' last?', undo(b) + '.'],
          [undo(b) + ': ' + eq(P([a, x]), n(c - b)), 'Divide both sides by ' + a, x + ' = <b>' + n(x0) + '</b>']); },
      () => { const c = ri(1, 6), a = c + ri(1, 5), b = nz(-12, 12), x0 = nz(-8, 8), d = (a - c) * x0 + b;
        return num('Solve for ' + x + ': ' + eq(P([a, x], [b, '']), P([c, x], [d, ''])), x0, ['Get all the ' + x + ' terms onto one side.', 'Subtract ' + P([c, x]) + ' from both sides.'],
          ['Subtract ' + P([c, x]) + ': ' + eq(P([a - c, x], [b, '']), n(d)), undo(b) + ': ' + eq(P([a - c, x]), n(d - b)), (a - c === 1 ? '' : 'Divide by ' + (a - c) + ': ') + x + ' = <b>' + n(x0) + '</b>']); },
      () => { const a = ri(2, 5), b = nz(-6, 6), c = ri(0, a - 1), x0 = nz(-7, 7), d = a * (x0 + b) - c * x0;
        return num('Solve for ' + x + ': ' + eq(a + '(' + P([1, x], [b, '']) + ')', P([c, x], [d, ''])), x0, ['Clear the parentheses first.', a + '(' + P([1, x], [b, '']) + ') = ' + P([a, x], [a * b, '']) + '.'],
          ['Distribute: ' + eq(P([a, x], [a * b, '']), P([c, x], [d, ''])), (c ? 'Subtract ' + P([c, x]) + ': ' + eq(P([a - c, x], [a * b, '']), n(d)) : 'The ' + x + ' terms are already on one side'), undo(a * b) + ': ' + eq(P([a - c, x]), n(d - a * b)), x + ' = <b>' + n(x0) + '</b>']); }] },
    { id: 'ineq', name: 'Inequalities', star: 'Crescent', g: [
      () => { const a = ri(2, 7), b = nz(-10, 10), x0 = nz(-8, 8), c = a * x0 + b, s = pick(SYM), I = (sy, v) => x + ' ' + sy + ' ' + n(v);
        return mc('Solve: ' + P([a, x], [b, '']) + ' ' + s + ' ' + n(c), I(s, x0), [I(FLIP[s], x0), I(s, c - b), I(FLIP[s], -x0)], () => I(pick(SYM), nz(-12, 12)),
          ['Solve it just like an equation.', undo(b) + ', then divide by ' + a + '.'],
          [undo(b) + ': ' + P([a, x]) + ' ' + s + ' ' + n(c - b), 'Divide by ' + a + ' (positive, so the sign stays the same)', '<b>' + I(s, x0) + '</b>']); },
      () => { const a = ri(2, 6), b = nz(-10, 10), x0 = nz(-8, 8), c = -a * x0 + b, s = pick(SYM), I = (sy, v) => x + ' ' + sy + ' ' + n(v);
        return mc('Solve: ' + P([-a, x], [b, '']) + ' ' + s + ' ' + n(c), I(FLIP[s], x0), [I(s, x0), I(s, -x0), I(FLIP[s], -x0)], () => I(pick(SYM), nz(-12, 12)),
          ['Solve it like an equation, with one special rule.', 'When you divide by a negative number, the inequality sign flips.'],
          [undo(b) + ': ' + P([-a, x]) + ' ' + s + ' ' + n(c - b), 'Divide by ' + n(-a) + ' and flip the sign', '<b>' + I(FLIP[s], x0) + '</b>']); },
      () => { const e = ri(4, 9), S0 = ri(10, 40), k = ri(4, 12), G0 = S0 + e * k - ri(1, e - 1);
        return num('Yue has $' + S0 + ' saved. She earns $' + e + ' for each pet portrait she draws. What is the smallest number of portraits she needs to have at least $' + G0 + '?', k, ['Write it as an inequality: ' + S0 + ' + ' + e + '<i>p</i> ≥ ' + G0 + '.', 'Subtract ' + S0 + ' from both sides, then divide by ' + e + '.'],
          [e + '<i>p</i> ≥ ' + (G0 - S0), '<i>p</i> ≥ ' + n(+((G0 - S0) / e).toFixed(2)), 'Portraits come in whole numbers, so round up: <b>' + k + '</b>']); }] },
    { id: 'func', name: 'Functions & patterns', star: 'Weaver', g: [
      () => { if (Math.random() < .3) { const c = ri(1, 9), k = nz(-5, 5); return num('<i>f</i>(' + x + ') = ' + x2 + ' − ' + c + '. Find <i>f</i>(' + n(k) + ').', k * k - c, ['<i>f</i>(' + n(k) + ') means: put ' + n(k) + ' wherever you see ' + x + '.', pn(k) + '<sup>2</sup> = ' + k * k + '.'], [pn(k) + '<sup>2</sup> − ' + c, k * k + ' − ' + c + ' = <b>' + n(k * k - c) + '</b>']); }
        const a = nz(-5, 6), b = nz(-9, 9), k = nz(-6, 6);
        return num('<i>f</i>(' + x + ') = ' + P([a, x], [b, '']) + '. Find <i>f</i>(' + n(k) + ').', a * k + b, ['<i>f</i>(' + n(k) + ') means: put ' + n(k) + ' wherever you see ' + x + '.', 'Work out ' + n(a) + ' × ' + pn(k) + ' first.'], [n(a) + ' × ' + pn(k) + ' = ' + n(a * k), n(a * k) + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + ' = <b>' + n(a * k + b) + '</b>']); },
      () => { const m = nz(-4, 6), b = ri(-6, 9), k = ri(7, 12), xs = [1, 2, 3, 4], ys = xs.map(v => m * v + b);
        return num(tbl(xs, ys) + 'The pattern continues. What is ' + y + ' when ' + x + ' = ' + k + '?', m * k + b, ['How much does ' + y + ' change each time ' + x + ' goes up by 1?', y + ' changes by ' + n(m) + ' each step. Step back once from ' + x + ' = 1 to find where it starts.'],
          ['Change per step: ' + n(m), 'When ' + x + ' = 0, ' + y + ' = ' + n(ys[0]) + ' − ' + pn(m) + ' = ' + n(b), 'Rule: ' + eq(y, P([m, x], [b, ''])), 'At ' + x + ' = ' + k + ': ' + n(m * k) + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + ' = <b>' + n(m * k + b) + '</b>']); },
      () => { const a = pick([2, 3, 4, 5, -2, -3]), b = nz(-9, 9), x0 = nz(-7, 7), c = a * x0 + b;
        return num('<i>f</i>(' + x + ') = ' + P([a, x], [b, '']) + '. If <i>f</i>(' + x + ') = ' + n(c) + ', what is ' + x + '?', x0, ['This time you know the output and need the input.', 'Solve ' + eq(P([a, x], [b, '']), n(c)) + '.'], [eq(P([a, x], [b, '']), n(c)), undo(b) + ': ' + eq(P([a, x]), n(c - b)), 'Divide by ' + n(a) + ': ' + x + ' = <b>' + n(x0) + '</b>']); }] },
    { id: 'slope', name: 'Slope & rate of change', star: 'Ridge', g: [
      () => { const x1 = ri(-5, 4), y1 = ri(-6, 6), dx = ri(1, 4), m = nz(-4, 5), x2_ = x1 + dx, y2 = y1 + m * dx;
        return num('Find the slope of the line through ' + pt(x1, y1) + ' and ' + pt(x2_, y2) + '.', m, ['Slope = rise ÷ run = change in ' + y + ' ÷ change in ' + x + '.', 'Rise: ' + n(y2) + ' − ' + pn(y1) + '. Run: ' + n(x2_) + ' − ' + pn(x1) + '.'],
          ['Rise: ' + n(y2) + ' − ' + pn(y1) + ' = ' + n(y2 - y1), 'Run: ' + n(x2_) + ' − ' + pn(x1) + ' = ' + n(dx), 'Slope: ' + n(y2 - y1) + ' ÷ ' + dx + ' = <b>' + n(m) + '</b>']); },
      () => { const dx = ri(2, 6); let dy = nz(-7, 7); while (dy % dx === 0) dy = nz(-7, 7); const x1 = ri(-5, 3), y1 = ri(-5, 5);
        return fq('Find the slope of the line through ' + pt(x1, y1) + ' and ' + pt(x1 + dx, y1 + dy) + '. Give a fraction.', dy, dx, ['Slope = change in ' + y + ' ÷ change in ' + x + '.', 'Rise is ' + n(dy) + ' and run is ' + dx + '.'],
          ['Rise: ' + n(y1 + dy) + ' − ' + pn(y1) + ' = ' + n(dy), 'Run: ' + n(x1 + dx) + ' − ' + pn(x1) + ' = ' + dx, 'Slope: <b>' + R(dy, dx) + '</b>']); },
      () => { if (Math.random() < .5) { const A = nz(-6, 6), B = pick([2, 3, 4, 5, -2, -3]), C = ri(1, 12);
          return fq('What is the slope of the line ' + eq(P([A, x], [B, y]), n(C)) + '?', -A, B, ['Get ' + y + ' by itself so it looks like ' + y + ' = <i>m</i>' + x + ' + <i>b</i>.', 'Move the ' + x + ' term over, then divide everything by ' + n(B) + '.'],
            [eq(P([B, y]), P([-A, x], [C, ''])), 'Divide by ' + n(B) + ': the ' + x + ' coefficient is ' + n(-A) + ' ÷ ' + pn(B), 'Slope: <b>' + R(-A, B) + '</b>']); }
        const t1 = ri(1, 3), dt = ri(2, 5), r = ri(2, 6), h1 = ri(20, 30), h2 = h1 - r * dt;
        return num('A candle is ' + h1 + ' cm tall after ' + t1 + ' hours and ' + h2 + ' cm tall after ' + (t1 + dt) + ' hours. What is its rate of change in cm per hour?', -r, ['Rate of change is just slope: change in height ÷ change in time.', 'The height went down, so the rate will be negative.'],
          ['Change in height: ' + h2 + ' − ' + h1 + ' = ' + n(h2 - h1), 'Change in time: ' + dt + ' hours', n(h2 - h1) + ' ÷ ' + dt + ' = <b>' + n(-r) + '</b> cm per hour']); }] },
    { id: 'lines', name: 'Equations of lines', star: 'Arrow', g: [
      () => { const m = nz(-5, 6), b = nz(-9, 9), t = ri(0, 2), L = eq(y, P([m, x], [b, '']));
        if (t === 0) return num('What is the slope of ' + L + '?', m, ['The equation is in the form ' + y + ' = <i>m</i>' + x + ' + <i>b</i>.', '<i>m</i>, the number multiplying ' + x + ', is the slope.'], ['Match it to ' + y + ' = <i>m</i>' + x + ' + <i>b</i>', 'Slope <i>m</i> = <b>' + n(m) + '</b>']);
        if (t === 1) return num('What is the ' + y + '-intercept of ' + L + '?', b, ['The equation is in the form ' + y + ' = <i>m</i>' + x + ' + <i>b</i>.', '<i>b</i>, the number on its own, is where the line crosses the ' + y + '-axis.'], ['Match it to ' + y + ' = <i>m</i>' + x + ' + <i>b</i>', y + '-intercept <i>b</i> = <b>' + n(b) + '</b>']);
        const k = nz(-5, 5); return num('On the line ' + L + ', what is ' + y + ' when ' + x + ' = ' + n(k) + '?', m * k + b, ['Put ' + n(k) + ' in place of ' + x + '.', n(m) + ' × ' + pn(k) + ' = ' + n(m * k) + '.'], [n(m) + ' × ' + pn(k) + ' = ' + n(m * k), n(m * k) + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + ' = <b>' + n(m * k + b) + '</b>']); },
      () => { const m = nz(-4, 5), x1 = nz(-5, 5), b = ri(-9, 9), y1 = m * x1 + b;
        return num('A line has slope ' + n(m) + ' and passes through ' + pt(x1, y1) + '. What is its ' + y + '-intercept?', b, ['Start from ' + y + ' = <i>m</i>' + x + ' + <i>b</i> and fill in what you know.', 'Plug in the point: ' + eq(n(y1), n(m) + pn(x1).replace(/^(?!\()(.*)$/, '($1)') + ' + <i>b</i>') + '.'],
          [eq(n(y1), n(m * x1) + ' + <i>b</i>'), '<i>b</i> = ' + n(y1) + ' − ' + pn(m * x1), '<i>b</i> = <b>' + n(b) + '</b>']); },
      () => { if (Math.random() < .5) { const m = nz(-3, 4), b = ri(-8, 8), x1 = nz(-4, 3), x2_ = x1 + ri(1, 4);
          return num('A line passes through ' + pt(x1, m * x1 + b) + ' and ' + pt(x2_, m * x2_ + b) + '. Written as ' + y + ' = <i>m</i>' + x + ' + <i>b</i>, what is <i>b</i>?', b, ['Two steps: find the slope first, then use one point to find <i>b</i>.', 'Slope = ' + n(m * (x2_ - x1)) + ' ÷ ' + (x2_ - x1) + ' = ' + n(m) + '.'],
            ['Slope: (' + n(m * x2_ + b) + ' − ' + pn(m * x1 + b) + ') ÷ (' + n(x2_) + ' − ' + pn(x1) + ') = ' + n(m), 'Plug in ' + pt(x1, m * x1 + b) + ': ' + eq(n(m * x1 + b), n(m * x1) + ' + <i>b</i>'), '<i>b</i> = <b>' + n(b) + '</b>']); }
        const A = pick([2, 3, 4, 5, 6]), B = nz(-5, 5), k = nz(-6, 6);
        return num('Where does the line ' + eq(P([A, x], [B, y]), n(A * k)) + ' cross the ' + x + '-axis? Give the ' + x + '-value.', k, ['On the ' + x + '-axis, ' + y + ' is 0.', 'Set ' + y + ' = 0. You get ' + eq(P([A, x]), n(A * k)) + '.'], ['Set ' + y + ' = 0: ' + eq(P([A, x]), n(A * k)), 'Divide by ' + A + ': ' + x + ' = <b>' + n(k) + '</b>']); }] },
    { id: 'sys', name: 'Systems of equations', star: 'Twin Tails', g: [
      () => { const x0 = nz(-5, 6), c = nz(-4, 4), a = c + nz(-4, 4), b = ri(-9, 9), d = (a - c) * x0 + b;
        return num('Two lines cross where they agree:<br>' + eq(y, P([a, x], [b, ''])) + '<br>' + eq(y, P([c, x], [d, ''])) + '<br>What is ' + x + ' at the crossing point?', x0, ['Both right-hand sides equal ' + y + ', so they equal each other.', 'Solve ' + eq(P([a, x], [b, '']), P([c, x], [d, ''])) + '.'],
          [eq(P([a, x], [b, '']), P([c, x], [d, ''])), 'Collect ' + x + ' terms: ' + eq(P([a - c, x]), n(d - b)), x + ' = <b>' + n(x0) + '</b>']); },
      () => { const x0 = nz(-5, 6), y0 = nz(-5, 6), a = ri(1, 4), c = ri(1, 4), b = ri(1, 5), e = a * x0 + b * y0, f = c * x0 - b * y0;
        return num('Solve the system. What is ' + x + '?<br>' + eq(P([a, x], [b, y]), n(e)) + '<br>' + eq(P([c, x], [-b, y]), n(f)), x0, ['Look at the ' + y + ' terms: ' + P([b, y]) + ' and ' + P([-b, y]) + ' are opposites.', 'Add the two equations so ' + y + ' disappears.'],
          ['Add them: ' + eq(P([a + c, x]), n(e + f)), (a + c === 1 ? '' : 'Divide by ' + (a + c) + ': ') + x + ' = <b>' + n(x0) + '</b>']); },
      () => { if (Math.random() < .5) { const x0 = nz(-5, 6), y0 = nz(-6, 6), a = ri(2, 4), e = a * x0 + y0, f = x0 + y0;
          return num('Solve the system. What is ' + y + '?<br>' + eq(P([a, x], [1, y]), n(e)) + '<br>' + eq(P([1, x], [1, y]), n(f)), y0, ['Subtract the second equation from the first to remove ' + y + '.', 'That leaves ' + eq(P([a - 1, x]), n(e - f)) + '. Find ' + x + ', then go back for ' + y + '.'],
            ['Subtract: ' + eq(P([a - 1, x]), n(e - f)) + ', so ' + x + ' = ' + n(x0), 'Put it in ' + eq(P([1, x], [1, y]), n(f)) + ': ' + n(x0) + ' + ' + y + ' = ' + n(f), y + ' = <b>' + n(y0) + '</b>']); }
        const c0 = ri(2, 9), f0 = ri(2, 9), p1 = ri(2, 4), p2 = p1 + ri(1, 3), N = c0 + f0, T = p1 * c0 + p2 * f0;
        return num('Cat stickers cost $' + p1 + ' and fox stickers cost $' + p2 + '. Yue buys ' + N + ' stickers for $' + T + ' in total. How many fox stickers did she buy?', f0, ['Write two equations: <i>c</i> + <i>f</i> = ' + N + ' and ' + p1 + '<i>c</i> + ' + p2 + '<i>f</i> = ' + T + '.', 'From the first one, <i>c</i> = ' + N + ' − <i>f</i>. Substitute that into the second.'],
          [p1 + '(' + N + ' − <i>f</i>) + ' + p2 + '<i>f</i> = ' + T, p1 * N + ' + ' + (p2 - p1 === 1 ? '' : p2 - p1) + '<i>f</i> = ' + T, (p2 - p1 === 1 ? '' : p2 - p1) + '<i>f</i> = ' + (T - p1 * N) + ', so <i>f</i> = <b>' + f0 + '</b>']); }] },
    { id: 'expo', name: 'Exponent rules', star: 'Ember', g: [
      () => { const a = ri(2, 7), b = ri(2, 7);
        return num(eq(sup(x, a) + ' · ' + sup(x, b), x + '<sup>?</sup>') + '<br>What is the missing exponent?', a + b, ['Write it out: ' + a + ' copies of ' + x + ' times ' + b + ' more copies.', 'Same base, multiplying: add the exponents.'], [a + ' + ' + b + ' = <b>' + (a + b) + '</b>, so ' + sup(x, a) + ' · ' + sup(x, b) + ' = ' + sup(x, a + b)]); },
      () => { if (Math.random() < .5) { const a = ri(2, 5), b = ri(2, 4); return num(eq('(' + sup(x, a) + ')' + '<sup>' + b + '</sup>', x + '<sup>?</sup>') + '<br>What is the missing exponent?', a * b, ['It means ' + sup(x, a) + ' multiplied by itself ' + b + ' times.', 'Power of a power: multiply the exponents.'], [a + ' × ' + b + ' = <b>' + a * b + '</b>']); }
        const b = ri(2, 5), a = b + ri(1, 6); return num(eq('<span class="fr"><b>' + sup(x, a) + '</b><u>/</u><b>' + sup(x, b) + '</b></span>', x + '<sup>?</sup>') + '<br>What is the missing exponent?', a - b, [b + ' of the ' + x + '’s on top cancel with the ' + b + ' on the bottom.', 'Same base, dividing: subtract the exponents.'], [a + ' − ' + b + ' = <b>' + (a - b) + '</b>']); },
      () => { const t = ri(0, 2);
        if (t === 0) { const b = ri(2, 5), k = ri(1, 3); return fq('Write ' + sup(b, -k) + ' as a fraction.', 1, Math.pow(b, k), ['A negative exponent means “one over”.', sup(b, -k) + ' = 1 over ' + sup(b, k) + '.'], [sup(b, -k) + ' = ' + '<span class="fr"><b>1</b><u>/</u><b>' + sup(b, k) + '</b></span>', sup(b, k) + ' = ' + Math.pow(b, k), '<b>' + F(1, Math.pow(b, k)) + '</b>']); }
        if (t === 1) { const b = ri(3, 9), c = ri(2, 4), k = ri(2, 3); return num(eq(sup(b, 0) + ' + ' + sup(c, k), '?'), 1 + Math.pow(c, k), ['Anything (except 0) to the power 0 is 1.', sup(b, 0) + ' = 1. Now work out ' + sup(c, k) + '.'], [sup(b, 0) + ' = 1', sup(c, k) + ' = ' + Math.pow(c, k), '1 + ' + Math.pow(c, k) + ' = <b>' + (1 + Math.pow(c, k)) + '</b>']); }
        const a = ri(3, 5), b = ri(2, 4), c = a + b - ri(1, 3); return num(eq('<span class="fr"><b>' + sup(2, a) + ' · ' + sup(2, b) + '</b><u>/</u><b>' + sup(2, c) + '</b></span>', '?'), Math.pow(2, a + b - c), ['Use the exponent rules before calculating anything big.', 'Top: add exponents to get ' + sup(2, a + b) + '. Then subtract ' + c + '.'], ['Top: ' + sup(2, a + b), 'Divide: ' + sup(2, a + b - c), '= <b>' + Math.pow(2, a + b - c) + '</b>']); }] },
    { id: 'poly', name: 'Polynomials', star: 'Garden', g: [
      () => { const a = ri(1, 5), b = nz(-7, 7), c = nz(-9, 9), d = ri(1, 4), e = nz(-7, 7), f0 = nz(-9, 9), sub = Math.random() < .5, s = sub ? -1 : 1;
        const C = P([a + s * d, x2], [b + s * e, x], [c + s * f0, '']), fill = () => P([ri(1, 9), x2], [nz(-12, 12), x], [nz(-15, 15), '']);
        return mc('Simplify: (' + P([a, x2], [b, x], [c, '']) + ')' + (sub ? ' − ' : ' + ') + '(' + P([d, x2], [e, x], [f0, '']) + ')', C, [P([a + s * d, x2], [b + e, x], [c + f0, '']), P([a - s * d, x2], [b - s * e, x], [c - s * f0, '']), P([a + s * d, x2], [b + s * e, x], [c - s * f0, ''])], fill,
          [sub ? 'The minus sign changes the sign of every term in the second parentheses.' : 'Match up like terms: ' + x2 + ' with ' + x2 + ', ' + x + ' with ' + x + ', numbers with numbers.', sub ? 'Rewrite it as + (' + P([-d, x2], [-e, x], [-f0, '']) + '), then combine like terms.' : x2 + ' terms: ' + P([a, x2], [d, x2]) + '.'],
          [x2 + ' terms: ' + P([a, x2], [s * d, x2]) + ' = ' + (P([a + s * d, x2]) === '0' ? '0' : P([a + s * d, x2])), x + ' terms: ' + P([b, x], [s * e, x]) + ' = ' + P([b + s * e, x]), 'Numbers: ' + P([c, ''], [s * f0, '']) + ' = ' + n(c + s * f0), '<b>' + C + '</b>']); },
      () => { const p = nz(-9, 9); let q = nz(-9, 9); if (p + q === 0) q = q > 0 ? q - 1 || 2 : q + 1 || -2; if (p + q === 0) q = p;
        return num(eq(fac(p) + fac(q), x2 + ' + ▢' + x + (p * q < 0 ? ' − ' : ' + ') + Math.abs(p * q)) + '<br>What number goes in the box?', p + q, ['Multiply each part of the first parentheses by each part of the second (FOIL).', 'The two middle pieces are ' + P([q, x]) + ' and ' + P([p, x]) + '. Combine them.'],
          ['First: ' + x2, 'Outer + Inner: ' + P([q, x], [p, x]) + ' = ' + P([p + q, x]), 'Last: ' + n(p * q), 'The box is <b>' + n(p + q) + '</b>']); },
      () => { const a = ri(1, 3), c = a === 1 ? ri(2, 3) : ri(1, 3), p = nz(-6, 6), q = nz(-6, 6), mid = a * q + p * c;
        const C = P([a * c, x2], [mid, x], [p * q, '']), fill = () => P([a * c, x2], [nz(-20, 20), x], [nz(-30, 30), '']);
        return mc('Multiply: (' + P([a, x], [p, '']) + ')(' + P([c, x], [q, '']) + ')', C, [P([a * c, x2], [p * q, '']), P([a * c, x2], [mid, x], [p + q, '']), P([a * c, x2], [-mid, x], [p * q, ''])], fill,
          ['FOIL: First, Outer, Inner, Last.', 'First: ' + P([a, x]) + ' · ' + P([c, x]) + ' = ' + P([a * c, x2]) + '. Outer: ' + P([a, x]) + ' · ' + pn(q) + ' = ' + P([a * q, x]) + '.'],
          ['First: ' + P([a * c, x2]), 'Outer: ' + P([a * q, x]) + ', Inner: ' + P([p * c, x]), 'Last: ' + n(p * q), 'Combine the middle: <b>' + C + '</b>']); }] },
    { id: 'factor', name: 'Factoring', star: 'Keystone', g: [
      () => { const g = ri(2, 9); let a = ri(1, 7), b = ri(1, 7); while (gcd(a, b) !== 1 || (a === 1 && b === 1)) { a = ri(1, 7); b = ri(1, 7); }
        return num(eq(P([a * g, x], [b * g, '']), '▢(' + P([a, x], [b, '']) + ')') + '<br>What number goes in the box?', g, ['What is the biggest number that divides both ' + a * g + ' and ' + b * g + '?', a * g + ' ÷ ' + a + ' = ' + g + '. Check that ' + g + ' also goes into ' + b * g + '.'], [a * g + ' = ' + g + ' × ' + a + ' and ' + b * g + ' = ' + g + ' × ' + b, 'The common factor is <b>' + g + '</b>']); },
      () => { const p = ri(1, 8), q = p + ri(1, 6);
        return num(eq(P([1, x2], [p + q, x], [p * q, '']), '(' + x + ' + <i>a</i>)(' + x + ' + <i>b</i>)') + '<br>What is the larger of <i>a</i> and <i>b</i>?', q, ['You need two numbers that multiply to ' + p * q + ' and add to ' + (p + q) + '.', 'List factor pairs of ' + p * q + ' and check which pair adds to ' + (p + q) + '.'], [p + ' × ' + q + ' = ' + p * q + ' and ' + p + ' + ' + q + ' = ' + (p + q), 'So it factors as ' + fac(p) + fac(q), 'The larger number is <b>' + q + '</b>']); },
      () => { if (Math.random() < .3) { const k = ri(2, 9); return mc('Factor: ' + x2 + ' − ' + k * k, fac(k) + fac(-k), [fac(-k) + fac(-k), fac(k) + fac(k), fac(-k * k) + fac(1)], () => fac(nz(-9, 9)) + fac(nz(-9, 9)), ['This is a difference of two squares: ' + x2 + ' and ' + k + '<sup>2</sup>.', '<i>a</i><sup>2</sup> − <i>b</i><sup>2</sup> always factors as (<i>a</i> + <i>b</i>)(<i>a</i> − <i>b</i>).'], [k * k + ' = ' + k + '<sup>2</sup>', '<b>' + fac(k) + fac(-k) + '</b>', 'Check: the middle terms ' + P([k, x]) + ' and ' + P([-k, x]) + ' cancel']); }
        let p = nz(-9, 9), q = nz(-9, 9); while (p === -q || p === q || (p > 0 && q > 0)) { p = nz(-9, 9); q = nz(-9, 9); }
        return mc('Factor: ' + P([1, x2], [p + q, x], [p * q, '']), fac(p) + fac(q), [fac(-p) + fac(-q), fac(p) + fac(-q), fac(-p) + fac(q)], () => fac(nz(-9, 9)) + fac(nz(-9, 9)),
          ['You need two numbers that multiply to ' + n(p * q) + ' and add to ' + n(p + q) + '.', p * q > 0 ? 'The product is positive and the sum is negative, so both numbers are negative.' : 'The product is negative, so one number is positive and one is negative.'],
          [pn(p) + ' × ' + pn(q) + ' = ' + n(p * q), pn(p) + ' + ' + pn(q) + ' = ' + n(p + q), '<b>' + fac(p) + fac(q) + '</b>']); }] },
    { id: 'quad', name: 'Quadratics', star: 'Arc', g: [
      () => { const k = ri(2, 12), c = ri(1, 20);
        if (Math.random() < .5) return num(eq(x2, k * k) + '<br>What is the positive solution?', k, ['What number times itself makes ' + k * k + '?', 'Take the square root of both sides.'], ['√' + k * k + ' = ' + k, 'Solutions are ' + k + ' and ' + n(-k) + '. The positive one is <b>' + k + '</b>']);
        return num(eq(x2 + ' − ' + c, n(k * k - c)) + '<br>What is the positive solution?', k, ['Get ' + x2 + ' by itself first.', 'Add ' + c + ' to both sides: ' + eq(x2, k * k) + '.'], ['Add ' + c + ': ' + eq(x2, k * k), '√' + k * k + ' = ' + k, 'The positive solution is <b>' + k + '</b>']); },
      () => { let r1 = nz(-8, 8), r2 = nz(-8, 8); while (r1 === r2) r2 = nz(-8, 8); const hi = Math.max(r1, r2);
        return num('Solve ' + eq(P([1, x2], [-(r1 + r2), x], [r1 * r2, '']), 0) + '<br>What is the larger solution?', hi, ['Factor the left side first.', 'Find two numbers that multiply to ' + n(r1 * r2) + ' and add to ' + n(-(r1 + r2)) + '.'],
          ['Factor: ' + eq(fac(-r1) + fac(-r2), 0), 'Each factor can be zero: ' + x + ' = ' + n(r1) + ' or ' + x + ' = ' + n(r2), 'The larger solution is <b>' + n(hi) + '</b>']); },
      () => { if (Math.random() < .5) { const a = ri(1, 2), h = nz(-6, 6), b = -2 * a * h, c = ri(-9, 9);
          return num('What is the ' + x + '-coordinate of the vertex of ' + eq(y, P([a, x2], [b, x], [c, ''])) + '?', h, ['The vertex sits on the axis of symmetry.', 'Use ' + x + ' = −<i>b</i> ÷ (2<i>a</i>) with <i>a</i> = ' + a + ' and <i>b</i> = ' + n(b) + '.'], ['−<i>b</i> = ' + n(-b), '2<i>a</i> = ' + 2 * a, n(-b) + ' ÷ ' + 2 * a + ' = <b>' + n(h) + '</b>']); }
        const a = ri(1, 4), h = nz(-6, 6), k = nz(-9, 9);
        return num('What is the smallest value ' + y + ' can have if ' + eq(y, (a === 1 ? '' : a) + '(' + P([1, x], [-h, '']) + ')<sup>2</sup>' + (k < 0 ? ' − ' : ' + ') + Math.abs(k)) + '?', k, ['A squared number is never negative. What is the smallest it can be?', 'The squared part is 0 when ' + x + ' = ' + n(h) + '. What is left?'], ['Smallest the squared part can be: 0', 'Then ' + y + ' = 0 ' + (k < 0 ? '− ' : '+ ') + Math.abs(k), 'Minimum value: <b>' + n(k) + '</b>']); }] },
    { id: 'seq', name: 'Sequences & exponential growth', star: 'Comet', g: [
      () => { const a = ri(-5, 12), d = nz(-5, 7), k = ri(8, 20), t = [0, 1, 2, 3].map(i => n(a + i * d)).join(', ');
        return num('The sequence ' + t + ', … keeps going the same way. What is the ' + k + 'th term?', a + (k - 1) * d, ['How much is added each time?', 'It changes by ' + n(d) + ' each step. To reach term ' + k + ' you take ' + (k - 1) + ' steps from the first term.'], ['Common difference: ' + n(d), (k - 1) + ' steps: ' + (k - 1) + ' × ' + pn(d) + ' = ' + n((k - 1) * d), n(a) + ' + ' + pn((k - 1) * d) + ' = <b>' + n(a + (k - 1) * d) + '</b>']); },
      () => { if (Math.random() < .5) { const a = ri(1, 5), r = ri(2, 3), k = ri(5, 6), t = [0, 1, 2].map(i => a * Math.pow(r, i)).join(', ');
          return num('The sequence ' + t + ', … keeps multiplying the same way. What is the ' + k + 'th term?', a * Math.pow(r, k - 1), ['What do you multiply by to get from one term to the next?', 'Multiply by ' + r + ' each time. Keep going until term ' + k + '.'], ['Common ratio: ' + r, 'Terms: ' + Array.from({ length: k }, (_, i) => a * Math.pow(r, i)).join(', '), 'Term ' + k + ' is <b>' + a * Math.pow(r, k - 1) + '</b>']); }
        const a = ri(2, 6), b = ri(2, 3), k = ri(2, 4);
        return num('If ' + eq(y, a + ' · ' + sup(b, x)) + ', what is ' + y + ' when ' + x + ' = ' + k + '?', a * Math.pow(b, k), ['Exponent first, then multiply.', sup(b, k) + ' = ' + Math.pow(b, k) + '.'], [sup(b, k) + ' = ' + Math.pow(b, k), a + ' × ' + Math.pow(b, k) + ' = <b>' + a * Math.pow(b, k) + '</b>']); },
      () => { if (Math.random() < .5) { const P0 = pick([100, 200, 400, 500, 1000]), r = pick([10, 20, 50]), f = 1 + r / 100, y1 = P0 * f, y2 = +(y1 * f).toFixed(2);
          return num('An art fund starts with $' + P0 + ' and grows ' + r + '% every year. How much is in it after 2 years?', y2, ['Growing ' + r + '% means multiplying by ' + n(f) + ' each year.', 'After year 1: ' + P0 + ' × ' + n(f) + ' = ' + n(y1) + '. Do it once more.'], ['Year 1: ' + P0 + ' × ' + n(f) + ' = ' + n(y1), 'Year 2: ' + n(y1) + ' × ' + n(f) + ' = <b>$' + n(y2) + '</b>'], { unit: '$', pre: true }); }
        const k = ri(3, 4), end = pick([3, 5, 6, 10]), s0 = end * Math.pow(2, k);
        return num('A glow stick has ' + s0 + ' units of brightness and loses half every hour. How bright is it after ' + k + ' hours?', end, ['Halve it once for each hour.', 'After 1 hour: ' + s0 / 2 + '. Keep halving.'], [Array.from({ length: k + 1 }, (_, i) => s0 / Math.pow(2, i)).join(' → '), 'After ' + k + ' hours: <b>' + end + '</b>']); }] },
    { id: 'geo', name: 'Geometry preview', star: 'Compass', g: [
      () => { if (Math.random() < .5) { const a = ri(25, 85), b = ri(25, 150 - a); return num('Two angles of a triangle measure ' + a + '° and ' + b + '°. What is the third angle?', 180 - a - b, ['The three angles of any triangle add to 180°.', a + ' + ' + b + ' = ' + (a + b) + '. Subtract that from 180.'], [a + ' + ' + b + ' = ' + (a + b), '180 − ' + (a + b) + ' = <b>' + (180 - a - b) + '°</b>'], { unit: '°' }); }
        const a = ri(2, 12), k = ri(15, 60), b0 = 180 - (a * 0 + k); const c = ri(3, 9), x0 = ri(5, 20), rest = 180 - c * x0;
        return num('Two angles on a straight line measure ' + c + x + '° and ' + rest + '°. What is ' + x + '?', x0, ['Angles on a straight line add to 180°.', 'Solve ' + eq(c + x + ' + ' + rest, 180) + '.'], [eq(c + x, 180 + ' − ' + rest + ' = ' + (180 - rest)), x + ' = ' + (180 - rest) + ' ÷ ' + c + ' = <b>' + x0 + '</b>']); },
      () => { const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = c > 13 ? 1 : ri(1, 3);
        if (Math.random() < .5) return num('A right triangle has legs ' + a * k + ' and ' + b * k + '. How long is the hypotenuse?', c * k, ['Pythagorean theorem: <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> = <i>c</i><sup>2</sup>.', (a * k) + '<sup>2</sup> + ' + (b * k) + '<sup>2</sup> = ' + (a * a * k * k) + ' + ' + (b * b * k * k) + '.'], [(a * a * k * k) + ' + ' + (b * b * k * k) + ' = ' + (c * c * k * k), '√' + (c * c * k * k) + ' = <b>' + c * k + '</b>']);
        return num('A right triangle has hypotenuse ' + c * k + ' and one leg ' + a * k + '. How long is the other leg?', b * k, ['Pythagorean theorem: <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> = <i>c</i><sup>2</sup>. The hypotenuse is <i>c</i>.', 'Subtract: ' + (c * k) + '<sup>2</sup> − ' + (a * k) + '<sup>2</sup> = ' + (c * c * k * k) + ' − ' + (a * a * k * k) + '.'], [(c * c * k * k) + ' − ' + (a * a * k * k) + ' = ' + (b * b * k * k), '√' + (b * b * k * k) + ' = <b>' + b * k + '</b>']); },
      () => { if (Math.random() < .5) { const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]), x1 = ri(-4, 3), y1 = ri(-4, 3);
          return num('How far apart are the points ' + pt(x1, y1) + ' and ' + pt(x1 + a, y1 + b) + '?', c, ['Draw a right triangle between the points. How long are its legs?', 'Across: ' + a + '. Up: ' + b + '. Now use the Pythagorean theorem.'], ['Across ' + a + ', up ' + b, a * a + ' + ' + b * b + ' = ' + c * c, '√' + c * c + ' = <b>' + c + '</b>']); }
        const w = ri(3, 9), m = ri(2, 3), e = ri(1, 6), Pm = 2 * (w + m * w + e);
        return num('A rectangle’s length is ' + e + ' more than ' + (m === 2 ? 'twice' : 'three times') + ' its width. Its perimeter is ' + Pm + '. What is the width?', w, ['Call the width <i>w</i>. Then the length is ' + m + '<i>w</i> + ' + e + '.', 'Perimeter: 2(<i>w</i> + ' + m + '<i>w</i> + ' + e + ') = ' + Pm + '.'], ['2(' + (m + 1) + '<i>w</i> + ' + e + ') = ' + Pm, (m + 1) + '<i>w</i> + ' + e + ' = ' + Pm / 2, (m + 1) + '<i>w</i> = ' + (Pm / 2 - e) + ', so <i>w</i> = <b>' + w + '</b>']); }] },
  ];

  root.GEN = { SK, ALG, ri, pick, shuffle, gcd, n, F, R };
})(typeof window !== 'undefined' ? window : globalThis);
