/* Original artwork for Starlight Trail: parametric fox and cat portraits, the hero scene, icons. */
(function (root) {
  let uid = 0;
  const CARDS = [
    { id: 'red', k: 'fox', name: 'Red fox', fur: '#e8792b', fur2: '#b0481a', white: '#fff3e2', earC: '#2b1b22', eye: '#e0a030',
      fact: 'A red fox can hear a mouse moving under deep snow, then leaps high and dives nose first to catch it.',
      tip: 'Black "stockings" on the legs, dark backs of the ears and a white tail tip are what make a red fox read as a red fox.' },
    { id: 'arctic', k: 'fox', name: 'Arctic fox', fur: '#f4f6fb', fur2: '#c9d2e6', white: '#ffffff', earC: '#dfe5f1', eye: '#c98a2a', eh: .62, ew: .8, ck: 78,
      fact: 'Its coat turns white for winter and brown-grey for summer, so it stays hidden all year.',
      tip: 'Keep the ears small and rounded and the muzzle short. Shade the white fur with pale blue, not grey.' },
    { id: 'fennec', k: 'fox', name: 'Fennec fox', fur: '#f0d6a8', fur2: '#d2aa6c', white: '#fff8ea', earC: '#e3c088', eye: '#3a2a1e', eh: 1.5, ew: 1.5, ck: 66,
      fact: 'The smallest fox in the world has ears up to 15 cm long. They let body heat escape in the Sahara.',
      tip: 'Draw the ears first: each one is nearly as big as the whole face. The eyes are large, dark and round.' },
    { id: 'silver', k: 'fox', name: 'Silver fox', fur: '#444857', fur2: '#1c1e27', white: '#8d95a8', earC: '#121319', eye: '#e8a832',
      fact: 'A silver fox is a red fox with a rare dark coat. Its tail still ends in a white tip.',
      tip: 'Start from a dark base, then flick on fine silver hairs with a light pencil, mostly on the back and face.' },
    { id: 'cross', k: 'fox', name: 'Cross fox', fur: '#c9652a', fur2: '#3a2a2a', white: '#e6d8c6', earC: '#1d1418', eye: '#d99a2b', blaze: '#33252a',
      fact: 'Named for the dark stripe down its back that crosses another stripe over its shoulders.',
      tip: 'Blend the dark stripe softly into the orange. Hard edges make it look painted on.' },
    { id: 'gray', k: 'fox', name: 'Gray fox', fur: '#8e929c', fur2: '#555963', white: '#fbf4ea', earC: '#b5683a', eye: '#7a4a22', rust: '#c2703c',
      fact: 'One of the only members of the dog family that climbs trees, using hooked claws.',
      tip: 'Salt-and-pepper grey on top, rusty orange on the neck and ears, and a black stripe along the tail.' },
    { id: 'kit', k: 'fox', name: 'Kit fox', fur: '#d8b98c', fur2: '#a98557', white: '#fff6e6', earC: '#9c7a52', eye: '#4a3320', eh: 1.28, ew: 1.2, ck: 68,
      fact: 'A desert fox of the American Southwest that spends hot days in its den and comes out at night.',
      tip: 'Slim face, big ears set close together, and a dark patch on each side of the muzzle.' },
    { id: 'corsac', k: 'fox', name: 'Corsac fox', fur: '#cdb89a', fur2: '#a08a66', white: '#f7efe2', earC: '#a8926f', eye: '#b8862e', eh: .9,
      fact: 'Lives on the open steppes of Central Asia and can go a long time without drinking water.',
      tip: 'Pale straw-grey fur with a soft, fluffy outline. Use short strokes that follow the direction the fur grows.' },
    { id: 'tibetan', k: 'fox', name: 'Tibetan fox', fur: '#c9a66b', fur2: '#8d8f96', white: '#f1ece3', earC: '#b08a50', eye: '#b8862e', eh: .6, ew: .85, ck: 84,
      fact: 'Famous for its square-looking face. It hunts pikas high on the Tibetan Plateau.',
      tip: 'Make the cheeks wide and flat and keep the eyes narrow. That calm, unimpressed look is the whole character.' },
    { id: 'bat', k: 'fox', name: 'Bat-eared fox', fur: '#9a8a78', fur2: '#4a3c38', white: '#d9cfc2', earC: '#2a2024', eye: '#3a2a1e', eh: 1.45, ew: 1.4, band: '#3a2e2c',
      fact: 'It eats mostly termites and beetles, and listens for them underground with its huge ears.',
      tip: 'Give it a dark "bandit mask" across the eyes and very tall dark ears with pale insides.' },
    { id: 'coon', k: 'cat', name: 'Maine Coon', fur: '#8a6a4c', fur2: '#4a3524', mz: '#eadcc8', eye: '#c9a23a', tabby: 1, tuft: '#3a2a1c', ruff: 1,
      fact: 'One of the largest house cat breeds, with tufted ears and a thick ruff like a small lion.',
      tip: 'Build the ruff with long, layered strokes. Tall ears with wispy tips make the face look regal.' },
    { id: 'siamese', k: 'cat', name: 'Siamese', fur: '#f1e6d6', fur2: '#d5c3aa', pt: '#4a362e', earC: '#4a362e', eye: '#4aa8e8', mz: '#5a443a',
      fact: 'Kittens are born pale all over. The dark "points" grow in on the cooler parts of the body.',
      tip: 'Fade the dark mask outward from the nose with soft shading. Leave the eyes a clear, bright blue.' },
    { id: 'bengal', k: 'cat', name: 'Bengal', fur: '#d9a25a', fur2: '#a2682a', spots: '#3a2414', eye: '#7fae4a', mz: '#f5e3c8',
      fact: 'Its spots are called rosettes. The breed began from house cats and the small wild Asian leopard cat.',
      tip: 'Rosettes are open rings, not solid dots. Vary their size and let them follow the curve of the body.' },
    { id: 'blue', k: 'cat', name: 'Russian Blue', fur: '#8793a6', fur2: '#59657b', eye: '#4fbf7a', mz: '#9ba6b8',
      fact: 'Each hair is tipped with silver, which gives the blue-grey coat a soft shimmer.',
      tip: 'Use one cool grey and change only the pressure. Vivid green eyes do the rest.' },
    { id: 'calico', k: 'cat', name: 'Calico', fur: '#fbf7f0', fur2: '#ddd3c4', calico: 1, eye: '#d9a23a', mz: '#ffffff',
      fact: 'Almost every calico is female, because the orange and black colours are carried on the X chromosome.',
      tip: 'Keep the three colours in clear patches with white between them. Uneven patches look more natural.' },
    { id: 'tux', k: 'cat', name: 'Tuxedo cat', fur: '#2a2733', fur2: '#0f0e14', tux: 1, eye: '#e0c040', mz: '#ffffff',
      fact: 'Tuxedo is a coat pattern, not a breed. Many kinds of cat can wear it.',
      tip: 'Black fur is not flat black. Leave blue-grey highlights where light hits the forehead and ears.' },
    { id: 'ragdoll', k: 'cat', name: 'Ragdoll', fur: '#f6efe6', fur2: '#dccdb9', pt: '#8a7262', earC: '#8a7262', eye: '#5ab0f0', ruff: 1, mz: '#f6efe6',
      fact: 'Named for the way many of them relax and go floppy when picked up.',
      tip: 'Soft edges everywhere. Smudge the outline of the fur so it looks silky, not spiky.' },
    { id: 'orange', k: 'cat', name: 'Orange tabby', fur: '#e89a45', fur2: '#b3611c', tabby: 1, eye: '#c9a23a', mz: '#fbe6c8',
      fact: 'About four out of five orange tabbies are male. Every tabby has an "M" marking on its forehead.',
      tip: 'Draw the "M" above the eyes first, then let thinner stripes run back from it over the head.' },
    { id: 'snow', k: 'cat', name: 'Snow leopard', fur: '#dcd9d2', fur2: '#a39f97', spots: '#33302e', eye: '#a9bca9', eh: .62, ew: .85, mz: '#f4f1ea', ck: 76,
      fact: 'It cannot roar. Its long, thick tail helps it balance on cliffs and wraps around it like a scarf.',
      tip: 'Small rounded ears, a wide nose and pale eyes. Pack small spots on the forehead and bigger rings on the body.' },
    { id: 'lynx', k: 'cat', name: 'Canada lynx', fur: '#b89a78', fur2: '#84684a', eye: '#c9a23a', tuft: '#17131a', ruff: 1, mz: '#efe2cf', eh: 1.05,
      fact: 'Its wide, furry paws work like snowshoes, so it can run on top of deep snow.',
      tip: 'Black ear tufts and a ruff that ends in two dark-tipped points under the chin are its signature.' },    { id: 'shiba', k: 'dog', name: 'Shiba Inu', fur: '#e0913f', fur2: '#b0641f', white: '#fff6e8', earC: '#c9762a', eye: '#3a2a1e', eh: .82,
      fact: 'One of Japan’s oldest dog breeds. It keeps itself clean like a cat and carries its tail curled over its back.',
      tip: 'Small triangle ears, a fox-like face and cream cheeks. Keep the eyes small and dark for that calm Shiba look.' },
    { id: 'husky', k: 'dog', name: 'Siberian husky', fur: '#6b7385', fur2: '#3d4354', white: '#ffffff', earC: '#3d4354', eye: '#6fc3f0', blaze: '#ffffff',
      fact: 'Bred to pull sleds over long distances in the cold. Many have blue eyes, or one blue and one brown.',
      tip: 'The white mask rises between the eyes like a flame. Pale blue eyes with a dark rim make the stare.' },
    { id: 'golden', k: 'dog', name: 'Golden retriever', fur: '#e3b062', fur2: '#b98334', white: '#f2d596', earC: '#c9923f', eye: '#5a3a1e', flop: 1, tongue: 1,
      fact: 'Bred in Scotland to fetch birds from water. Its mouth is so gentle it can carry an egg without cracking it.',
      tip: 'Draw the ears as soft hanging triangles with wavy fur at the ends. Warm gold, lighter on the muzzle.' },
    { id: 'corgi', k: 'dog', name: 'Corgi', fur: '#e39a4a', fur2: '#b56d24', white: '#fffaf0', earC: '#d08535', eye: '#3a2a1e', blaze: '#fffaf0', eh: 1.2, ew: 1.15, tongue: 1,
      fact: 'A herding dog that nips at the heels of cattle. Being so low to the ground helps it duck under kicks.',
      tip: 'Big upright ears, almost too big for the head, and a white stripe down the nose. Short legs if you draw the body.' },
    { id: 'collie', k: 'dog', name: 'Border collie', fur: '#24222b', fur2: '#0e0d12', white: '#ffffff', earC: '#17151c', eye: '#9a6a34', blaze: '#ffffff', flop: 1,
      fact: 'Often called the smartest dog breed. It herds sheep with an intense stare that shepherds call "the eye".',
      tip: 'Black with a white blaze, muzzle and collar. Leave blue-grey highlights so the black fur keeps its shape.' },
    { id: 'dalmatian', k: 'dog', name: 'Dalmatian', fur: '#fbfaf7', fur2: '#d8d4cc', white: '#ffffff', earC: '#1c1a1f', eye: '#3a2a1e', spots: '#1c1a1f', flop: 1,
      fact: 'Puppies are born pure white. Their spots start to appear when they are a few weeks old.',
      tip: 'Make the spots different sizes and never in rows. A few should overlap the edge of an ear or the muzzle.' },
    { id: 'beagle', k: 'dog', name: 'Beagle', fur: '#b9743a', fur2: '#7a4520', white: '#fffaf2', earC: '#7a4520', eye: '#3a2a1e', blaze: '#fffaf2', flop: 1,
      fact: 'A scent hound with a nose far stronger than ours. The white tip of its tail helps people spot it in tall grass.',
      tip: 'Long, low-set ears that reach toward the nose, and big soft brown eyes. Three colours: white, tan and dark.' },
    { id: 'samoyed', k: 'dog', name: 'Samoyed', fur: '#ffffff', fur2: '#dfe5f0', white: '#ffffff', earC: '#eef1f8', eye: '#3a2a1e', ruff: 1, eh: .8, tongue: 1,
      fact: 'Its upturned mouth is called the "Sammy smile". It keeps drool from freezing into icicles in Siberian cold.',
      tip: 'White fur is drawn with shadow, not outline. Use pale blue-grey under the chin and inside the ruff.' },
    { id: 'shepherd', k: 'dog', name: 'German shepherd', fur: '#c58a48', fur2: '#8a5a2a', white: '#d9a868', earC: '#2a2226', eye: '#5a3a1e', band: '#2a2226', eh: 1.15,
      fact: 'Works as a police, guide and search dog. A puppy’s ears flop at first and stand up as it grows.',
      tip: 'Tall ears, a dark mask over the eyes and muzzle, and tan on the cheeks. Give it an alert, forward gaze.' },
    { id: 'lab', k: 'dog', name: 'Chocolate Labrador', fur: '#6b4630', fur2: '#452a1b', white: '#7d5438', earC: '#523322', eye: '#c9a23a', flop: 1, tongue: 1,
      fact: 'Labradors have webbed toes and a thick "otter tail" that make them powerful swimmers.',
      tip: 'A broad head and a wide, square muzzle. Use warm highlights on the brow and nose bridge so the brown is not flat.' },
  ];

  function head(c) {
    const u = 'a' + (uid++), dog = c.k === 'dog', fox = c.k === 'fox' || dog, eh = c.eh || 1, ew = c.ew || 1;
    const tx = 50 - (ew - 1) * 16, ty = 76 - 50 * eh;
    const ck = c.ck || (fox ? 72 : 70), cy = fox ? 122 : 120, chin = dog ? 178 : fox ? 184 : 170, mw = dog ? 26 : fox ? 14 : 30;
    const ny = dog ? 152 : fox ? 160 : 137, ey = fox ? 108 : 106, earC = c.earC || c.fur2, mz = c.mz || '#f3e7d6';
    const ear = `M38,106 Q${tx - 9},${ty + 36} ${tx},${ty} Q${tx + 28},${ty + 16} 94,68 Z`;
    const earIn = `M50,98 Q${tx},${ty + 40} ${tx + 5},${ty + 15} Q${tx + 22},${ty + 28} 82,76 Z`;
    const hp = `M100,56 C130,56 160,72 166,104 L${100 + ck},${cy} C${100 + ck - 12},150 ${110 + mw},${chin - 8} 100,${chin} C${90 - mw},${chin - 8} ${100 - ck + 12},150 ${100 - ck},${cy} L34,104 C40,72 70,56 100,56 Z`;
    const mir = (s) => s + `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;
    let o = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.name}"><defs>
<radialGradient id="${u}f" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${c.fur}"/><stop offset=".7" stop-color="${c.fur}"/><stop offset="1" stop-color="${c.fur2}"/></radialGradient>
<radialGradient id="${u}b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#2a5fa8"/><stop offset=".55" stop-color="#143060"/><stop offset="1" stop-color="#0a1430"/></radialGradient>
<radialGradient id="${u}e" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${c.eye}"/><stop offset="1" stop-color="${c.eye}"/></radialGradient>
<radialGradient id="${u}p" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c.pt || '#000'}"/><stop offset=".55" stop-color="${c.pt || '#000'}" stop-opacity=".85"/><stop offset="1" stop-color="${c.pt || '#000'}" stop-opacity="0"/></radialGradient>
<linearGradient id="${u}l" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#ffe9c4" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0d1f52" stop-opacity=".46"/></linearGradient>
<filter id="${u}w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${uid}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter>
<clipPath id="${u}c"><path d="${hp}"/></clipPath></defs>
<rect width="200" height="200" fill="url(#${u}b)"/>
<g fill="#fff">${[[22, 30, 1.6], [170, 24, 1.2], [182, 70, 1], [16, 96, 1.1], [150, 44, .8], [36, 160, .9], [178, 150, 1.2]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}" opacity=".7"/>`).join('')}</g>`;
    o += `<g>`;
    // ears
    if (!c.flop) o += mir(`<path d="${ear}" fill="${earC}"/><path d="${earIn}" fill="${fox ? c.white : '#e9b7b0'}" opacity="${fox ? .85 : .75}"/>` +
      (c.tuft ? `<path d="M${tx},${ty + 2} L${tx - 5},${ty - 18} L${tx + 6},${ty}" fill="${c.tuft}"/>` : ''));
    // ruff
    if (c.ruff) o += mir(`<path d="M${100 + ck - 6},${cy - 8} l22,14 l-16,4 l12,16 l-18,-2 l4,16 l-22,-12 Z" fill="${c.fur2}"/>`);
    // head
    o += `<path d="${hp}" fill="url(#${u}f)"/><g clip-path="url(#${u}c)">`;
    if (c.calico) o += `<path d="M30,50 L100,52 C96,84 92,104 70,118 L30,116 Z" fill="#e58a3a"/><path d="M106,50 L172,56 L170,108 C146,112 124,96 106,50 Z" fill="#2c2630"/>`;
    if (c.rust) o += mir(`<path d="M150,96 L176,126 L150,150 Z" fill="${c.rust}" opacity=".8"/>`);
    if (fox) o += `<path d="M${100 + ck},${cy} C${100 + ck - 12},150 ${110 + mw},${chin - 8} 100,${chin} C${90 - mw},${chin - 8} ${100 - ck + 12},150 ${100 - ck},${cy} C${100 - ck + 22},${cy + 8} 82,130 90,${ny - 12} Q100,${ny - 18} 110,${ny - 12} C118,130 ${100 + ck - 22},${cy + 8} ${100 + ck},${cy} Z" fill="${c.white}"/>`;
    if (c.band) o += `<path d="M36,100 Q100,84 164,100 L160,122 Q100,108 40,122 Z" fill="${c.band}" opacity=".85"/>`;
    if (c.blaze) o += `<path d="M88,52 L112,52 L106,${ny - 14} L94,${ny - 14} Z" fill="${c.blaze}" opacity=".8"/>`;
    if (c.pt) o += `<ellipse cx="100" cy="128" rx="52" ry="50" fill="url(#${u}p)"/>`;
    if (c.tux) o += `<path d="M100,92 C108,110 130,126 134,150 C122,176 78,176 66,150 C70,126 92,110 100,92 Z" fill="#fff"/>`;
    if (!fox && !c.tux && !c.pt) o += `<ellipse cx="88" cy="146" rx="15" ry="12" fill="${mz}"/><ellipse cx="112" cy="146" rx="15" ry="12" fill="${mz}"/><ellipse cx="100" cy="160" rx="12" ry="8" fill="${mz}"/>`;
    if (c.tabby) o += `<g stroke="${c.fur2}" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M100,60 L100,84 M89,62 L93,84 M111,62 L107,84 M78,68 L84,84 M122,68 L116,84"/>` + mir(`<path d="M164,110 L144,116 M162,124 L146,126 M156,138 L142,136"/>`) + `</g>`;
    if (c.spots) o += `<g fill="${c.spots}" opacity=".85">` + [[100, 66, 3], [88, 72, 2.6], [112, 72, 2.6], [78, 80, 2.4], [122, 80, 2.4], [100, 80, 2.4], [92, 88, 2], [108, 88, 2]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}"/>`).join('') + mir([[150, 108, 3], [158, 120, 2.6], [146, 126, 2.4], [152, 138, 2.2]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}"/>`).join('')) + `</g>`;
    // smooth anime shading: one soft light-to-shadow pass and a crisp contour
    o += `<path d="${hp}" fill="url(#${u}l)"/></g><path d="${hp}" fill="none" stroke="#141a3a" stroke-width="1.5" opacity=".55" stroke-linejoin="round"/><path d="${hp}" fill="none" stroke="#ffe3b5" stroke-width="1.6" opacity=".55" stroke-dasharray="70 400" stroke-dashoffset="-322"/>`;
    if (c.flop) o += mir(`<path d="M58,62 C34,60 20,84 22,116 C23,134 32,148 42,150 C56,140 66,112 70,78 Z" fill="${earC}"/><path d="M58,62 C34,60 20,84 22,116 C23,134 32,148 42,150 C56,140 66,112 70,78 Z" fill="url(#${u}l)"/><path d="M58,62 C34,60 20,84 22,116 C23,134 32,148 42,150 C56,140 66,112 70,78" fill="none" stroke="#141a3a" stroke-width="1.5" opacity=".55"/>`);
    // eyes
    const eyeP = `M56,${ey + 3} Q71,${ey - 19} 92,${ey + 2} Q77,${ey + 15} 56,${ey + 3} Z`;
    o += mir(`<g transform="translate(74 ${ey}) scale(.84) translate(-74 ${-ey})"><path d="${eyeP}" fill="url(#${u}e)"/><ellipse cx="74" cy="${ey}" rx="${c.eye === '#3a2a1e' ? 7.5 : dog ? 6.4 : fox ? 3.6 : 4.4}" ry="8.4" fill="#120b18"/><circle cx="70" cy="${ey - 5}" r="2.6" fill="#fff"/><circle cx="78" cy="${ey + 3}" r="1" fill="#fff" opacity=".7"/><path d="M54,${ey + 4} Q71,${ey - 21} 93,${ey + 2}" fill="none" stroke="#1b1024" stroke-width="2.6" stroke-linecap="round"/><path d="M59,${ey + 6} Q77,${ey + 16} 91,${ey + 3}" fill="none" stroke="#1b1024" stroke-width="1.2" opacity=".6"/></g>`);
    o += '</g>';
    // nose, mouth, whiskers
    const nc = fox ? '#1a1118' : (c.tux || c.pt ? '#2a1c20' : '#c97a7a');
    o += `<g transform="translate(100 ${ny}) scale(${dog ? 1.45 : 1}) translate(-100 ${-ny})"><path d="M92,${ny - 4} Q100,${ny - 8} 108,${ny - 4} Q105,${ny + 5} 100,${ny + 7} Q95,${ny + 5} 92,${ny - 4} Z" fill="${nc}"/></g><ellipse cx="97" cy="${ny - 3}" rx="2.4" ry="1.1" fill="#fff" opacity=".35"/>
<path d="M100,${ny + 7} L100,${ny + 12} M100,${ny + 12} Q94,${ny + 18} 87,${ny + 14} M100,${ny + 12} Q106,${ny + 18} 113,${ny + 14}" fill="none" stroke="#1b1024" stroke-width="2" stroke-linecap="round"/>
` + (c.tongue ? `<path d="M93,${ny + 15} Q100,${ny + 19} 107,${ny + 15} L106,${ny + 24} Q100,${ny + 31} 94,${ny + 24} Z" fill="#f08a9a" stroke="#b9566a" stroke-width="1"/><path d="M100,${ny + 17} L100,${ny + 25}" stroke="#b9566a" stroke-width="1"/>` : '') + `<g stroke="#fff" stroke-width="1" opacity="${dog ? 0 : .7}" fill="none">` + mir(`<path d="M122,${ny + 6} L162,${ny - 2} M122,${ny + 10} L164,${ny + 10} M121,${ny + 14} L160,${ny + 22}"/>`) + `</g></svg>`;
    return o;
  }

  const HULI = new Image(); HULI.onload = () => document.querySelectorAll('.scn').forEach(paintScene); HULI.src = 'huli.webp';
  const scene = () => '<canvas class="scn" aria-label="Huli the fox looking out over a valley under a wide evening sky"></canvas>';
  function paintScene(cv, bare) {
    if (!cv) return; const box = cv.getBoundingClientRect(); if (!box.width) return;
    const d = Math.min(window.devicePixelRatio || 1, 2), W = 480, H = 340, g = cv.getContext('2d');
    cv.width = box.width * d; cv.height = box.height * d;
    const sc = Math.max(box.width / W, box.height / H); g.setTransform(sc * d, 0, 0, sc * d, (box.width - W * sc) / 2 * d, (box.height - H * sc) * d);
    let sd = 20261205; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a), pk = (a) => a[Math.floor(R() * a.length)];
    const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
    const rad = (x, y, r, st) => { const q = g.createRadialGradient(x, y, 0, x, y, r); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
    // sky
    g.fillStyle = lin(0, -40, 0, 236, [[0, '#04123a'], [.3, '#0c3c8e'], [.62, '#3f8fdc'], [.86, '#a9d6f2'], [1, '#ffe6bd']]); g.fillRect(-60, -80, W + 120, H + 80);
    for (let i = 0; i < 70; i++) { g.globalAlpha = rr(.2, .8); g.fillStyle = '#fff'; g.beginPath(); g.arc(rr(-40, W + 40), rr(-60, 90) * R(), rr(.3, 1), 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = rad(338, 226, 150, [[0, 'rgba(255,236,190,.95)'], [.25, 'rgba(255,214,150,.5)'], [1, 'rgba(255,200,140,0)']]); g.fillRect(-60, 0, W + 120, 300);
    // clouds: tall anime cumulus, crisp white tops, blue cel shadow underneath, warm edge toward the low sun
    const off = document.createElement('canvas'); off.width = cv.width; off.height = cv.height; const og = off.getContext('2d');
    const cloud = (cx, base, w, h, n) => {
      const cs = []; for (let i = 0; i < n; i++) { const t = (i + R()) / n * 2 - 1, env = Math.pow(1 - t * t, .6), r = (rr(.1, .2) * h + 4) * (.5 + env * .8), x = cx + t * w * .5, top = base - h * env * rr(.55, 1); cs.push([x, base - r * .7, r]); for (let y = base - r * 1.4; y > top; y -= r * rr(.5, .9)) cs.push([x + rr(-.25, .25) * r, y, r * rr(.75, 1.1)]); }
      og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, off.width, off.height); og.setTransform(g.getTransform());
      const lay = (col, dx, dy, k) => { og.fillStyle = col; og.beginPath(); for (const [x, y, r] of cs) { og.moveTo(x + dx + r * k, y + dy); og.arc(x + dx, y + dy, r * k, 0, 7); } og.fill(); };
      lay('#5f93d6', 0, 0, 1); lay('#a9cbf2', 2, -3, .9); lay('#ffffff', 5, -8, .7); 
      og.globalCompositeOperation = 'source-atop'; og.fillStyle = lin(cx - w / 2, 0, cx + w / 2, 0, [[0, 'rgba(255,255,255,0)'], [.7, 'rgba(255,240,214,.25)'], [1, 'rgba(255,222,176,.6)']]); og.fillRect(cx - w, base - h * 1.3, w * 2, h * 1.5);
      og.fillStyle = lin(0, base - h * .35, 0, base + 4, [[0, 'rgba(70,120,200,0)'], [1, 'rgba(70,120,200,.55)']]); og.fillRect(cx - w, base - h * .4, w * 2, h * .5);
      og.globalCompositeOperation = 'destination-out'; og.fillStyle = lin(0, base - h * .16, 0, base + 2, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); og.fillRect(cx - w, base - h * .16, w * 2, h * .3 + 30);
      og.globalCompositeOperation = 'source-over';
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(off, 0, 0); g.restore();
    };
    cloud(420, 196, 200, 70, 26); cloud(110, 214, 270, 150, 30); cloud(300, 208, 150, 54, 20); cloud(10, 206, 120, 60, 16);
    // thin high streaks and light rays from the low sun
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineCap = 'round'; for (const [x, y, l, wd] of [[250, 62, 120, 2.2], [300, 78, 70, 1.4], [200, 40, 60, 1.2], [360, 130, 80, 1.6]]) { g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 5, x + l, y - 2); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = -2.5 + i * .19, x1 = 338 + Math.cos(a) * 330, y1 = 226 + Math.sin(a) * 330, x2 = 338 + Math.cos(a + .06) * 330, y2 = 226 + Math.sin(a + .06) * 330; g.fillStyle = lin(338, 226, (x1 + x2) / 2, (y1 + y2) / 2, [[0, 'rgba(255,236,190,.1)'], [.8, 'rgba(255,236,190,0)']]); g.beginPath(); g.moveTo(338, 226); g.lineTo(x1, y1); g.lineTo(x2, y2); g.closePath(); g.fill(); } g.restore();
    // mountain ridges with haze between them
    const ridge = (y0, amp, col, haze, ph) => { g.beginPath(); g.moveTo(-60, H);
      for (let x = -60; x <= W + 60; x += 6) g.lineTo(x, y0 - amp * (.55 * Math.sin(x * .011 + ph) + .28 * Math.sin(x * .031 + ph * 2.3) + .17 * Math.sin(x * .083 + ph * 5.1)) - amp * .1 * R());
      g.lineTo(W + 60, H); g.closePath(); g.fillStyle = col; g.fill(); g.fillStyle = lin(0, y0 - amp, 0, y0 + 46, [[0, 'rgba(255,255,255,0)'], [1, haze]]); g.fill(); };
    ridge(214, 20, '#86b9e6', 'rgba(255,236,206,.55)', 1.2); ridge(226, 22, '#5a94d2', 'rgba(214,234,255,.5)', 3.4); ridge(240, 20, '#3470b6', 'rgba(170,210,245,.42)', .4); ridge(256, 14, '#1f5296', 'rgba(120,180,230,.3)', 5.1);
    // valley floor with field strokes and a river catching the light
    g.fillStyle = lin(0, 256, 0, 300, [[0, '#2a78ad'], [1, '#123f73']]); g.fillRect(-60, 258, W + 120, 90);
    for (let i = 0; i < 260; i++) { const y = rr(260, 300), x = rr(-60, W + 60), l = rr(6, 26) * (1 + (y - 260) / 30); g.strokeStyle = pk(['#5fb0d8', '#1d5f92', '#8fd0ea', '#2f86b8', '#174a80']); g.globalAlpha = rr(.15, .5); g.lineWidth = rr(.6, 1.8); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + rr(-.6, .6)); g.stroke(); }
    g.globalAlpha = .85; g.strokeStyle = lin(200, 0, 420, 0, [[0, 'rgba(255,240,210,0)'], [.5, '#fff1d0'], [1, 'rgba(255,240,210,0)']]); g.lineWidth = 2.2; g.beginPath(); g.moveTo(190, 292); g.bezierCurveTo(260, 276, 300, 284, 350, 270); g.bezierCurveTo(380, 262, 400, 264, 430, 260); g.stroke(); g.globalAlpha = 1;
    // foreground hill
    const hill = () => { g.beginPath(); g.moveTo(-60, 306); g.bezierCurveTo(60, 272, 170, 268, 250, 286); g.bezierCurveTo(330, 304, 420, 318, W + 60, 312); g.lineTo(W + 60, H + 10); g.lineTo(-60, H + 10); g.closePath(); };
    hill(); g.fillStyle = bare ? lin(0, 268, 0, H, [[0, '#2f78ac'], [1, '#1c5590']]) : lin(0, 268, 0, H, [[0, '#0e3350'], [1, '#04101f']]); g.fill();
    for (let i = 0; i < 150; i++) { const x = rr(-50, W + 50), yb = x < 250 ? 306 - 38 * Math.sin(Math.min(1, (x + 60) / 310) * Math.PI / 2) + (x > 170 ? (x - 170) * .22 : 0) : 286 + (x - 250) * .13, y = yb + rr(0, 6), l = rr(6, 15), lean = rr(-3, 5);
      g.fillStyle = R() < .22 && !bare ? pk(['#ffdca0', '#7fd8ea']) : pk(bare ? ['#25649a', '#3a86b8', '#1f5a90'] : ['#0d3350', '#124866', '#0a2942']); g.globalAlpha = rr(.7, 1); g.beginPath(); g.moveTo(x - 1.3, y + 3); g.quadraticCurveTo(x + lean * .3, y - l * .6, x + lean, y - l); g.quadraticCurveTo(x + lean * .5 + 1, y - l * .5, x + 1.3, y + 3); g.closePath(); g.fill(); }
    g.globalAlpha = 1;
    // tiny meadow flowers, then Huli sitting on the hill
    if (bare) for (let i = 0; i < 220; i++) { const x = rr(-50, W + 50), y = rr(290, 342), l = rr(3, 8); g.strokeStyle = pk(['#4a94c4', '#1f5a90', '#3a80b2']); g.globalAlpha = rr(.18, .4); g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-1.5, 2.5), y - l); g.stroke(); }
    for (let i = 0; i < (bare ? 16 : 46); i++) { const x = rr(-40, W + 40), y = rr(292, 336), r = bare ? rr(.8, 1.4) : rr(1, 2.2), c = pk(['#ffffff', '#bfe6ff', '#ffd978', '#8fd0ff']); g.fillStyle = c; g.globalAlpha = bare ? .5 : .9; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * .62, 0, 7); g.fill(); } g.fillStyle = '#ffb347'; g.beginPath(); g.arc(x, y, r * .45, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    if (!bare && HULI.complete && HULI.naturalWidth) { const hh = 168, hw = hh * HULI.naturalWidth / HULI.naturalHeight, hx = 78, hy = 300 - hh;
      g.fillStyle = 'rgba(3,10,24,.45)'; g.beginPath(); g.ellipse(hx + hw * .5, hy + hh - 3, hw * .46, 7, 0, 0, 7); g.fill();
      g.save(); g.shadowColor = 'rgba(255,226,170,.55)'; g.shadowBlur = 10; g.drawImage(HULI, hx, hy, hw, hh); g.restore();
      for (let i = 0; i < 22; i++) { const x = rr(hx + 6, hx + hw - 6), y = hy + hh - 2 + rr(-2, 5), l = rr(6, 13), lean = rr(-3, 4); g.fillStyle = pk(['#0d3350', '#124866', '#0a2942']); g.beginPath(); g.moveTo(x - 1.3, y + 3); g.quadraticCurveTo(x + lean * .3, y - l * .6, x + lean, y - l); g.quadraticCurveTo(x + lean * .5 + 1, y - l * .5, x + 1.3, y + 3); g.closePath(); g.fill(); } }
    // framing branches and leaves, top corners
    const leaves = (cx, cy, rx, ry, n) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, t = Math.sqrt(R()), x = cx + Math.cos(a) * rx * t, y = cy + Math.sin(a) * ry * t, l = rr(5, 11), w = l * rr(.3, .5), edge = t > .72 && y > cy - ry * .2;
        g.save(); g.translate(x, y); g.rotate(rr(0, 3.14)); g.globalAlpha = rr(.75, 1); g.fillStyle = edge ? pk(['#2a8fb0', '#6fd6ea', '#17607e', '#ffdca8']) : pk(['#061a2e', '#0a2a44', '#0d3a56', '#082238']); g.beginPath(); g.ellipse(0, 0, l, w, 0, 0, 7); g.fill(); g.restore(); } g.globalAlpha = 1; };
    g.strokeStyle = '#06182a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(W + 20, 20); g.quadraticCurveTo(410, 34, 372, 62); g.moveTo(-20, 30); g.quadraticCurveTo(40, 30, 78, 52); g.stroke();
    leaves(432, 22, 96, 54, 520); leaves(30, 20, 88, 50, 460); leaves(470, 120, 40, 70, 160);
    // one warm lantern for the touch of red
    g.strokeStyle = '#06182a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(388, 54); g.lineTo(388, 78); g.stroke();
    g.fillStyle = rad(388, 92, 46, [[0, 'rgba(255,170,90,.55)'], [1, 'rgba(255,150,70,0)']]); g.beginPath(); g.arc(388, 92, 46, 0, 7); g.fill();
    g.fillStyle = lin(376, 0, 400, 0, [[0, '#b8331c'], [.5, '#ff8a4a'], [1, '#c9401f']]); g.beginPath(); g.ellipse(388, 92, 11, 14, 0, 0, 7); g.fill();
    g.fillStyle = '#3a1410'; g.fillRect(382, 76, 12, 3); g.fillRect(382, 105, 12, 3); g.strokeStyle = 'rgba(120,30,16,.6)'; g.lineWidth = .8; for (const dx of [-5, 0, 5]) { g.beginPath(); g.ellipse(388, 92, Math.abs(dx) + 1.5, 14, 0, 0, 7); g.stroke(); }
    for (let i = 0; i < (bare ? 0 : 26); i++) { const x = rr(0, W), y = rr(150, 320), r = rr(.6, 1.8); g.fillStyle = rad(x, y, r * 4, [[0, 'rgba(255,236,170,.9)'], [1, 'rgba(255,236,170,0)']]); g.beginPath(); g.arc(x, y, r * 4, 0, 7); g.fill(); }
  }

  const I = {
    shard: '<svg viewBox="0 0 24 24"><path fill="#ffc23d" d="M12 1l2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path fill="#ffe27a" stroke="#ffc23d" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path fill="#ff7a6b" d="M12 21s-8-5.2-8-11.2C4 6.6 6.3 4.5 8.9 4.5c1.4 0 2.5.7 3.1 1.7.6-1 1.7-1.7 3.1-1.7C17.7 4.5 20 6.6 20 9.8 20 15.8 12 21 12 21z"/></svg>',
    flame: '<svg viewBox="0 0 24 24"><path fill="#ff8a3d" d="M12 2c1 4 5 5.500 5 11a5 5 0 01-10 0c0-2 1-3.500 2-4.500.2 1.500 1 2.500 2 2.500C11 8 10.500 5 12 2z"/></svg>',
  };
  root.ART = { CARDS, head, scene, paintScene, I };
})(typeof window !== 'undefined' ? window : globalThis);
