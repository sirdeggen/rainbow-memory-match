// Rainbow Memory Match: the scene router, the shared context, autosave, and the test hook.
import './game.css';
import { createStore, freshKeeping } from './logic/save.js';
import { createCabinetSound } from './sound.js';
import { createSpeech } from './speech.js';
import { installTextures } from './art/textures.js';
import { clearRooms } from './art/rooms.js';
import { clearFaces } from './art/cards.js';
import { clearSpecimens } from './art/specimen.js';
import { rectOf } from './ui.js';
import * as title from './scenes/title.js';
import * as opening from './scenes/opening.js';
import * as cabinet from './scenes/cabinet.js';
import * as drawer from './scenes/drawer.js';
import * as puzzle from './scenes/puzzle.js';
import * as confirm from './scenes/confirm.js';
import * as grownups from './scenes/grownups.js';
import * as ret from './scenes/return.js';
import * as journal from './scenes/journal.js';
import * as table from './scenes/table.js';
import * as ending from './scenes/ending.js';

const SCENES = { title, opening, cabinet, drawer, puzzle, confirm, grownups, return: ret, journal, table, ending };

export function mount(root, { audio, onHome }) {
  installTextures();
  const store = createStore();
  const sound = createCabinetSound(audio);
  const speech = createSpeech(audio);
  const stageHost = document.createElement('div');
  stageHost.className = 'cabinet-game';
  const curtain = document.createElement('div');
  curtain.className = 'curtain';
  root.replaceChildren(stageHost, curtain);

  const save0 = store.get();
  sound.setMode(save0.sound);
  speech.setOn(save0.voice);

  const ctx = {
    root, store, sound, speech, audio, onHome,
    stage: null,
    scene: null,
    sceneName: '',
    sceneArgs: {},
    ready: false,
    busy: true,
    transitioning: false,
    captionText: '',
    sitting: { finished: 0, paused: false },
    play: null,
    vp: { w: innerWidth, h: innerHeight },
    get save() { return store.get(); },
    update(fn) { return store.update(fn); },
    go,
    resetSave() { store.replace(freshKeeping(store.get())); },
  };

  // label plates are spaced by their measured text, so the faces must be loaded before a scene is laid out
  let fontsOk = null;
  const fontsReady = () => (fontsOk ||= Promise.race([
    Promise.all([document.fonts.load('700 18px Andika'), document.fonts.load('18px "Goudy Bookletter 1911"')]).catch(() => {}),
    new Promise((r) => setTimeout(r, 1500)),
  ]));
  let token = 0;
  let queued = null;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function go(name, args = {}, { instant = false } = {}) {
    if (ctx.transitioning) { queued = [name, args, { instant }]; return; }
    ctx.transitioning = true;
    const mine = ++token;
    await fontsReady();
    ctx.ready = false;
    ctx.busy = true;
    const fade = instant ? 0 : reduced() ? 120 : 180;
    if (fade) { curtain.style.transition = `opacity ${fade}ms ease`; curtain.style.opacity = '1'; await wait(fade + 10); }
    try { ctx.scene?.destroy?.(); } catch { /* a scene must not stop the next */ }
    ctx.speech.cancel();
    stageHost.replaceChildren();
    ctx.vp = { w: innerWidth, h: innerHeight };
    ctx.stage = document.createElement('div');
    ctx.stage.className = 'scene';
    ctx.stage.dataset.scene = name;
    stageHost.appendChild(ctx.stage);
    ctx.sceneName = name;
    ctx.sceneArgs = args;
    ctx.captionText = '';
    let scene = null;
    try {
      scene = SCENES[name].mount(ctx, args) || {};
      ctx.scene = scene;
      await scene.ready;
    } catch (e) {
      console.error(e);
    }
    if (mine !== token) return;
    // let the new picture be painted (two frames, or 120 ms in a hidden tab) before the curtain lifts: no dark flash on a slow iPad
    await Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), wait(120)]);
    if (fade) { await wait(30); curtain.style.opacity = '0'; await wait(fade); }
    ctx.transitioning = false;
    ctx.ready = true;
    ctx.busy = false;
    scene?.shown?.();
    if (queued) { const q = queued; queued = null; go(q[0], q[1], q[2]); }
  }

  // Rebuild the scene when the screen changes size or turns; the model state lives in ctx, so nothing is lost.
  let rt = null;
  const onResize = () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (innerWidth === ctx.vp.w && innerHeight === ctx.vp.h) return;
      clearRooms(); clearFaces(); clearSpecimens();
      go(ctx.sceneName, ctx.sceneArgs || {}, { instant: true });
    }, 200);
  };
  addEventListener('resize', onResize);

  const onVis = () => {
    document.body.classList.toggle('page-hidden', document.hidden);
    if (document.hidden) { sound.pause(); ctx.scene?.pause?.(); store.flush(); } else { sound.resume(); ctx.scene?.resume?.(); }
  };
  document.addEventListener('visibilitychange', onVis);
  const onHide = () => store.flush();
  addEventListener('pagehide', onHide);

  // The test hook: reads state on demand, never changes the game, adds no listeners or timers (docs 9.2).
  const buttons = () => {
    const out = {};
    for (const el of ctx.stage?.querySelectorAll('[data-btn]') || []) {
      const s = getComputedStyle(el);
      if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      out[el.dataset.btn] = rectOf(el);
    }
    return out;
  };
  window.__sparkleTest = {
    version: 1,
    state() {
      const s = ctx.save;
      return {
        scene: ctx.sceneName,
        ready: ctx.ready,
        busy: ctx.busy || !!ctx.scene?.busy?.(),
        caption: ctx.captionText || '',
        save: {
          hasSave: !!s.hasSave,
          puzzlesDone: Object.keys(s.puzzles).filter((id) => s.puzzles[id].done),
          returns: Object.keys(s.returns),
          together: s.together, voice: s.voice, sound: s.sound,
        },
        buttons: ctx.ready ? buttons() : {},
        ...(ctx.scene?.state?.() || {}),
      };
    },
    next() { return ctx.scene?.next?.() ?? null; },
  };

  // development only: a walk of every scene may open any of them (the production build has no such door)
  if (import.meta.env.DEV) window.__sparkleGo = (name, args) => go(name, args || {}, { instant: true });

  go('title', {}, { instant: true });

  return {
    destroy() {
      removeEventListener('resize', onResize);
      removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
      ctx.scene?.destroy?.();
      speech.destroy();
      sound.pause();
    },
  };
}
