/**
 * Progress bar untuk rekam & download video di halaman preview 3D (MediaRecorder real-time).
 *
 * Pemakaian:
 *   const prog = startRecordProgress({ anchor: statusBox, duration: DURATION, fileName: 'video.webm' });
 *   ...rec.onstop: prog.finishing();   // fase menyusun file
 *   ...setelah a.click(): prog.done(); // 100% + pesan selesai
 *
 * UI disisipkan di panel samping (bukan di canvas), jadi tidak ikut terekam ke video.
 */

// Format rekaman: utamakan MP4 (H.264 + AAC), WebM hanya bila browser tidak mendukung MP4.
function pickMime(hasAudio) {
  const list = hasAudio
    ? ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
    : ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  return list.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
}
export const recMime = pickMime;
export const REC_EXT = pickMime(true).startsWith('video/mp4') ? 'mp4' : 'webm';

const STYLE_ID = 'rec-progress-style';

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .rec-progress { display: flex; flex-direction: column; gap: 6px; background: #0b1120; border: 1px solid #1e293b; border-radius: 10px; padding: 10px 12px; }
    .rec-progress-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 700; color: #e2e8f0; }
    .rec-progress-head .rec-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #ef4444; margin-right: 6px; animation: recBlink 1s infinite; }
    .rec-progress.is-done .rec-dot { background: #22c55e; animation: none; }
    .rec-progress-track { height: 10px; background: #1e293b; border-radius: 99px; overflow: hidden; }
    .rec-progress-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #16a34a, #4ade80); border-radius: 99px; transition: width 0.2s linear; }
    .rec-progress.is-finishing .rec-progress-fill { background: linear-gradient(90deg, #0284c7, #38bdf8); }
    .rec-progress-foot { display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; font-variant-numeric: tabular-nums; }
    @keyframes recBlink { 50% { opacity: 0.25; } }
  `;
  document.head.appendChild(style);
}

function fmt(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function startRecordProgress({ anchor, duration, fileName = 'video', getTime = null }) {
  injectStyle();
  // Hapus progress lama bila tombol rekam ditekan lagi
  anchor.parentNode.querySelectorAll('.rec-progress').forEach((el) => el.remove());

  const box = document.createElement('div');
  box.className = 'rec-progress';
  box.innerHTML = `
    <div class="rec-progress-head"><span><span class="rec-dot"></span><span class="rec-title">Merekam video...</span></span><span class="rec-pct">0%</span></div>
    <div class="rec-progress-track"><div class="rec-progress-fill"></div></div>
    <div class="rec-progress-foot"><span class="rec-elapsed">0:00 / ${fmt(duration)}</span><span class="rec-eta">sisa ${fmt(duration)}</span></div>
  `;
  anchor.insertAdjacentElement('afterend', box);

  const title = box.querySelector('.rec-title');
  const pctEl = box.querySelector('.rec-pct');
  const fill = box.querySelector('.rec-progress-fill');
  const elapsedEl = box.querySelector('.rec-elapsed');
  const etaEl = box.querySelector('.rec-eta');

  const startTs = performance.now();
  let stopped = false;
  let raf = 0;

  // Rekaman 95%, fase menyusun & mengunduh file 5% terakhir
  const setPct = (p) => {
    const v = Math.max(0, Math.min(100, p));
    fill.style.width = `${v.toFixed(1)}%`;
    pctEl.textContent = `${Math.floor(v)}%`;
  };

  const loop = () => {
    if (stopped) return;
    const wall = (performance.now() - startTs) / 1000;
    const t = Math.min(duration, getTime ? Math.max(0, getTime()) : wall);
    setPct((t / duration) * 95);
    elapsedEl.textContent = `${fmt(t)} / ${fmt(duration)}`;
    etaEl.textContent = `sisa ${fmt(duration - t)}`;
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return {
    finishing() {
      stopped = true;
      cancelAnimationFrame(raf);
      box.classList.add('is-finishing');
      title.textContent = 'Menyusun file video...';
      setPct(97);
      elapsedEl.textContent = `${fmt(duration)} / ${fmt(duration)}`;
      etaEl.textContent = 'hampir selesai';
    },
    done() {
      stopped = true;
      cancelAnimationFrame(raf);
      box.classList.remove('is-finishing');
      box.classList.add('is-done');
      title.textContent = 'Download selesai';
      setPct(100);
      etaEl.textContent = fileName;
    },
  };
}
