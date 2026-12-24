// The title: the cabinet with the name cut into brass, Audrey with her glass, Mia, Wick; buttons on the desk.
import { h, disc, plaque, placeBox } from '../ui.js';
import { makeStage, figure } from './common.js';
import { titleLayout } from '../art/rooms.js';
import { kind } from '../logic/layout.js';
import { CHAPTER } from '../logic/data.js';
import { text } from '../logic/story.js';
import { createAtmosphere } from '../art/atmosphere.js';
import { drawerState } from './cabinet.js';
import { RIBBON, CHAPTERS } from '../logic/data.js';

export function placeName(save) {
  const cur = save.current;
  const d = (cur && cur.puzzle !== 'table' ? null : null) || save.place?.drawer;
  const id = cur ? (cur.puzzle === 'table' ? null : cur.puzzle.split('-')[0]) : d;
  const ch = id && CHAPTER[id];
  if (cur?.puzzle === 'table' || (!cur && save.place?.scene === 'table')) return 'The Sorting Table';
  return ch ? `Drawer ${ch.no}, ${ch.name}` : 'The Cabinet';
}

export function mount(ctx) {
  const { vp } = ctx;
  const k = kind(vp);
  const land = k === 'land'; const phone = k === 'phone'; const short = k === 'short';
  const { el, ready } = makeStage(ctx, 'title');
  const save = ctx.save;
  const L = titleLayout(vp.w, vp.h, vp.w > vp.h);
  const atm = createAtmosphere(el, 'little', vp);
  const figs = [];
  // the cabinet shows what she has done: a finished drawer stands ajar with warm light, a started one is pulled out a little
  CHAPTERS.forEach((c, i) => {
    const st = drawerState(save, c.id);
    if (st === 'shut') return;
    const r = L.drawers[i];
    const d = h('div', `dfront ${st === 'open' ? 'ajar lit' : 'ajar'} end`, { 'aria-hidden': 'true' });
    placeBox(d, r.x, r.y, r.w, r.h);
    d.style.setProperty('--ribbon', RIBBON[c.ribbon]);
    d.innerHTML = `${st === 'open' ? '<span class="peek"><i></i><i></i><i></i></span>' : ''}<span class="tab-holder"><i class="enamel"></i></span><span class="handle"></span>`;
    d.style.pointerEvents = 'none'; d.style.zIndex = '1';
    el.appendChild(d);
  });

  // people and Wick
  // the heroine is the biggest thing on the title after the cabinet: a third of the height or more at every size
  const audH = short ? Math.round(vp.h * 0.64) : land ? Math.round(vp.h * 0.46) : phone ? 232 : Math.round(vp.h * 0.36);
  const dy = (short ? 0.82 : vp.w > vp.h ? 0.8 : phone ? 0.66 : 0.78) * vp.h;
  const fy = land || phone || short ? dy : dy - 96; // portrait: the girls stand clear of the buttons
  const audX = short ? vp.w * 0.77 - audH * 0.3 : land ? vp.w * 0.74 : vp.w * 0.5 - audH * 0.3;
  const aud = figure(el, 'audrey', { pose: 'showing', height: audH, x: audX, y: fy - audH + 22, z: 4 });
  const mia = figure(el, 'mia', { look: 1, pose: 'curious', height: Math.round(audH * 0.9), x: short ? vp.w * 0.77 - audH * 0.78 : land ? vp.w * 0.63 : vp.w * 0.5 - audH * 0.78, y: fy - audH * 0.9 + 22, z: 3 });
  const wickH = phone ? 96 : short ? 84 : land ? 112 : 110;
  const wick = figure(el, 'wick', { pose: 'idle', height: wickH, x: short ? L.cab.x + L.cab.w - wickH * 0.8 - 6 : land ? L.cab.x + L.cab.w - wickH * 0.8 - 8 : vp.w / 2 - wickH * 0.4, y: short ? L.cab.y - wickH + 4 : L.plate.y - 8 - wickH + 6, z: 2 });
  figs.push(aud, mia, wick);
  for (const f of [aud, mia]) { const hh = parseFloat(f.el.querySelector('svg').getAttribute('height')); const cut = parseFloat(f.el.style.top) + hh - (fy - 6); if (cut > 0) f.el.style.clipPath = `inset(-60px -60px ${Math.round(cut)}px -60px)`; }

  // buttons on the desk
  const row = h('div', 'title-buttons');
  el.appendChild(row);
  if (save.hasSave) {
    row.appendChild(plaque({ name: 'continue', glyph: 'look', label: 'CONTINUE', sub: placeName(save), w: phone ? 310 : short ? 268 : 320, hgt: phone ? 84 : short ? 68 : 96, onPress: () => { ctx.sound.play('tick'); continueGame(); } }));
    row.appendChild(plaque({ name: 'newGame', glyph: 'clear', label: 'NEW GAME', w: phone ? 310 : short ? 188 : 252, hgt: phone ? 64 : short ? 68 : 84, tone: 'brass', onPress: () => { ctx.sound.play('tick'); ctx.go('confirm'); } }));
  } else {
    row.appendChild(plaque({ name: 'begin', glyph: 'look', label: 'BEGIN', w: phone ? 310 : short ? 230 : 300, hgt: phone ? 84 : short ? 68 : 96, onPress: () => { ctx.sound.play('drawer'); ctx.go('opening'); } }));
  }
  row.appendChild(plaque({ name: 'table', glyph: 'table', label: phone ? 'SORTING TABLE' : 'SORTING TABLE', w: phone ? 310 : short ? 252 : 286, hgt: phone ? 64 : short ? 68 : 84, tone: 'brass wide', onPress: () => { ctx.sound.play('tick'); ctx.go('table'); } }));
  row.dataset.mode = k;
  // a phone on its side keeps the row inside the window: what does not fit beside the others goes on a row of its own above them
  if (short) row.style.maxWidth = `${vp.w - 112 - 12}px`;

  // home and grown-ups
  const top = disc({ name: 'home', glyph: 'home', label: 'HOME', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('tick'); ctx.speech.cancel(); ctx.onHome(); } });
  placeBox(top, phone || short ? 8 : 24, (phone ? 47 : short ? 6 : 24) + 4);
  const gu = disc({ name: 'grownups', glyph: 'keyhole', label: 'GROWN-UPS', size: phone || short ? 64 : 72, onPress: () => { ctx.sound.play('tick'); ctx.go('grownups', { from: 'title' }); } });
  gu.style.right = `${phone || short ? 8 : 24}px`; gu.style.top = `${(phone ? 47 : short ? 6 : 24) + 4}px`;
  el.append(top, gu);

  if (save.welcomeBack && !ctx.sitting.welcomed) {
    ctx.sitting.welcomed = true;
    const note = h('div', 'title-note', {}, `<span>${text('welcomeBack')}</span>`);
    el.appendChild(note);
    ctx.captionText = text('welcomeBack');
    setTimeout(() => ctx.speech.say({ who: 'narrator', text: text('welcomeBack') }), 600);
  }

  function continueGame() {
    const s = ctx.save;
    if (s.current) { ctx.go('puzzle', { resume: true }); return; }
    const sc = s.place.scene;
    if (sc === 'drawer' && s.place.drawer) ctx.go('drawer', { drawer: s.place.drawer });
    else if (sc === 'table') ctx.go('table');
    else if (sc === 'journal') ctx.go('journal');
    else ctx.go('cabinet');
  }

  return {
    ready,
    destroy() { atm.destroy(); },
    state() { return {}; },
    pause() {},
    resume() {},
  };
}
