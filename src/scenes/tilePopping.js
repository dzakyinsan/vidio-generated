import { applyCamera, evaluateCamera } from "../engine/camera.js";
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  lerpColor,
  progress,
} from "../engine/math.js";
import { drawRoundedRect } from "../engine/shapes.js";

/**
 * Film Animasi 1-Shot Sinematik Cutaway Ultra-Detail (72 Detik):
 * "Kenapa Lantai Keramik Kamar Menggelembung, Terangkat (Popping), & Keluar Debu Saat Diinjak?"
 *
 * Penampang Melintang Lantai Realistis (4 Lapisan):
 *  - Keramik / Granit Lantai (y = 1030 .. 1064) + Celah Nat (Grout)
 *  - Adukan Semen / Tile Adhesive (y = 1064 .. 1130) — tampak rongga kopong & serbuk debu kering!
 *  - Lantai Kerja / Screed Beton (y = 1130 .. 1255)
 *  - Tanah Dasar (y = 1255 .. 1800)
 *
 * Alur 4 Babak:
 *  - Babak 1 (0.0 - 13.5s) : Kamar tidur — Penghuni menginjak lantai, keramik terasa kopong & menyemburkan DEBU dari sela nat!
 *  - Babak 2 (13.5 - 36.0s): Macro Zoom 2 Penyebab:
 *                            (2A) Pemasangan totol -> rongga kopong + semen kering rapuh jadi debu yang terpompa keluar saat diinjak.
 *                            (2B) Panas -> keramik memuai saling dorong (➡ ⬅) karena nat terlalu rapat (<1 mm)!
 *  - Babak 3 (36.0 - 45.5s): Dampak — KRAK! Keramik menggelembung & terangkat membentuk tenda (popping) disertai semburan debu!
 *  - Babak 4 (45.5 - 72.0s): Solusi Teknis Detail — Bongkar & bersihkan debu -> Semen perekat fleksibel FULL-BED pakai roskam bergerigi (0% kopong) -> Spacer nat 2-3 mm + nat fleksibel -> Diinjak kokoh bebas debu + "+ FOLLOW"
 */

const TILE_TOP = 1030;
const TILE_H = 34;
const MORTAR_Y = TILE_TOP + TILE_H; // 1064
const MORTAR_H = 68;
const SCREED_Y = MORTAR_Y + MORTAR_H; // 1132
const SCREED_H = 122;
const SOIL_Y = SCREED_Y + SCREED_H; // 1254

const CAMERA_KEYFRAMES = [
  { time: 0.0, x: 540, y: 920, zoom: 1.0 }, // Babak 1: Wide Kamar Tidur + Injak Lantai Keluar Debu
  { time: 13.0, x: 540, y: 920, zoom: 1.0 },
  { time: 14.8, x: 540, y: 1085, zoom: 2.15, ease: easeInOutCubic }, // Babak 2A: Macro Rongga Kopong & Debu Semen
  { time: 24.8, x: 540, y: 1085, zoom: 2.15 },
  { time: 26.2, x: 540, y: 1055, zoom: 1.95, ease: easeInOutCubic }, // Babak 2B: Macro Pemuaian Panas & Tekanan Lateral (➡ ⬅)
  { time: 35.4, x: 540, y: 1055, zoom: 1.95 },
  { time: 36.8, x: 540, y: 990, zoom: 1.32, ease: easeInOutCubic }, // Babak 3: KRAK! Keramik Menggelembung & Terangkat (Popping)!
  { time: 45.0, x: 540, y: 990, zoom: 1.32 },
  { time: 46.8, x: 540, y: 1050, zoom: 1.68, ease: easeInOutCubic }, // Babak 4A: Bongkar, Bersihkan, & Oles Full-Bed Roskam Bergerigi
  { time: 58.0, x: 540, y: 1065, zoom: 1.95, ease: easeInOutCubic }, // Babak 4B: Macro Spacer Nat 2-3mm & Nat Fleksibel
  { time: 64.2, x: 540, y: 1065, zoom: 1.95 },
  { time: 65.8, x: 540, y: 920, zoom: 1.0, ease: easeInOutCubic }, // Babak 4C: Wide Kamar — Diinjak Kokoh Bebas Debu + CTA
  { time: 72.0, x: 540, y: 920, zoom: 1.0 },
];

function drawAutoPill(
  ctx,
  cx,
  cy,
  text,
  font,
  bgColor,
  textColor,
  borderColor = null,
  h = 54,
) {
  ctx.save();
  ctx.font = font;
  const w = Math.max(200, ctx.measureText(text).width + 48);
  ctx.fillStyle = bgColor;
  drawRoundedRect(ctx, cx - w / 2, cy - h / 2, w, h, 16);
  ctx.fill();
  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, cx - w / 2, cy - h / 2, w, h, 16);
    ctx.stroke();
  }
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

export function drawTilePoppingScene(ctx, time, width, height) {
  const camera = evaluateCamera(CAMERA_KEYFRAMES, time);

  ctx.save();
  applyCamera(ctx, camera, width, height);

  // 1. Latar Kamar Tidur Hangat (Dinding, Jendela, Ranjang di Kiri, Lemari di Kanan)
  drawBedroomBackdrop(ctx, time);

  // 2. Penampang Melintang 4 Lapisan Lantai Realistis (Tanah -> Screed -> Adukan Kopong/Full-Bed -> Keramik & Nat!)
  drawFloorCutawayLayers(ctx, time);

  // 3. Karakter 3D (Penghuni menginjak lantai keluar debu -> kaget -> perbaikan teknis -> lega!)
  drawCharacter3D(ctx, time);

  // 4. Semburan Debu Semen Halus dari Sela Nat Saat Diinjak & Saat Popping!
  drawDustPuffs(ctx, time);

  ctx.restore();

  // 5. Pill Status Screen-Space di atas layar (y = 17%, aman 100% dari subtitle bawah!)
  const pill = getStatusPill(time);
  if (pill) {
    drawAutoPill(
      ctx,
      width / 2,
      height * 0.17,
      pill.text,
      "900 25px Arial, sans-serif",
      pill.bg,
      pill.color,
      pill.border,
      54,
    );
  }

  // 6. CTA Follow di akhir
  if (time >= 68.0) {
    const pop = progress(time, 68.2, 68.8, easeOutBack);
    drawFollowCTA(ctx, width, height, pop, time);
  }
}

function getStatusPill(time) {
  if (time >= 14.2 && time <= 25.0) {
    return {
      text: "⚠️ PENYEBAB 1: RONGGA KOPONG & DEBU SEMEN",
      bg: "rgba(180, 83, 9, 0.94)",
      color: "#FEF08A",
      border: "#FDE047",
    };
  }
  if (time >= 25.2 && time <= 35.8) {
    return {
      text: "🔥 PENYEBAB 2: PEMUAIAN PANAS & NAT TERLALU RAPAT",
      bg: "rgba(185, 28, 28, 0.94)",
      color: "#FFFFFF",
      border: "#FCA5A5",
    };
  }
  if (time >= 36.2 && time <= 45.2) {
    return {
      text: "💥 EFEK POPPING: KERAMIK TERANGKAT & PECAH!",
      bg: "rgba(153, 27, 27, 0.94)",
      color: "#FEF08A",
      border: "#FCA5A5",
    };
  }
  if (time >= 46.5 && time <= 57.5) {
    return {
      text: "🛠️ SOLUSI 1: TILE ADHESIVE FULL-BED (0% KOPONG)",
      bg: "rgba(2, 132, 199, 0.94)",
      color: "#FFFFFF",
      border: "#7DD3FC",
    };
  }
  if (time >= 57.8 && time <= 64.6) {
    return {
      text: "📏 SOLUSI 2: SPACER NAT 2–3 MM + NAT FLEKSIBEL",
      bg: "rgba(13, 148, 136, 0.94)",
      color: "#FFFFFF",
      border: "#99F6E4",
    };
  }
  if (time >= 65.2 && time <= 67.8) {
    return {
      text: "✨ LANTAI KOKOH, RATA & BEBAS DEBU!",
      bg: "rgba(21, 128, 61, 0.94)",
      color: "#FFFFFF",
      border: "#86EFAC",
    };
  }
  return null;
}

function drawBedroomBackdrop(ctx, time) {
  // Dinding kamar tidur krem hangat
  const wallG = ctx.createLinearGradient(0, 0, 0, TILE_TOP);
  wallG.addColorStop(0, "#FAF5EB");
  wallG.addColorStop(1, "#EADBC4");
  ctx.fillStyle = wallG;
  ctx.fillRect(-300, -180, 1700, TILE_TOP + 220);

  // Plint dinding kayu (skirting board) di bawah dinding
  ctx.fillStyle = "#92400E";
  ctx.fillRect(-300, TILE_TOP - 28, 1700, 28);

  // Jendela kamar di tengah-atas dengan sinar matahari (hangat memanas di Babak 2B!)
  const heatGlow = progress(time, 25.0, 35.0) * (1 - progress(time, 37.5, 40.0));
  ctx.fillStyle = lerpColor("#BAE6FD", "#FDE68A", heatGlow * 0.7);
  drawRoundedRect(ctx, 390, 440, 300, 290, 14);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(540, 440);
  ctx.lineTo(540, 730);
  ctx.moveTo(390, 585);
  ctx.lineTo(690, 585);
  ctx.stroke();

  // Tirai kamar di sisi kiri & kanan jendela
  ctx.fillStyle = "#0F766E";
  drawRoundedRect(ctx, 345, 430, 54, 330, 10);
  ctx.fill();
  drawRoundedRect(ctx, 682, 430, 54, 330, 10);
  ctx.fill();

  // Ujung Ranjang Tidur di sisi kiri kamar (x = -40 .. 265)
  ctx.fillStyle = "#78350F";
  drawRoundedRect(ctx, -40, 790, 44, 240, 8);
  ctx.fill();
  ctx.fillStyle = "#F8FAFC";
  drawRoundedRect(ctx, 4, 875, 260, 75, 16);
  ctx.fill();
  ctx.fillStyle = "#3B82F6"; // selimut biru lembut
  drawRoundedRect(ctx, 90, 875, 178, 86, 14);
  ctx.fill();
  ctx.fillStyle = "#92400E";
  drawRoundedRect(ctx, -10, 945, 280, 44, 8);
  ctx.fill();
  ctx.fillRect(230, 985, 22, 45);

  // Meja nakas & lampu tidur di sisi kanan kamar (x = 840 .. 1040)
  ctx.fillStyle = "#A16207";
  drawRoundedRect(ctx, 855, 885, 145, 145, 10);
  ctx.fill();
  ctx.fillStyle = "#78350F";
  drawRoundedRect(ctx, 870, 902, 115, 50, 6);
  ctx.fill();
  drawRoundedRect(ctx, 870, 964, 115, 50, 6);
  ctx.fill();
  // Lampu tidur
  ctx.fillStyle = "#475569";
  ctx.fillRect(920, 845, 14, 40);
  ctx.fillStyle = "#FEF08A";
  ctx.beginPath();
  ctx.moveTo(895, 848);
  ctx.lineTo(959, 848);
  ctx.lineTo(946, 796);
  ctx.lineTo(908, 796);
  ctx.closePath();
  ctx.fill();
}

/**
 * Penampang Melintang 4 Lapisan Lantai Kamar Realistis:
 * 1. Tanah Dasar
 * 2. Lantai Kerja / Screed Beton
 * 3. Adukan Semen (Kopong & Berdebu -> dibongkar -> Full-Bed Roskam Bergerigi 0% Kopong!)
 * 4. Keramik Lantai (Normal -> Diinjak turun tipis -> Popping Terangkat V-Shape -> Pasang Ulang dengan Spacer Nat 2-3mm!)
 */
function drawFloorCutawayLayers(ctx, time) {
  const stepPress =
    time >= 6.8 && time <= 11.4
      ? Math.max(0, Math.sin((time - 6.8) * 3.2)) * 6
      : 0;
  const heatExpand =
    progress(time, 25.5, 35.5, easeInOutCubic) *
    (1 - progress(time, 45.8, 47.0));
  const popUp =
    progress(time, 36.2, 37.3, easeOutBack) *
    (1 - progress(time, 46.2, 48.2, easeInOutCubic));
  const cleanPhase = progress(time, 48.0, 51.0, easeOutCubic);
  const fullBedProg = progress(time, 51.2, 56.5, easeOutCubic);
  const relayTileProg = progress(time, 57.5, 61.0, easeOutCubic);
  const flexGroutProg = progress(time, 61.2, 64.2, easeOutCubic);

  // 1. LAPISAN TANAH DASAR (y = SOIL_Y .. 1900)
  const soilG = ctx.createLinearGradient(0, SOIL_Y, 0, 1800);
  soilG.addColorStop(0, "#6B4423");
  soilG.addColorStop(1, "#3A2312");
  ctx.fillStyle = soilG;
  ctx.fillRect(-200, SOIL_Y, 1500, 680);

  // 2. LAPISAN SCREED / LANTAI KERJA BETON (y = SCREED_Y .. SOIL_Y)
  ctx.fillStyle = "#64748B";
  ctx.fillRect(-200, SCREED_Y, 1500, SCREED_H);
  // Tekstur agregat halus di screed beton
  for (let i = 0; i < 36; i++) {
    const sx = -100 + (i % 18) * 72 + ((i * 17) % 20);
    const sy = SCREED_Y + 22 + Math.floor(i / 18) * 56 + ((i * 11) % 18);
    ctx.fillStyle = i % 2 === 0 ? "#475569" : "#94A3B8";
    ctx.beginPath();
    ctx.arc(sx, sy, 5 + (i % 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. LAPISAN ADUKAN SEMEN (y = MORTAR_Y .. SCREED_Y)
  if (fullBedProg < 0.05) {
    // SEBELUM SOLUSI: Pemasangan "SISTEM TOTOL" -> Penuh RONGGA KOPONG gelap + serbuk semen kering rapuh!
    ctx.fillStyle = "#1E293B"; // rongga udara kopong gelap di bawah keramik!
    ctx.fillRect(-200, MORTAR_Y, 1500, MORTAR_H);

    // Gumpalan adukan semen totol yang tidak merata (menyisakan ruang kosong di tengah!)
    const blobs = [-80, 130, 325, 745, 955, 1140];
    for (const bx of blobs) {
      ctx.fillStyle = "#94A3B8";
      ctx.beginPath();
      ctx.ellipse(bx, SCREED_Y - 12, 74, 52, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Serbuk DEBU SEMEN kering rapuh menumpuk di dasar rongga kopong tengah (x = 380..700)!
    const dustFade = 1 - cleanPhase;
    if (dustFade > 0.02) {
      ctx.save();
      ctx.globalAlpha = dustFade;
      ctx.fillStyle = "#CBD5E1";
      for (let d = 0; d < 28; d++) {
        const dx = 395 + (d % 14) * 22 + ((d * 7) % 9);
        const dy = SCREED_Y - 8 - Math.floor(d / 14) * 10 - (d % 3) * 3;
        ctx.beginPath();
        ctx.arc(dx, dy, 4 + (d % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Label kecil "RONGGA KOPONG + DEBU" saat Macro Zoom 2A (14.5s - 25s)
    if (time >= 14.5 && time <= 25.0) {
      ctx.fillStyle = "#FDE047";
      ctx.font = "900 17px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RONGGA UDARA KOPONG + SERBUK SEMEN KERING", 540, MORTAR_Y + 34);
    }
  } else {
    // SOLUSI 1 (51.2s+): SEMEN PEREKAT FLEKSIBEL (TILE ADHESIVE) FULL-BED PAKAI ROSKAM BERGERIGI (0% KOPONG!)
    ctx.fillStyle = "#334155";
    ctx.fillRect(-200, MORTAR_Y, 1500, MORTAR_H);

    const spreadW = 1480 * fullBedProg;
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(-190, MORTAR_Y + 6, spreadW, MORTAR_H - 6);

    // Garis gerigi sisir roskam (notched trowel ridges) merata 100% tanpa rongga kosong!
    ctx.fillStyle = "#CBD5E1";
    for (let rx = -180; rx < -190 + spreadW; rx += 22) {
      ctx.fillRect(rx, MORTAR_Y, 12, 14);
    }

    if (time >= 52.0 && time <= 57.5) {
      ctx.fillStyle = "#E0F2FE";
      ctx.font = "900 17px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("TILE ADHESIVE FULL-BED • 0% RONGGA KOPONG", 540, MORTAR_Y + 42);
    }
  }

  // 4. LAPISAN KERAMIK LANTAI (Penuh ujung-ke-ujung: 6 keping keramik!)
  // Sebelum diperbaiki: celah nat sangat sempit (2px). Setelah diperbaiki: celah nat ideal 10px (2-3mm)!
  const isRepaired = time >= 57.5;
  const tilesRemoved = time >= 47.0 && time < 57.5;
  const tileW = 216;
  const gap = isRepaired ? 12 : 2;

  for (let i = 0; i < 6; i++) {
    const isCenterLeft = i === 2;
    const isCenterRight = i === 3;
    const isCenterPair = isCenterLeft || isCenterRight;

    // Saat tahap bongkar & oles perekat (47s - 57.5s), 2 keramik tengah diangkat dulu!
    if (tilesRemoved && isCenterPair) continue;

    const baseX = -112 + i * (tileW + gap);
    let ty = TILE_TOP;
    let rot = 0;

    // Saat diinjak di Babak 1, keramik tengah turun tipis menekan udara di rongga kopong!
    if (isCenterPair && stepPress > 0.1) {
      ty += stepPress;
    }

    // Saat POPPING di Babak 3 (36.2s - 47s), 2 keramik tengah MENGGELEMBUNG & TERANGKAT berbentuk tenda (V-shape)!
    if (popUp > 0.02 && isCenterPair) {
      rot = isCenterLeft ? -0.26 * popUp : 0.26 * popUp;
      ty -= 42 * popUp;
    }

    // Saat dipasang ulang di Babak 4B (57.5s - 61s), 2 keramik baru turun rapi menempel di perekat full-bed!
    if (isRepaired && isCenterPair) {
      ty = lerp(TILE_TOP - 90, TILE_TOP, relayTileProg);
    }

    ctx.save();
    const pivotX = isCenterLeft ? baseX : isCenterRight ? baseX + tileW : baseX + tileW / 2;
    ctx.translate(pivotX, ty + TILE_H / 2);
    ctx.rotate(rot);
    ctx.translate(-pivotX, -(ty + TILE_H / 2));

    // Badan keramik porselen/granit 3D mengilap
    const tileG = ctx.createLinearGradient(baseX, ty, baseX, ty + TILE_H);
    tileG.addColorStop(0, "#FFFFFF");
    tileG.addColorStop(0.25, "#F1F5F9");
    tileG.addColorStop(1, "#CBD5E1");
    ctx.fillStyle = tileG;
    drawRoundedRect(ctx, baseX, ty, tileW, TILE_H, 4);
    ctx.fill();
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lapisan glasur atas keramik
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.fillRect(baseX + 4, ty + 2, tileW - 8, 6);
    ctx.restore();
  }

  // 5. SPACER NAT BIRU & NAT FLEKSIBEL (Babak 4B: 58.0s+)
  if (isRepaired && relayTileProg > 0.7) {
    const natPositions = [322, 550, 778];
    for (const nx of natPositions) {
      if (flexGroutProg < 0.1) {
        // Spacer plastik biru 2-3 mm menjaga jarak nat presisi!
        ctx.fillStyle = "#0284C7";
        ctx.fillRect(nx - 4, TILE_TOP - 14, 8, 22);
      } else {
        // Nat fleksibel elastis mengisi celah 2-3 mm dengan sempurna!
        ctx.fillStyle = "#0D9488";
        ctx.fillRect(nx - 5, TILE_TOP + 2, 10, (TILE_H - 4) * flexGroutProg);
      }
    }
  }

  // 6. PANAH TEKANAN PEMUAIAN PANAS (➡ ⬅) di Babak 2B (25.5s - 36.2s)!
  if (heatExpand > 0.05 && popUp < 0.2) {
    const push = Math.sin(time * 8) * 6;
    ctx.save();
    ctx.globalAlpha = heatExpand;
    ctx.fillStyle = "#EF4444";
    ctx.font = "900 28px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("➡➡", 435 + push, TILE_TOP - 22);
    ctx.fillText("⬅⬅", 645 - push, TILE_TOP - 22);
    ctx.fillStyle = "#DC2626";
    ctx.font = "900 18px Arial, sans-serif";
    ctx.fillText("TEKANAN MUAI!", 540, TILE_TOP - 52);
    ctx.restore();
  }
}

/**
 * Semburan Debu Semen Halus (saat keramik kopong diinjak di Babak 1 & saat meledak popping di Babak 3!)
 */
function drawDustPuffs(ctx, time) {
  // 1. Debu menyembur dari sela nat saat penghuni menginjak lantai di Babak 1 (7.0s - 12.2s)!
  if (time >= 7.0 && time <= 12.4) {
    const puff = progress(time, 7.0, 12.2);
    for (let i = 0; i < 14; i++) {
      const cyc = (time * 1.15 + i * 0.13) % 1;
      const dx = 540 + (i % 2 === 0 ? -1 : 1) * (10 + cyc * 65) + Math.sin(i * 4) * 18;
      const dy = lerp(TILE_TOP + 2, TILE_TOP - 115, cyc);
      const r = 7 + cyc * 18;
      ctx.fillStyle = `rgba(203, 213, 225, ${(1 - cyc) * 0.78 * (1 - puff * 0.3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Ledakan debu besar saat keramik terangkat popping di Babak 3 (36.2s - 41.5s)!
  if (time >= 36.2 && time <= 42.0) {
    const burst = progress(time, 36.2, 41.8, easeOutCubic);
    for (let i = 0; i < 18; i++) {
      const ang = -Math.PI + (i / 17) * Math.PI;
      const dist = burst * (60 + (i % 4) * 45);
      const dx = 540 + Math.cos(ang) * dist;
      const dy = TILE_TOP - 10 + Math.sin(ang) * dist * 0.9;
      const r = 10 + burst * 26;
      ctx.fillStyle = `rgba(203, 213, 225, ${(1 - burst) * 0.85})`;
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Karakter 3D Clay-Toy (Penghuni kamar berjalan menginjak lantai -> kaget -> memasang perekat pakai roskam bergerigi -> puas!)
 */
function drawCharacter3D(ctx, time) {
  let cx = 740;
  let mood = "smile";
  let tool = "none";

  if (time < 7.0) {
    cx = lerp(760, 560, progress(time, 1.5, 6.8, easeInOutCubic));
    mood = "smile";
  } else if (time < 13.5) {
    // Menginjak lantai tengah -> keluar debu -> mundur kaget!
    cx = lerp(560, 680, progress(time, 9.0, 10.6, easeOutCubic));
    mood = time > 7.6 ? "shock" : "smile";
  } else if (time < 46.0) {
    cx = 720;
    mood = time >= 36.2 ? "shock" : "smile";
  } else if (time < 64.5) {
    cx = 700 + Math.sin(time * 3) * 28;
    mood = "smile";
    tool = time >= 51.0 && time <= 57.0 ? "trowel" : "none";
  } else {
    // Uji injak lantai baru di Babak 4C -> kokoh & tersenyum lega!
    cx = lerp(700, 560, progress(time, 65.5, 67.5, easeInOutCubic));
    mood = "smile";
  }

  const baseY = TILE_TOP;
  const bob = Math.sin(time * 4) * 3;

  ctx.save();
  ctx.translate(cx, baseY);

  // Bayangan lembut di lantai keramik
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sepatu & Celana
  ctx.fillStyle = "#F8FAFC";
  drawRoundedRect(ctx, -28, -16, 24, 16, 6);
  ctx.fill();
  drawRoundedRect(ctx, 4, -16, 24, 16, 6);
  ctx.fill();
  ctx.fillStyle = "#1E3A5F";
  drawRoundedRect(ctx, -24, -84, 20, 70, 8);
  ctx.fill();
  drawRoundedRect(ctx, 4, -84, 20, 70, 8);
  ctx.fill();

  // Kaos hijau toska lembut
  const bodyG = ctx.createLinearGradient(-38, -172, 38, -78);
  bodyG.addColorStop(0, "#14B8A6");
  bodyG.addColorStop(1, "#0F766E");
  ctx.fillStyle = bodyG;
  drawRoundedRect(ctx, -38, -172 + bob, 76, 94, 22);
  ctx.fill();

  // Kepala bulat 3D smooth-shaded
  const headY = -212 + bob;
  const headG = ctx.createRadialGradient(-10, headY - 10, 6, 0, headY, 40);
  headG.addColorStop(0, "#FDE0C2");
  headG.addColorStop(1, "#D4A373");
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.arc(0, headY, 36, 0, Math.PI * 2);
  ctx.fill();

  // Rambut rapi
  ctx.fillStyle = "#2B1B17";
  ctx.beginPath();
  ctx.arc(0, headY - 10, 37, Math.PI * 1.05, Math.PI * 1.95);
  ctx.closePath();
  ctx.fill();

  // Wajah ekspresif
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.arc(-11, headY + 2, 3.8, 0, Math.PI * 2);
  ctx.arc(11, headY + 2, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (mood === "shock") {
    ctx.arc(0, headY + 16, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(0, headY + 10, 9, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  // Roskam Bergerigi (Notched Trowel) mengoles Tile Adhesive di Babak 4A!
  if (tool === "trowel") {
    const tx = -95 + Math.sin(time * 7) * 26;
    ctx.strokeStyle = "#D4A373";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-34, -135 + bob);
    ctx.lineTo(tx + 12, -24);
    ctx.stroke();
    ctx.fillStyle = "#CBD5E1";
    drawRoundedRect(ctx, tx - 26, -14, 52, 16, 3);
    ctx.fill();
  }

  ctx.restore();
}

function drawFollowCTA(ctx, width, height, pop, time) {
  ctx.save();
  const cx = width / 2;
  const cy = height * 0.24;
  const pulse = 1 + Math.sin(time * 7) * 0.035;
  const scale = clamp(pop, 0.01, 1.08) * pulse;

  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const w = 400;
  const h = 98;
  ctx.shadowColor = "rgba(239, 68, 68, 0.5)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;

  ctx.fillStyle = "#EF4444";
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 49);
  ctx.fill();

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 49);
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 42px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("+ FOLLOW", 0, 2);
  ctx.restore();
}
