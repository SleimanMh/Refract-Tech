// Refract Tech — end-of-year giveaway (~15.5 s): one business wins a free website. Kept simple: the offer
// with a website building itself, the four steps to enter ticking off one by one, and when the winner is
// announced. The words are up from the first frame; a small mark stays in the corner, no logo outro.
import { bump, clamp, ease, h, look, prog, spring, tw } from './lib.js';
import { C, Headline, Sky } from './ui.js';

const BAR = 4 * 60 / 140, START = .08;
export const DURATION = +(START + 9 * BAR).toFixed(3);              // nine bars at 140 BPM
const T = { win: 3.5, how: 6.0, end: 12.9 };
const STEPS = [['Like', ' this video'], ['Share', ' it to your story'], ['Follow', ' our page'], ['Tag 3 business owners', ' in the comments']];
const STEP_AT = [6.75, 8.05, 9.35, 10.65];                            // when each step is ticked
const CHECK = '<svg viewBox="0 0 84 84"><path d="M26 43l11 11 21-23" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>';

const world = document.getElementById('world'), hud = document.getElementById('hud'), fx = document.getElementById('fx');
const sky = Sky(document.getElementById('sky'));

function build() {
  const at = (x, y) => `translate(${x}px,${y}px) translate(-50%,-50%)`;
  const mk = h('div', 'mk', hud, `<img src="assets/r-mark.png"><span>Refract <b>Tech</b></span>`);
  const pill = h('div', 'gpill', hud, '<i></i>End-of-year giveaway');

  // 1 · the offer, over a website that builds itself
  const offer = Headline(hud, [["We're giving away"], ['a free website.', true]], { align: 'center', y: 470, size: 112, weight: 600, width: 1040 });
  const mock = h('div', 'mock', world, `<div class="mock-bar"><i></i><i></i><i></i><b>your-business.com</b></div>`);
  const BLOCKS = [[40, 104, 300, 40], [40, 164, 420, 26], [40, 204, 360, 26], [40, 262, 180, 56], [40, 350, 210, 150], [275, 350, 210, 150], [510, 350, 210, 150], [500, 104, 220, 214]];
  const blocks = BLOCKS.map(([x, y, w, hh]) => { const b = h('div', 'mk-b', mock); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px' }); return b; });
  const tag = h('div', 'mock-tag', mock, '<i></i>Yours, free');
  // 2 · who builds it
  const who = Headline(hud, [['Built and launched'], ['by Refract, |for free.']], { align: 'center', y: 470, size: 100, weight: 600, width: 1040 });
  // 3 · how to enter
  const how = Headline(hud, [['How to enter']], { align: 'center', y: 330, size: 120, weight: 600, width: 1040, label: '4 simple steps', labelColor: C.coral });
  const steps = STEPS.map(([b, rest], i) => {
    const el = h('div', 'step', hud, `<span class="n"><span class="fill"></span><span class="num">${i + 1}</span>${CHECK}</span><span><b>${b}</b>${rest}</span>`);
    return { el, fill: el.querySelector('.fill'), num: el.querySelector('.num'), tick: el.querySelector('path'), at: STEP_AT[i], y: 700 + i * 220 };
  });
  // 4 · when
  const when = Headline(hud, [['Winner announced'], ['31 December.', true]], { align: 'center', y: 600, size: 120, weight: 600, width: 1040 });
  const domain = h('div', 'domain', hud, `<span class="sheen2"></span><span class="d-t">refract-tech.com</span>`);
  const sheen = domain.querySelector('.sheen2');
  const luck = h('div', 'bio', hud, 'Good luck');

  window.render = t => {
    sky.draw(t, 1, { x: 540, y: 1100, r: 900, a: .34 + .08 * Math.sin(t * 1.3) });
    look(mk, 1);
    look(pill, 1 - prog(t, T.how - .3, T.how), `${at(540, 330)} scale(${(1 + .06 * bump(t, START, START + .3)).toFixed(3)})`);

    // the offer and who builds it, over the mock
    offer.update(t, -.6, T.win - .05);
    who.update(t, T.win + .05, T.how - .1);
    const mIn = spring(t, -.2, 1.3, .7), mOut = ease.inCubic(prog(t, T.how - .35, T.how + .05));
    look(mock, clamp(mIn * 2) * (1 - mOut), `translate(0px,${(1000 + (1 - mIn) * 200 + mOut * 300).toFixed(1)}px) scale(${(.96 + .04 * clamp(mIn) + .05 * bump(t, T.win - .05, T.win + .35)).toFixed(3)})`);
    blocks.forEach((b, i) => {
      const k = ease.outCubic(prog(t, .25 + i * .22, .6 + i * .22));
      b.style.transform = `scaleX(${k.toFixed(3)})`;
      b.classList.toggle('lit', t > T.win + i * .06);
    });
    look(tag, spring(t, T.win + .55, 1.6, .55) > 0 ? clamp(spring(t, T.win + .55, 1.6, .55) * 2) : 0, `scale(${(.6 + .4 * spring(t, T.win + .55, 1.6, .55)).toFixed(3)})`);

    // how to enter: each step lands, then is ticked
    how.update(t, T.how + .05, T.end - .1);
    steps.forEach(s => {
      const k = ease.outExpo(prog(t, s.at - .55, s.at - .05)), e = ease.inCubic(prog(t, T.end - .35, T.end));
      look(s.el, k * (1 - e), `translate(${((1 - k) * 120).toFixed(1)}px,${(s.y - e * 40).toFixed(1)}px)`);
      const f = ease.outBack(prog(t, s.at, s.at + .3));
      s.fill.style.transform = `scale(${f.toFixed(3)})`;
      s.num.style.opacity = (1 - prog(t, s.at, s.at + .12)).toFixed(3);
      s.tick.style.strokeDasharray = '1'; s.tick.style.strokeDashoffset = (1 - ease.outCubic(prog(t, s.at + .1, s.at + .4))).toFixed(3);
      s.el.style.boxShadow = `inset 0 0 0 2px rgba(182,108,250,${(.3 + .5 * bump(t, s.at, s.at + .6)).toFixed(3)})`;
    });

    // when the winner is announced, and where to find us
    when.update(t, T.end + .05, 99);
    const d = spring(t, T.end + .45, 1.4, .62);
    look(domain, clamp(d * 2), `${at(540, 1030)} scale(${(.75 + .25 * d).toFixed(3)})`);
    sheen.style.transform = `translateX(${(-160 + (((t - T.end - .9) % 1.4 + 1.4) % 1.4) / 1.4 * 520).toFixed(1)}%)`;
    look(luck, prog(t, T.end + .9, T.end + 1.2), at(540, 1170));
  };

  window.EVENTS = {
    duration: DURATION, style: 'jersey', start: START,
    clash: [START], slam: [], slash: [], cuts: [T.win, T.how, T.end, DURATION + 1], outro: [DURATION + 1], lock: [DURATION + 1], cta: [T.end],
    item: STEP_AT,
  };
  window.render(0);
}

window.DURATION = DURATION;
window.ready = (async () => {
  await document.fonts.ready;
  build();
  await Promise.all([...document.images].map(i => (i.complete ? i.decode() : new Promise(r => { i.onload = r; i.onerror = r; }).then(() => i.decode())).catch(() => {})));
  window.render(0);
})();
