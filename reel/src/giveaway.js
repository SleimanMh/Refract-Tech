// Refract Tech — Christmas giveaway: one business wins a free website. Kept simple: the offer over a
// website wrapped as a present, the four steps to enter ticked off one by one, and when the winner is
// announced. A light, Christmassy look (cloud white, drifting brand colour, twinkling lights, snow and
// confetti), timed to the English voice-over by giveaway-times.js, with Lebanese Arabic captions.
// Words from the first frame; no logo outro.
import { bump, clamp, ease, h, look, prog, spring } from './lib.js';
import { C, Headline } from './ui.js';
import G from './giveaway-times.js';

export const DURATION = G.dur;
const STEPS = [['Like', ' this video'], ['Share', ' it with friends and business owners'], ['Follow', ' our page'], ['Tag 3 friends or business owners', ' in the comments']];
// Lebanese Arabic captions, one per voice-over line
const AR = {
  offer: 'بمناسبة الميلاد، رح نهدي موقع إلكتروني ببلاش!',
  who: 'ريفراكت بتصمّمو، بتبنيه وبتطلقو… لمصلحة وحدة محظوظة.',
  how: 'هيك فيك تشارك:',
  s1: 'عمول لايك للفيديو.',
  s2: 'شيرو مع رفقاتك وأصحاب المصالح يلّي بتعرفن.',
  s3: 'عمول فولو لصفحتنا.',
  s4: 'وعمول تاغ لـ 3 منن بالكومنتات.',
  end: 'منعلن الرابح بـ 31 كانون الأول. بالتوفيق!',
};
const BOW = `<svg class="bow" viewBox="0 0 230 150"><defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A7A"/><stop offset="1" stop-color="#C8303F"/></linearGradient></defs>
  <path d="M115 70 C 70 10, 10 15, 20 60 C 28 100, 80 95, 115 70 Z" fill="url(#bw)" stroke="#F4C25B" stroke-width="4"/>
  <path d="M115 70 C 160 10, 220 15, 210 60 C 202 100, 150 95, 115 70 Z" fill="url(#bw)" stroke="#F4C25B" stroke-width="4"/>
  <path d="M108 78 L 80 145 L 100 136 L 110 148 Z M122 78 L 150 145 L 130 136 L 120 148 Z" fill="#C8303F" stroke="#F4C25B" stroke-width="3"/>
  <rect x="97" y="52" width="36" height="36" rx="10" fill="#E2404F" stroke="#F4C25B" stroke-width="4"/></svg>`;
const CHECK = '<svg viewBox="0 0 84 84"><path d="M26 43l11 11 21-23" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>';

const world = document.getElementById('world'), hud = document.getElementById('hud');

/** The background: cloud white, four soft pools of brand colour drifting, a faint dot grid, a string of twinkling
 *  Christmas lights across the top, snowflakes and confetti falling. */
function Festive(canvas) {
  const g = canvas.getContext('2d');
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const COLS = ['#713DE8', '#B66CFA', '#FF906B', '#EB86A0', '#8B5CF0', '#FFC2A8'];
  const bits = Array.from({ length: 44 }, (_, i) => ({ x: r() * 1080, y: r() * 2100, v: 50 + r() * 90, w: 10 + r() * 14, hh: 6 + r() * 10, c: COLS[i % COLS.length], rot: r() * 6.28, spin: (r() - .5) * 5, sway: 10 + r() * 30, f: .5 + r() * 1.2, round: r() < .3 }));
  const flakes = Array.from({ length: 34 }, () => ({ x: r() * 1080, y: r() * 2100, v: 35 + r() * 55, size: 11 + r() * 20, rot: r() * 6.28, spin: (r() - .5) * .8, sway: 15 + r() * 35, f: .3 + r() * .6, a: .3 + r() * .35 }));
  const orbs = [['113,61,232', .2, .18, 760, .32], ['255,144,107', .85, .32, 700, .34], ['182,108,250', .75, .82, 820, .3], ['235,134,160', .15, .78, 640, .24]];
  // the lights: three swags of wire, a bulb every ~58 px
  const SW = [[-40, 340], [340, 740], [740, 1120]], SAG = 82, BULB = ['#F4C25B', '#E2404F', '#8B5CF0', '#3FB27F', '#FF906B'];
  const wireY = x => { const [a, b] = SW.find(([a, b]) => x >= a && x <= b) || SW[0]; const u = (x - a) / (b - a); return -8 + SAG * 4 * u * (1 - u); };
  const bulbs = []; for (let x = -10, i = 0; x < 1100; x += 58, i++) bulbs.push({ x, c: BULB[i % BULB.length], ph: r() * 6.28, sp: 1.6 + r() * 1.6 });
  const flake = (size) => {
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3); g.moveTo(0, 0); g.lineTo(0, -size);
      g.moveTo(0, -size * .55); g.lineTo(-size * .22, -size * .75); g.moveTo(0, -size * .55); g.lineTo(size * .22, -size * .75);
    }
    g.stroke();
  };
  return {
    draw(t) {
      g.fillStyle = '#F7F4FF'; g.fillRect(0, 0, 1080, 1920);
      orbs.forEach(([c, x, y, rad, a], i) => {
        const cx = x * 1080 + Math.sin(t * .35 + i * 1.7) * 90, cy = y * 1920 + Math.cos(t * .28 + i) * 110;
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      });
      g.fillStyle = 'rgba(17,17,43,.07)';
      for (let y = 27; y < 1920; y += 54) for (let x = 27; x < 1080; x += 54) g.fillRect(x - 1.5, y - 1.5, 3, 3);
      g.lineCap = 'round';
      flakes.forEach(f => {
        const y = ((f.y + t * f.v) % 2120) - 100, x = f.x + Math.sin(t * f.f + f.rot) * f.sway;
        g.save(); g.translate(x, y); g.rotate(f.rot + t * f.spin); g.strokeStyle = `rgba(113,61,232,${f.a})`; g.lineWidth = Math.max(2, f.size / 9); flake(f.size); g.restore();
      });
      bits.forEach(b => {
        const y = ((b.y + t * b.v) % 2120) - 100, x = b.x + Math.sin(t * b.f + b.rot) * b.sway;
        g.save(); g.translate(x, y); g.rotate(b.rot + t * b.spin); g.globalAlpha = .85; g.fillStyle = b.c;
        if (b.round) { g.beginPath(); g.arc(0, 0, b.hh * .6, 0, 6.29); g.fill(); } else g.fillRect(-b.w / 2, -b.hh / 2, b.w, b.hh * Math.abs(Math.cos(t * b.f * 2 + b.rot)) + 2);
        g.restore();
      });
      // the lights
      g.strokeStyle = '#2B2950'; g.lineWidth = 3; g.beginPath();
      for (let x = -40; x <= 1120; x += 6) x === -40 ? g.moveTo(x, wireY(x)) : g.lineTo(x, wireY(x));
      g.stroke();
      bulbs.forEach(b => {
        const y = wireY(b.x) + 6, on = .55 + .45 * Math.sin(t * b.sp + b.ph);
        const gl = g.createRadialGradient(b.x, y + 16, 0, b.x, y + 16, 46); gl.addColorStop(0, b.c + 'AA'); gl.addColorStop(1, b.c + '00');
        g.globalAlpha = on; g.fillStyle = gl; g.fillRect(b.x - 46, y - 30, 92, 92); g.globalAlpha = 1;
        g.fillStyle = '#2B2950'; g.fillRect(b.x - 5, y - 2, 10, 9);
        g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, y + 17, 9, 13, 0, 0, 6.29); g.fill();
        g.globalAlpha = .5 + .5 * on; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(b.x - 3, y + 13, 2.5, 4.5, 0, 0, 6.29); g.fill(); g.globalAlpha = 1;
      });
    },
  };
}

function build() {
  const bg = Festive(document.getElementById('sky'));
  const at = (x, y) => `translate(${x}px,${y}px) translate(-50%,-50%)`;
  const mk = h('div', 'mk', hud, `<img src="assets/r-mark.png"><span>Refract <b>Tech</b></span>`);
  const pill = h('div', 'gpill', hud, '<i></i>Christmas giveaway');

  // 1 · the offer, over a website that builds itself
  const offer = Headline(hud, [["We're giving away"], ['a free website.', true]], { align: 'center', y: 470, size: 112, weight: 700, width: 1040 });
  const mock = h('div', 'mock', world, `<div class="mock-bar"><i></i><i></i><i></i><b>your-business.com</b></div>`);
  const BLOCKS = [[40, 104, 300, 40], [40, 164, 420, 26], [40, 204, 360, 26], [40, 262, 180, 56], [40, 350, 210, 150], [275, 350, 210, 150], [510, 350, 210, 150], [500, 104, 220, 214]];
  const blocks = BLOCKS.map(([x, y, w, hh]) => { const b = h('div', 'mk-b', mock); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' }); return b; });
  const tag = h('div', 'mock-tag', mock, '<i></i>Yours, free');
  const ribV = h('div', 'rib v', mock), ribH = h('div', 'rib h', mock);
  mock.insertAdjacentHTML('beforeend', BOW); const bow = mock.querySelector('.bow');
  const cap = h('div', 'cap', hud);
  const capLines = Object.entries(G.lines).map(([k, [a, b]]) => ({ a, b, text: AR[k] }));
  let capNow = null;
  // 2 · who builds it
  const who = Headline(hud, [['Built and launched'], ['by Refract, |for free.']], { align: 'center', y: 470, size: 100, weight: 700, width: 1040 });
  // 3 · how to enter
  const how = Headline(hud, [['How to enter']], { align: 'center', y: 330, size: 120, weight: 700, width: 1040, label: '4 simple steps', labelColor: C.coral });
  const steps = STEPS.map(([b, rest], i) => {
    const el = h('div', 'step', hud, `<span class="n"><span class="fill"></span><span class="num">${i + 1}</span>${CHECK}</span><span><b>${b}</b>${rest}</span>`);
    return { el, fill: el.querySelector('.fill'), num: el.querySelector('.num'), tick: el.querySelector('path'), at: G.steps[i], y: 0 };
  });
  // stacked by their real heights, so a card that wraps to two lines keeps the gaps even
  steps.reduce((y, s) => { s.y = y; return y + s.el.offsetHeight + 36; }, 640);
  // 4 · when
  const when = Headline(hud, [['Winner announced'], ['31 December.', true]], { align: 'center', y: 600, size: 120, weight: 700, width: 1040 });
  const domain = h('div', 'domain', hud, `<span class="sheen2"></span><span class="d-t">refract-tech.com</span>`);
  const sheen = domain.querySelector('.sheen2');
  const luck = h('div', 'bio', hud, 'Good luck');
  const [oA, oB] = G.offer, [wA, wB] = G.who, [hA, hB] = G.how, E = G.end;

  window.render = t => {
    bg.draw(t);
    look(mk, 1);
    look(pill, 1 - prog(t, hA - .3, hA), `${at(540, 330)} scale(${(1 + .06 * bump(t, .05, .35)).toFixed(3)})`);

    offer.update(t, oA - .6, oB);
    who.update(t, wA, wB);
    const mIn = spring(t, -.2, 1.3, .7), mOut = ease.inCubic(prog(t, wB - .3, wB + .1));
    look(mock, clamp(mIn * 2) * (1 - mOut), `translate(0px,${(800 + (1 - mIn) * 200 + mOut * 300).toFixed(1)}px) scale(${(.96 + .04 * clamp(mIn) + .05 * bump(t, wA - .05, wA + .35)).toFixed(3)})`);
    blocks.forEach((b, i) => {
      b.style.transform = `scaleX(${ease.outCubic(prog(t, .25 + i * .2, .6 + i * .2)).toFixed(3)})`;
      b.classList.toggle('lit', t > wA + i * .06);
    });
    // untie the present as it becomes theirs
    const un = ease.inOutCubic(prog(t, wA - .15, wA + .35));
    ribV.style.transform = `scaleY(${(1 - un).toFixed(3)})`; ribH.style.transform = `scaleX(${(1 - un).toFixed(3)})`;
    look(bow, 1 - ease.inCubic(prog(t, wA - .2, wA + .2)), `translateY(${(-60 * ease.inCubic(prog(t, wA - .2, wA + .2))).toFixed(1)}px) scale(${(1 + .03 * Math.sin(t * 3) + .25 * prog(t, wA - .2, wA + .2) + .08 * bump(t, .05, .4)).toFixed(3)}) rotate(${(4 * Math.sin(t * 2.2)).toFixed(2)}deg)`);
    const tk = spring(t, wA + .55, 1.6, .55);
    look(tag, clamp(tk * 2), `scale(${(.6 + .4 * tk).toFixed(3)})`);

    how.update(t, hA, hB);
    steps.forEach(s => {
      const k = ease.outExpo(prog(t, s.at - .45, s.at)), e = ease.inCubic(prog(t, hB - .3, hB + .05));
      look(s.el, k * (1 - e), `translate(${((1 - k) * 120).toFixed(1)}px,${(s.y - e * 40).toFixed(1)}px)`);
      s.fill.style.transform = `scale(${ease.outBack(prog(t, s.at + .35, s.at + .65)).toFixed(3)})`;
      s.num.style.opacity = (1 - prog(t, s.at + .35, s.at + .47)).toFixed(3);
      s.tick.style.strokeDasharray = '1'; s.tick.style.strokeDashoffset = (1 - ease.outCubic(prog(t, s.at + .45, s.at + .75))).toFixed(3);
    });

    when.update(t, E, 99);
    const d = spring(t, E + .45, 1.4, .62);
    look(domain, clamp(d * 2), `${at(540, 1030)} scale(${(.75 + .25 * d).toFixed(3)})`);
    sheen.style.transform = `translateX(${(-160 + (((t - E - .9) % 1.4 + 1.4) % 1.4) / 1.4 * 520).toFixed(1)}%)`;
    look(luck, prog(t, E + .9, E + 1.2), at(540, 1170));

    // the Arabic caption of the line being spoken (it stays up through the short pauses between lines)
    const ln = capLines.filter(l => t >= l.a - .08 && t <= l.b + .45).pop();
    if (ln) { if (capNow !== ln) { cap.textContent = ln.text; capNow = ln; } }
    const ci = ln ? ease.outCubic(prog(t, ln.a - .08, ln.a + .1)) : 0, co = ln ? prog(t, ln.b + .3, ln.b + .45) : 1;
    const nextGap = ln && capLines.some(l => l.a > ln.b && l.a - ln.b < .6);       // runs straight into the next line: no fade
    look(cap, ln ? ci * (nextGap ? 1 : 1 - co) : 0, `translate(-50%,-50%) translateY(${((1 - ci) * 16).toFixed(1)}px)`);
  };

  window.EVENTS = { duration: DURATION, ticks: G.steps.map(s => s + .35), cuts: [G.who[0], G.how[0], G.end], cta: [G.end] };
  window.render(0);
}

window.DURATION = DURATION;
window.ready = (async () => {
  await document.fonts.ready;
  await Promise.all(['500', '600'].map(w => document.fonts.load(`${w} 46px "IBM Plex Sans Arabic"`, 'اب')));
  build();
  await Promise.all([...document.images].map(i => (i.complete ? i.decode() : new Promise(r => { i.onload = r; i.onerror = r; }).then(() => i.decode())).catch(() => {})));
  window.render(0);
})();
