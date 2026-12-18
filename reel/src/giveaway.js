// Refract Tech — Christmas giveaway: one business wins a free website. Kept simple: the offer over a
// website wrapped as a present, the four steps to enter ticked off one by one, and when the winner is
// announced. A light, Christmassy look (cloud white, drifting brand colour, twinkling lights, snow and
// confetti), timed to the English voice-over by giveaway-times.js, with Lebanese Arabic captions.
// Words from the first frame; no logo outro.
import { bump, clamp, ease, h, look, prog, spring } from './lib.js';

import G from './giveaway-times.js';

export const DURATION = G.dur;
// the music's grid (scripts/giveaway_music.py uses the same formula): ten bars from the first frame
const BAR = Math.min(2.1, Math.max(1.7, (G.dur - .9) / 10)), BEAT = BAR / 4;
// the spoken lines, to place each popping word on the moment it is said
const SAID = { offer: "This Christmas, we're giving away a free website!", who: 'Designed, built and launched by Refract, for one lucky business.', end: 'Winner announced December thirty-first. Good luck!' };
const said = (k, w) => { const [a, b] = G.lines[k], s = SAID[k]; return a + (b - a) * s.toLowerCase().indexOf(w.toLowerCase()) / s.length; };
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
  const orbs = [['113,61,232', .2, .18, 780, .42], ['255,144,107', .85, .32, 720, .44], ['182,108,250', .75, .82, 840, .4], ['235,134,160', .15, .78, 660, .34]];
  // the lights: three swags of wire, a bulb every ~58 px
  const SW = [[-40, 340], [340, 740], [740, 1120]], SAG = 82, BULB = ['#F4C25B', '#E2404F', '#8B5CF0', '#3FB27F', '#FF906B'];
  const wireY = x => { const [a, b] = SW.find(([a, b]) => x >= a && x <= b) || SW[0]; const u = (x - a) / (b - a); return -8 + SAG * 4 * u * (1 - u); };
  const bulbs = []; for (let x = -10, i = 0; x < 1100; x += 58, i++) bulbs.push({ x, i, c: BULB[i % BULB.length], ph: r() * 6.28, sp: 1.6 + r() * 1.6 });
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
        const cx = x * 1080 + Math.sin(t * .7 + i * 1.7) * 130, cy = y * 1920 + Math.cos(t * .55 + i) * 150;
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
        const y = ((b.y + t * b.v * 1.5) % 2120) - 100, x = b.x + Math.sin(t * b.f * 1.5 + b.rot) * b.sway;
        g.save(); g.translate(x, y); g.rotate(b.rot + t * b.spin); g.globalAlpha = .85; g.fillStyle = b.c;
        if (b.round) { g.beginPath(); g.arc(0, 0, b.hh * .6, 0, 6.29); g.fill(); } else g.fillRect(-b.w / 2, -b.hh / 2, b.w, b.hh * Math.abs(Math.cos(t * b.f * 2 + b.rot)) + 2);
        g.restore();
      });
      // the lights
      g.strokeStyle = '#2B2950'; g.lineWidth = 3; g.beginPath();
      for (let x = -40; x <= 1120; x += 6) x === -40 ? g.moveTo(x, wireY(x)) : g.lineTo(x, wireY(x));
      g.stroke();
      bulbs.forEach(b => {
        const y = wireY(b.x) + 6, on = Math.max(.35 + .25 * Math.sin(t * b.sp + b.ph), Math.exp(-(((t / BEAT - (b.i % 4) + 400) % 4)) * 3));   // twinkle, and a chase on the beat
        const gl = g.createRadialGradient(b.x, y + 16, 0, b.x, y + 16, 46); gl.addColorStop(0, b.c + 'AA'); gl.addColorStop(1, b.c + '00');
        g.globalAlpha = on; g.fillStyle = gl; g.fillRect(b.x - 46, y - 30, 92, 92); g.globalAlpha = 1;
        g.fillStyle = '#2B2950'; g.fillRect(b.x - 5, y - 2, 10, 9);
        g.fillStyle = b.c; g.beginPath(); g.ellipse(b.x, y + 17, 9, 13, 0, 0, 6.29); g.fill();
        g.globalAlpha = .5 + .5 * on; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(b.x - 3, y + 13, 2.5, 4.5, 0, 0, 6.29); g.fill(); g.globalAlpha = 1;
      });
    },
  };
}

/** Words that pop in one at a time: [[text, at, {size, g}]...] per row. */
function Pop(parent, rows, y) {
  const el = h('div', 'pop', parent); el.style.top = y + 'px';
  const words = [];
  rows.forEach(row => {
    const line = h('div', '', el);
    line.style.fontSize = Math.max(...row.map(([, , o = {}]) => o.size || 28)) + 'px';      // each row as tall as its biggest word
    row.forEach(([text, at, o = {}]) => {
      const w = h('span', 'w' + (o.g ? ' g' : '') + (o.lbl ? ' plbl' : ''), line, text);
      if (o.size) w.style.fontSize = o.size + 'px';
      words.push({ w, at, rot: o.rot ?? ((words.length % 2 ? 1 : -1) * 7) });
    });
  });
  return {
    el,
    update(t, tout, pulse) {
      const out = ease.inCubic(prog(t, tout - .12, tout));
      words.forEach(({ w, at, rot }) => {
        const k = spring(t, at, 2.6, .42), seen = prog(t, at, at + .05);
        look(w, seen * (1 - out), `translateY(${((1 - k) * 50 - out * 40).toFixed(1)}px) rotate(${((1 - k) * rot).toFixed(2)}deg) scale(${Math.max(0, .25 + .75 * k + .035 * pulse * seen - .2 * out).toFixed(3)})`);
      });
    },
  };
}

/** Confetti bursts, worked out from t alone so every frame renders the same. */
function Bursts(canvas) {
  const g = canvas.getContext('2d'); let sd = 99; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const COLS = ['#713DE8', '#B66CFA', '#FF906B', '#F4C25B', '#E2404F', '#3FB27F', '#8B5CF0'];
  const parts = [];
  const add = (t0, x, y, n, sp, dir = -Math.PI / 2, spread = Math.PI * 2, life = 1.6) => {
    for (let i = 0; i < n; i++) {
      const a = dir + (r() - .5) * spread, v = sp * (.45 + r() * .75);
      parts.push({ t0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: COLS[(r() * COLS.length) | 0], w: 12 + r() * 14, hh: 7 + r() * 9, rot: r() * 6.28, spin: (r() - .5) * 18, round: r() < .3, life: life * (.7 + r() * .5), drag: 1.6 + r() });
    }
  };
  return {
    add,
    draw(t) {
      g.clearRect(0, 0, 1080, 1920);
      parts.forEach(p => {
        const d = t - p.t0; if (d < 0 || d > p.life) return;
        const k = (1 - Math.exp(-p.drag * d)) / p.drag;                         // drag on the launch speed, gravity after
        const x = p.x + p.vx * k, y = p.y + p.vy * k + 900 * d * d * .5;
        g.save(); g.translate(x, y); g.rotate(p.rot + p.spin * d); g.globalAlpha = 1 - clamp((d - p.life * .7) / (p.life * .3));
        g.fillStyle = p.c;
        if (p.round) { g.beginPath(); g.arc(0, 0, p.hh * .6, 0, 6.29); g.fill(); } else g.fillRect(-p.w / 2, -p.hh / 2, p.w, p.hh * Math.abs(Math.cos(d * 9 + p.rot)) + 2);
        g.restore();
      });
    },
  };
}

function build() {
  const bg = Festive(document.getElementById('sky'));
  const fx = document.getElementById('fx');
  const at = (x, y) => `translate(${x}px,${y}px) translate(-50%,-50%)`;
  const sweep = h('div', '', fx); sweep.id = 'sweep';
  const pc = h('canvas', '', fx); pc.id = 'parts'; pc.width = 1080; pc.height = 1920;
  const bursts = Bursts(pc);
  const mk = h('div', 'mk', fx, `<img src="assets/r-mark.png"><span>Refract <b>Tech</b></span>`);
  const cap = h('div', 'cap', fx);
  const capLines = Object.entries(G.lines).map(([k, [a, b]]) => ({ a, b, text: AR[k] }));
  let capNow = null;
  const [oA, oB] = G.offer, [wA, wB] = G.who, [hA, hB] = G.how, E = G.end;
  const CUTS = [wA, hA, E];

  // 1 · the offer: the present bounces in, the words pop, FREE lands big
  const pill = h('div', 'gpill', hud, '<i></i>Christmas giveaway');
  const fr = said('offer', 'free');
  const offer = Pop(hud, [[["We're", -.8, { size: 102 }], ['giving', -.74, { size: 102 }], ['away', -.68, { size: 102 }]],
    [['a', fr - .22, { size: 92 }], ['FREE', fr, { size: 180, g: 1, rot: -12 }], ['website.', said('offer', 'website'), { size: 92 }]]], 400);
  const mock = h('div', 'mock', world, `<div class="mock-bar"><i></i><i></i><i></i><b>your-business.com</b></div>`);
  const BLOCKS = [[40, 104, 300, 40], [40, 164, 420, 26], [40, 204, 360, 26], [40, 262, 180, 56], [40, 350, 210, 150], [275, 350, 210, 150], [510, 350, 210, 150], [500, 104, 220, 214]];
  const blocks = BLOCKS.map(([x, y, w, hh]) => { const b = h('div', 'mk-b lit', mock); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' }); return b; });
  const tag = h('div', 'mock-tag', mock, '<i></i>Yours, free');
  const ribV = h('div', 'rib v', mock), ribH = h('div', 'rib h', mock);
  mock.insertAdjacentHTML('beforeend', BOW); const bow = mock.querySelector('.bow');
  bursts.add(fr, 540, 640, 70, 1500);

  // 2 · who: the present bursts open, the words stamp one per beat
  bursts.add(wA, 540, 1070, 120, 2000); bursts.add(wA, 540, 1070, 40, 1200, -Math.PI / 2, .9, 2);
  const STAMPS = [['Designed.', said('who', 'designed')], ['Built.', said('who', 'built')], ['Launched.', said('who', 'launched')]].map(([w, a]) => {
    const p = Pop(hud, [[[w, a, { size: 150, rot: 0 }]]], 430); return { p, a };
  });
  const by = said('who', 'by refract');
  const who = Pop(hud, [[['by', by, { size: 104 }], ['Refract,', by + .12, { size: 104 }]], [['for', by + .5, { size: 104, g: 1 }], ['free.', by + .62, { size: 104, g: 1 }]]], 370);

  // 3 · how to enter: the title slams, the cards fly in, every tick fires confetti
  const how = Pop(hud, [[['How', hA, { size: 124, rot: -6 }], ['to', hA + .06, { size: 124 }], ['enter', hA + .12, { size: 124, rot: 6 }]]], 300);
  const howL = Pop(hud, [[['4 simple steps', hA + .2, { lbl: 1, rot: 0 }]]], 455);
  const steps = STEPS.map(([b, rest], i) => {
    const el = h('div', 'step', hud, `<span class="n"><span class="fill"></span><span class="num">${i + 1}</span>${CHECK}</span><span><b>${b}</b>${rest}</span>`);
    return { el, fill: el.querySelector('.fill'), num: el.querySelector('.num'), tick: el.querySelector('path'), at: G.steps[i], y: 0, side: i % 2 ? 1 : -1 };
  });
  steps.reduce((y, s) => { s.y = y; return y + s.el.offsetHeight + 36; }, 640);
  steps.forEach(s => bursts.add(s.at + .4, 110 + 36 + 42, s.y + s.el.offsetHeight / 2, 34, 1100));

  // 4 · the winner: a calendar page for 31 December drops in, confetti cannons, the site
  const when = Pop(hud, [[['Winner', E + .02, { size: 118, rot: -8 }], ['announced', E + .12, { size: 118, rot: 8 }]]], 330);
  const cal = h('div', 'cal', hud, '<div class="m">DEC</div><div class="d">31</div>');
  const calAt = said('end', 'december') - .1;
  bursts.add(E + .02, 0, 1900, 70, 2600, -Math.PI / 2 + .5, .5, 2.2); bursts.add(E + .02, 1080, 1900, 70, 2600, -Math.PI / 2 - .5, .5, 2.2);
  bursts.add(calAt + .15, 540, 760, 60, 1500);
  const domain = h('div', 'domain', hud, `<span class="sheen2"></span><span class="d-t">refract-tech.com</span>`);
  const sheen = domain.querySelector('.sheen2');
  const gl = said('end', 'good luck');
  const luck = Pop(hud, [[['Good', gl, { size: 64, rot: -8 }], ['luck!', gl + .12, { size: 64, g: 1, rot: 8 }]]], 1205);
  bursts.add(gl + .1, 540, 1250, 40, 1200);

  window.render = t => {
    bg.draw(t); bursts.draw(t);
    // the camera: a punch on every kick, a harder hit and a shake on every scene change, a slow push in between
    const beat = Math.exp(-(((t % BEAT) + BEAT) % BEAT) * 9);
    const hit = CUTS.reduce((m, c) => m + (t >= c ? Math.exp(-(t - c) * 7) : 0), 0) + (t < 1 ? Math.exp(-t * 7) * .6 : 0);
    const sx = hit * 14 * Math.sin(t * 71), sy = hit * 10 * Math.cos(t * 59);
    const cam = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) scale(${(1 + .016 * beat + .07 * hit).toFixed(4)}) rotate(${(hit * 1.2 * Math.sin(t * 37)).toFixed(2)}deg)`;
    hud.style.transformOrigin = world.style.transformOrigin = '540px 960px';
    hud.style.transform = world.style.transform = cam;
    // the colour sweep that carries each scene change
    const sw = CUTS.find(c => t > c - .2 && t < c + .2);
    if (sw !== undefined) { const u = (t - (sw - .2)) / .4; look(sweep, 1, `translateX(${(-1500 + ease.inOutCubic(u) * 3100).toFixed(0)}px) skewX(-14deg)`); } else look(sweep, 0);
    look(mk, 1);

    look(pill, t < hA ? 1 : 0, `${at(540, 250)} translateY(${(-(1 - spring(t, -.25, 2.2, .45)) * 200).toFixed(1)}px) scale(${(1 + .05 * beat).toFixed(3)})`);
    offer.update(t, wA, beat);
    // the present: bounces in, shakes on every beat, bursts open as it becomes theirs
    const mIn = spring(t, -.25, 2, .45), mOut = ease.inExpo(prog(t, hA - .25, hA));
    const shake = t < wA ? Math.sin(t * 40) * 3 * beat : 0;
    look(mock, clamp(mIn * 3) * (1 - mOut), `translate(${(-mOut * 1300).toFixed(0)}px,${(800 + (1 - mIn) * 500).toFixed(1)}px) rotate(${(shake - mOut * 20).toFixed(2)}deg) scale(${(.94 + .06 * mIn + .03 * beat * (t < wA) + .12 * bump(t, wA - .06, wA + .3)).toFixed(3)})`, mOut * 20);
    blocks.forEach((b, i) => { const k = spring(t, wA + .1 + i * BEAT / 2, 3, .45); b.style.transform = t < wA ? `scale(${ease.outCubic(prog(t, .1 + i * .1, .4 + i * .1)).toFixed(3)})` : `scale(${(.3 + .7 * k).toFixed(3)})`; b.classList.toggle('lit', t > wA); });
    const un = prog(t, wA - .05, wA + .2);
    ribV.style.transform = `scaleY(${(1 - ease.outCubic(un)).toFixed(3)})`; ribH.style.transform = `scaleX(${(1 - ease.outCubic(un)).toFixed(3)})`;
    const fly = ease.inCubic(prog(t, wA - .05, wA + .45));
    look(bow, 1 - prog(t, wA + .25, wA + .45), `translate(${(fly * 260).toFixed(0)}px,${(-fly * 900).toFixed(0)}px) rotate(${(fly * 280 + 6 * Math.sin(t * 9) * beat).toFixed(1)}deg) scale(${(1 + .12 * beat + .4 * fly).toFixed(3)})`);
    const tk = spring(t, wA + .9, 2.4, .4);
    look(tag, clamp(tk * 2), `scale(${(.4 + .6 * tk + .05 * beat).toFixed(3)}) rotate(${((1 - tk) * -14).toFixed(2)}deg)`);

    STAMPS.forEach(({ p, a }, i) => p.update(t, i < 2 ? STAMPS[i + 1].a : by, beat));
    who.update(t, hA, beat);

    how.update(t, E, beat); howL.update(t, E, beat);
    steps.forEach(s => {
      const k = spring(t, s.at - .4, 2.2, .5), e = ease.inExpo(prog(t, E - .25, E)), pop = bump(t, s.at + .35, s.at + .7);
      look(s.el, clamp(k * 3) * (1 - e), `translate(${(s.side * (1 - k) * 900).toFixed(1)}px,${(s.y + e * 300).toFixed(1)}px) rotate(${(s.side * (1 - k) * 12).toFixed(2)}deg) scale(${(1 + .06 * pop + .012 * beat).toFixed(3)})`, e * 10);
      s.fill.style.transform = `scale(${ease.outBack(prog(t, s.at + .35, s.at + .6)).toFixed(3)})`;
      s.num.style.opacity = (1 - prog(t, s.at + .35, s.at + .45)).toFixed(3);
      s.tick.style.strokeDasharray = '1'; s.tick.style.strokeDashoffset = (1 - ease.outCubic(prog(t, s.at + .42, s.at + .65))).toFixed(3);
    });

    when.update(t, 99, beat);
    const c = spring(t, calAt, 1.8, .38);
    look(cal, prog(t, calAt, calAt + .05), `${at(540, 760)} translateY(${((1 - c) * -900).toFixed(0)}px) rotate(${((1 - c) * 25 + 3 * Math.sin(t * 2.4)).toFixed(2)}deg) scale(${(1 + .04 * beat).toFixed(3)})`);
    const d = spring(t, calAt + .7, 2, .42);
    look(domain, clamp(d * 3), `${at(540, 1080)} scale(${(.4 + .6 * d + .03 * beat).toFixed(3)})`);
    sheen.style.transform = `translateX(${(-160 + (((t - E - .9) % 1.1 + 1.1) % 1.1) / 1.1 * 520).toFixed(1)}%)`;
    luck.update(t, 99, beat);

    // the Arabic caption of the line being spoken (it stays up through the short pauses between lines)
    const ln = capLines.filter(l => t >= l.a - .08 && t <= l.b + .45).pop();
    if (ln) { if (capNow !== ln) { cap.textContent = ln.text; capNow = ln; } }
    const ci = ln ? spring(t, ln.a - .08, 2.6, .55) : 0, co = ln ? prog(t, ln.b + .3, ln.b + .45) : 1;
    const nextGap = ln && capLines.some(l => l.a > ln.b && l.a - ln.b < .6);
    look(cap, ln ? clamp(ci * 2) * (nextGap ? 1 : 1 - co) : 0, `translate(-50%,-50%) scale(${(.85 + .15 * ci).toFixed(3)})`);
  };

  window.EVENTS = { duration: DURATION, ticks: G.steps.map(s => s + .35), cuts: CUTS, cta: [E], free: [fr] };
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
