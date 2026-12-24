// New game: one picture of full drawers, one of empty drawers, two equal plaques. Neither is red.
import { h, plaque } from '../ui.js';
import { makeStage, figure, topBar } from './common.js';
import { text } from '../logic/story.js';
import { kind } from '../logic/layout.js';

function cabinetPic(full, w = 164) {
  const colors = ['#B8323F', '#D9A92E', '#4F8A4A', '#3A68A8', '#7A4F9A'];
  let d = '';
  colors.forEach((c, i) => {
    const x = 6 + (i % 3) * 52; const y = 8 + Math.floor(i / 3) * 52;
    d += `<g><rect x="${x}" y="${y}" width="46" height="44" rx="3" fill="#5E2A17" stroke="#1d0c07" stroke-width="2"/>`;
    if (full) d += `<rect x="${x + 4}" y="${y + 6}" width="38" height="32" fill="#24402E" stroke="#B8903A" stroke-width="1.5"/><rect x="${x + 9}" y="${y + 9}" width="12" height="16" fill="#F1E6C6" stroke="#4A3320"/><rect x="${x + 24}" y="${y + 11}" width="12" height="16" fill="#F1E6C6" stroke="#4A3320" transform="rotate(6 ${x + 30} ${y + 19})"/><rect x="${x + 10}" y="${y + 29}" width="26" height="4" fill="${c}"/>`;
    else d += `<rect x="${x + 4}" y="${y + 20}" width="38" height="20" fill="#4A2012"/><rect x="${x + 14}" y="${y + 10}" width="18" height="7" fill="${c}" stroke="#B8903A"/><path d="M${x + 14} ${y + 28}q9 6 18 0" stroke="#E2BF63" stroke-width="3" fill="none"/>`;
    d += '</g>';
  });
  return `<svg viewBox="0 0 164 112" width="${w}" height="${Math.round(w * 112 / 164)}" aria-hidden="true"><rect x="0" y="0" width="164" height="112" rx="6" fill="#3a1a0d" stroke="#B8903A" stroke-width="3"/>${d}</svg>`;
}

export function mount(ctx) {
  const { vp } = ctx;
  const k = kind(vp); const phone = k === 'phone'; const short = k === 'short';
  const { el, ready } = makeStage(ctx, 'little', { dim: 0.5 });
  topBar(ctx, el, { back: () => ctx.go('title') });
  const land = k === 'land'; const picW = phone ? 150 : short ? 120 : 330;
  if (!short) figure(el, 'audrey', { pose: 'pointing', height: phone ? 176 : Math.min(340, vp.h * 0.44), crop: false, x: phone ? 6 : land ? 28 : 34, bottom: 20, z: 3 });
  const panel = h('div', 'confirm');
  const mk = (name, full, label, tone, onPress) => {
    const w = h('div', 'choice');
    w.innerHTML = cabinetPic(full, picW);
    w.appendChild(plaque({ name, glyph: full ? 'look' : 'close', label, w: phone ? 300 : short ? 260 : 300, hgt: phone ? 76 : short ? 64 : 84, tone, onPress }));
    return w;
  };
  panel.append(
    mk('keepPlaying', true, 'KEEP PLAYING', 'brass', () => { ctx.sound.play('tick'); ctx.go('title'); }),
    mk('beginAgain', false, 'BEGIN AGAIN', 'oxblood', () => { ctx.sound.play('drawer'); ctx.resetSave(); ctx.play = null; ctx.sitting.finished = 0; ctx.go('title'); }),
  );
  if (short) { panel.style.left = `${112 + (vp.w - 224) / 2}px`; panel.style.width = `${vp.w - 224}px`; panel.style.top = `${Math.min(200, vp.h - 190)}px`; }
  else if (land) { panel.style.left = `${250 + (vp.w - 250 - 24) / 2}px`; panel.style.width = `${vp.w - 250 - 24}px`; panel.style.top = '58%'; }
  else if (phone) { panel.style.top = '246px'; panel.style.transform = 'translate(-50%, 0)'; panel.style.gap = '14px'; }
  else panel.style.top = '45%';
  el.appendChild(panel);
  const line = h('div', 'confirm-line', {}, `<span>${text('newGame')}</span>`);
  el.appendChild(line);
  ctx.captionText = text('newGame');
  setTimeout(() => ctx.speech.say({ who: 'narrator', text: text('newGame') }), 400);
  return { ready, destroy() {}, state() { return {}; } };
}
