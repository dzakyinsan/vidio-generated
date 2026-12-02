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
import { drawCloud, drawRoundedRect } from "../engine/shapes.js";

/**
 * Film Animasi 1-Shot Sinematik 3D-Stylized Cutaway (68 Detik):
 * "Kisah Burhan: Air Tanah Kuning & Cara Kerja Filter Air"
 *
 * Alur 4 Babak:
 *  - Babak 1 (0.0 - 13.5s) : Burhan menemukan sumber air tanah di sumur halaman -> awalnya jernih, Burhan senang!
 *  - Babak 2 (13.5 - 28.5s): Air di ember berubah kuning! Macro zoom ke bawah tanah: lapisan tanah kuning kaya zat besi (Fe) & lumpur halus.
 *  - Babak 3 (28.5 - 56.0s): Solusi — Burhan pasang Tabung Filter Air! Macro zoom masuk ke dalam tabung cutaway:
 *                             Air kuning melewati 4 lapisan (Pasir Silika -> Mangan/Zeolit -> Karbon Aktif -> Kerikil Halus) hingga bening kristal!
 *  - Babak 4 (56.0 - 68.0s): Wide shot — air keran mengalir jernih berkilau, Burhan tersenyum lega + "+ FOLLOW"
 */

const GROUND_Y = 1090;
const WELL_X = 250;
const FILTER_X = 620;
const FILTER_TOP = 695;
const FILTER_H = 385; // dasar tabung duduk mantap di atas tanah (GROUND_Y - 10)

const CAMERA_KEYFRAMES = [
  { time: 0.0, x: 540, y: 940, zoom: 1.0 }, // Babak 1 (0-13.0s): Wide Halaman Burhan + Sumur Air Tanah
  { time: 13.0, x: 540, y: 940, zoom: 1.0 },
  { time: 14.8, x: 330, y: 1210, zoom: 1.75, ease: easeInOutCubic }, // Babak 2 (13.1-29.8s): Macro Zoom Lapisan Tanah Kuning
  { time: 29.2, x: 330, y: 1210, zoom: 1.75 },
  { time: 30.8, x: 540, y: 940, zoom: 1.04, ease: easeInOutCubic }, // Babak 3A (30.0-36.5s): Burhan Memasang Tabung Filter FRP
  { time: 35.8, x: 540, y: 940, zoom: 1.04 },
  { time: 37.2, x: FILTER_X, y: 865, zoom: 1.95, ease: easeInOutCubic }, // Babak 3B (37.4-57.6s): Macro Zoom 4 Lapisan Filter FRP!
  { time: 57.0, x: FILTER_X, y: 865, zoom: 1.95 },
  { time: 58.6, x: 540, y: 940, zoom: 1.0, ease: easeInOutCubic }, // Babak 4 (57.7-70.0s): Wide Shot — Air Bening Kristal & CTA
  { time: 70.0, x: 540, y: 940, zoom: 1.0 },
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

export function drawWaterFilterScene(ctx, time, width, height) {
  const camera = evaluateCamera(CAMERA_KEYFRAMES, time);

  ctx.save();
  applyCamera(ctx, camera, width, height);

  // 1. Latar Halaman Rumah Cerah + Potongan Melintang Lapisan Tanah Kuning di Bawah!
  drawYardAndSoilCutaway(ctx, time);

  // 2. Sumur Bor + Pipa Pompa Air Tanah + Ember Tampung
  drawWellAndPipes(ctx, time);

  // 3. Tabung Filter Air Cutaway 4 Lapisan (muncul di Babak 3: t >= 30s!)
  drawFilterTubeCutaway(ctx, time);

  // 4. Karakter Utama: BURHAN (3D Clay-Toy, ceria -> kaget -> pasang filter -> puas!)
  drawBurhan3D(ctx, time);

  ctx.restore();

  // 5. Pill Status Screen-Space di langit atas (y = 17%, aman 100% dari subtitle bawah!)
  const pill = getStatusPill(time);
  if (pill) {
    drawAutoPill(
      ctx,
      width / 2,
      height * 0.17,
      pill.text,
      "900 26px Arial, sans-serif",
      pill.bg,
      pill.color,
      pill.border,
      54,
    );
  }

  // 6. CTA Follow di akhir (66.4s+)
  if (time >= 66.4) {
    const pop = progress(time, 66.6, 67.2, easeOutBack);
    drawFollowCTA(ctx, width, height, pop, time);
  }
}

function getStatusPill(time) {
  if (time >= 14.0 && time <= 29.8) {
    return {
      text: "⚠️ SUMBER MASALAH: TANAH KUNING & ZAT BESI (Fe)",
      bg: "rgba(180, 83, 9, 0.94)",
      color: "#FEF08A",
      border: "#FDE047",
    };
  }
  if (time >= 37.2 && time <= 42.6) {
    return {
      text: "1️⃣ PASIR SILIKA — SARING LUMPUR KASAR",
      bg: "rgba(15, 23, 42, 0.92)",
      color: "#FDE047",
      border: "#F59E0B",
    };
  }
  if (time >= 42.7 && time <= 47.4) {
    return {
      text: "2️⃣ MANGAN / ZEOLIT — IKAT ZAT BESI (Fe)",
      bg: "rgba(124, 45, 18, 0.94)",
      color: "#FFFFFF",
      border: "#FDBA74",
    };
  }
  if (time >= 47.5 && time <= 52.6) {
    return {
      text: "3️⃣ KARBON AKTIF — HILANGKAN BAU & WARNA",
      bg: "rgba(30, 41, 59, 0.94)",
      color: "#E2E8F0",
      border: "#94A3B8",
    };
  }
  if (time >= 52.7 && time <= 57.6) {
    return {
      text: "4️⃣ KERIKIL HALUS — AIR KELUAR JERNIH!",
      bg: "rgba(2, 132, 199, 0.94)",
      color: "#FFFFFF",
      border: "#7DD3FC",
    };
  }
  if (time >= 58.0 && time <= 66.2) {
    return {
      text: "✨ HASILNYA: AIR BERSIH & BENING KRISTAL!",
      bg: "rgba(13, 148, 136, 0.94)",
      color: "#FFFFFF",
      border: "#99F6E4",
    };
  }
  return null;
}

function drawYardAndSoilCutaway(ctx, time) {
  // Langit pagi cerah
  const skyG = ctx.createLinearGradient(0, -150, 0, GROUND_Y);
  skyG.addColorStop(0, "#5CA9F2");
  skyG.addColorStop(0.65, "#BAE6FD");
  skyG.addColorStop(1, "#FEF9C3");
  ctx.fillStyle = skyG;
  ctx.fillRect(-300, -180, 1700, GROUND_Y + 200);

  drawCloud(ctx, 220 + Math.sin(time * 0.25) * 24, 410, 0.95, "#FFFFFF", 0.9);
  drawCloud(ctx, 810 + Math.sin(time * 0.2 + 1) * 20, 440, 0.85, "#FFFFFF", 0.85);

  // Bukitan hijau & rumah sederhana di latar belakang
  ctx.fillStyle = "#86EFAC";
  ctx.fillRect(-300, 820, 1700, 280);
  ctx.fillStyle = "#52B748";
  ctx.fillRect(-300, GROUND_Y - 26, 1700, 34);

  // Rumah Burhan di latar kanan belakang (x = 760..1040)
  ctx.fillStyle = "#FEF3C7";
  drawRoundedRect(ctx, 770, 790, 250, 280, 8);
  ctx.fill();
  ctx.fillStyle = "#B45309";
  ctx.beginPath();
  ctx.moveTo(745, 800);
  ctx.lineTo(895, 695);
  ctx.lineTo(1045, 800);
  ctx.closePath();
  ctx.fill();

  // --- POTONGAN MELINTANG LAPISAN TANAH DI BAWAH HALAMAN (y = GROUND_Y .. 1850) ---
  // Lapisan 1: Tanah atas cokelat tipis (y = 1090..1195)
  ctx.fillStyle = "#78502C";
  ctx.fillRect(-200, GROUND_Y, 1500, 105);

  // Lapisan 2: TANAH KUNING KAYA ZAT BESI (Fe) & LUMPUR (y = 1195..1410) — Sumber Masalah!
  const yellowSoilG = ctx.createLinearGradient(0, 1195, 0, 1410);
  yellowSoilG.addColorStop(0, "#CA8A04");
  yellowSoilG.addColorStop(0.55, "#B45309");
  yellowSoilG.addColorStop(1, "#92400E");
  ctx.fillStyle = yellowSoilG;
  ctx.fillRect(-200, 1195, 1500, 215);

  // Partikel zat besi (Fe) & mineral kuning berkilau di lapisan tanah kuning
  for (let i = 0; i < 20; i++) {
    const px = 40 + (i % 10) * 105 + ((i * 17) % 24);
    const py = 1230 + Math.floor(i / 10) * 85 + ((i * 11) % 26);
    ctx.fillStyle = i % 2 === 0 ? "#FDE047" : "#D97706";
    ctx.beginPath();
    ctx.arc(px, py, 6 + (i % 3) * 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lapisan 3: Akuifer Air Tanah di bawah tanah kuning (TETAP BIRU/BENING di dalam tanah karena belum kena oksigen!)
  const aquiferG = ctx.createLinearGradient(0, 1410, 0, 1700);
  aquiferG.addColorStop(0, "#38BDF8");
  aquiferG.addColorStop(1, "#0369A1");
  ctx.fillStyle = aquiferG;
  ctx.fillRect(-200, 1410, 1500, 360);

  // Partikel ion zat besi terlarut (Fe2+) halus di dalam air tanah bening (belum teroksidasi!)
  ctx.fillStyle = "rgba(254, 240, 138, 0.55)";
  for (let i = 0; i < 14; i++) {
    const fx = 60 + (i % 7) * 145 + Math.sin(time + i) * 10;
    const fy = 1455 + Math.floor(i / 7) * 65;
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Label edukatif di lapisan tanah kuning saat Macro Zoom (14.5s - 28s)
  if (time >= 14.5 && time <= 28.5) {
    ctx.fillStyle = "#FEF08A";
    ctx.font = "900 22px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LAPISAN TANAH KUNING (Fe²⁺ + MANGAN)", 440, 1295);
    ctx.fillStyle = "#E0F2FE";
    ctx.font = "800 18px Arial, sans-serif";
    ctx.fillText("Di dalam tanah air masih bening — baru menguning saat kena udara!", 440, 1495);
  }
}

/**
 * Helper menggambar pipa PVC 3D realistis lengkap dengan sambungan elbow (L-fitting) & aliran air di dalam.
 */
function drawRealisticPVCPipe(ctx, points, waterColor, time, reverseFlow = false) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Dinding luar pipa PVC abu-putih 3D (outline gelap + badan pipa terang)
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 22;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 16;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  // 2. Jalur air berwarna di dalam pipa (terlihat semi-cutaway agar alur jelas!)
  ctx.strokeStyle = waterColor;
  ctx.lineWidth = 8;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  // 3. Partikel aliran air bergerak mulus di dalam pipa
  ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 22]);
  ctx.lineDashOffset = (reverseFlow ? 1 : -1) * time * 75;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. Sambungan Elbow PVC (socket fitting) di setiap belokan sudut 90 derajat!
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    ctx.fillStyle = "#94A3B8";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, p.x - 14, p.y - 14, 28, 28, 7);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Sumur Bor, Pompa, Pipa PVC Realistis (Inlet & Outlet di Kepala 3-Way Valve!), & Keran Ember
 */
function drawWellAndPipes(ctx, time) {
  const yellowMix = progress(time, 9.5, 14.0, easeInOutCubic);
  const filterInstalled = progress(time, 30.2, 32.0, easeOutBack);
  const cleanOut = progress(time, 52.0, 56.0, easeOutCubic);

  const wellWaterCol = lerpColor("#38BDF8", "#D97706", yellowMix);
  const tapWaterCol = lerpColor(wellWaterCol, "#38BDF8", cleanOut);

  // Pipa sumur vertikal masuk ke akuifer (di bawah tanah air masih bening karena belum kena oksigen!)
  drawRealisticPVCPipe(
    ctx,
    [
      { x: WELL_X, y: 1455 },
      { x: WELL_X, y: GROUND_Y - 95 },
    ],
    "#38BDF8",
    time,
    false,
  );

  // Dudukan beton kepala sumur + Pompa Air Listrik 3D (motor biru + kepala pompa)
  ctx.fillStyle = "#94A3B8";
  drawRoundedRect(ctx, WELL_X - 48, GROUND_Y - 22, 96, 22, 5);
  ctx.fill();
  const pumpG = ctx.createLinearGradient(WELL_X - 44, GROUND_Y - 125, WELL_X + 44, GROUND_Y - 70);
  pumpG.addColorStop(0, "#38BDF8");
  pumpG.addColorStop(1, "#0369A1");
  ctx.fillStyle = pumpG;
  drawRoundedRect(ctx, WELL_X - 44, GROUND_Y - 122, 88, 52, 12);
  ctx.fill();
  ctx.fillStyle = "#1E293B";
  drawRoundedRect(ctx, WELL_X - 28, GROUND_Y - 72, 56, 14, 4);
  ctx.fill();

  const valveY = FILTER_TOP - 28; // Ketinggian kepala 3-Way Valve di atas tabung FRP!

  if (filterInstalled < 0.5) {
    // Sebelum filter dipasang: Pipa PVC dari pompa langsung ke tiang keran & ember (x = 460)
    drawRealisticPVCPipe(
      ctx,
      [
        { x: WELL_X + 42, y: GROUND_Y - 98 },
        { x: 430, y: GROUND_Y - 98 },
        { x: 430, y: GROUND_Y - 145 },
        { x: 465, y: GROUND_Y - 145 },
      ],
      wellWaterCol,
      time,
      false,
    );

    // Kepala keran logam
    ctx.fillStyle = "#64748B";
    drawRoundedRect(ctx, 458, GROUND_Y - 154, 18, 22, 4);
    ctx.fill();
    ctx.fillStyle = "#DC2626";
    drawRoundedRect(ctx, 450, GROUND_Y - 162, 26, 8, 3);
    ctx.fill();

    // Aliran air jatuh ke ember (jernih -> berubah kuning!)
    ctx.fillStyle = wellWaterCol;
    ctx.fillRect(461, GROUND_Y - 132, 11, 118);

    // Ember tampung
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.moveTo(418, GROUND_Y - 74);
    ctx.lineTo(514, GROUND_Y - 74);
    ctx.lineTo(502, GROUND_Y - 4);
    ctx.lineTo(430, GROUND_Y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = wellWaterCol;
    ctx.beginPath();
    ctx.ellipse(466, GROUND_Y - 58, 44, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // SETELAH FILTER FRP DIPASANG (REALISTIS!):
    // 1. Pipa INLET (air kuning) naik dari pompa -> belok kanan masuk ke sisi KIRI kepala 3-Way Valve di ATAS tabung!
    drawRealisticPVCPipe(
      ctx,
      [
        { x: WELL_X + 42, y: GROUND_Y - 98 },
        { x: 455, y: GROUND_Y - 98 },
        { x: 455, y: valveY },
        { x: FILTER_X - 42, y: valveY },
      ],
      wellWaterCol,
      time,
      false,
    );

    // Stop Kran Merah (Ball Valve) di pipa Inlet
    ctx.fillStyle = "#DC2626";
    drawRoundedRect(ctx, 440, GROUND_Y - 210, 30, 12, 4);
    ctx.fill();

    // 2. Pipa OUTLET (air bening kristal!) keluar dari sisi KANAN kepala 3-Way Valve di ATAS tabung -> turun rapi ke keran rumah (x = 875)!
    drawRealisticPVCPipe(
      ctx,
      [
        { x: FILTER_X + 42, y: valveY },
        { x: 830, y: valveY },
        { x: 830, y: GROUND_Y - 145 },
        { x: 872, y: GROUND_Y - 145 },
      ],
      tapWaterCol,
      time,
      false,
    );

    // Stop Kran Merah (Ball Valve) di pipa Outlet
    ctx.fillStyle = "#DC2626";
    drawRoundedRect(ctx, 815, GROUND_Y - 210, 30, 12, 4);
    ctx.fill();

    // Kepala keran logam di x = 872
    ctx.fillStyle = "#64748B";
    drawRoundedRect(ctx, 864, GROUND_Y - 154, 18, 22, 4);
    ctx.fill();
    ctx.fillStyle = "#0EA5E9";
    drawRoundedRect(ctx, 856, GROUND_Y - 162, 26, 8, 3);
    ctx.fill();

    // Aliran air bersih mengucur ke ember di x = 872!
    ctx.fillStyle = tapWaterCol;
    ctx.fillRect(867, GROUND_Y - 132, 11, 118);

    // Ember air bening berkilau di kanan
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(826, GROUND_Y - 74);
    ctx.lineTo(918, GROUND_Y - 74);
    ctx.lineTo(906, GROUND_Y - 4);
    ctx.lineTo(838, GROUND_Y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = tapWaterCol;
    ctx.beginPath();
    ctx.ellipse(872, GROUND_Y - 56, 42, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (cleanOut > 0.5) {
      ctx.fillStyle = "#FEF08A";
      for (let s = 0; s < 4; s++) {
        const a = 0.4 + 0.6 * Math.abs(Math.sin(time * 6 + s));
        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(846 + s * 18, GROUND_Y - 82 - (s % 2) * 16, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
}

/**
 * TABUNG FILTER AIR FRP 1054 REALISTIS (Cutaway 4 Lapisan + 3-Way Valve + Pipa Tengah Riser + Strainer Bawah!)
 * - Air kuning masuk lewat INLET di kepala 3-Way Valve atas -> turun menembus 4 lapisan media berbutir
 * - Sampai dasar, air bening masuk Strainer Bawah -> NAIK lewat Pipa Tengah (Riser Pipe) -> keluar OUTLET kanan atas!
 */
function drawFilterTubeCutaway(ctx, time) {
  const show = progress(time, 30.0, 31.6, easeOutBack);
  if (show <= 0.02) return;

  const cx = FILTER_X;
  const topY = FILTER_TOP;
  const w = 186;
  const h = FILTER_H;
  const cleanOut = progress(time, 52.0, 56.0, easeOutCubic);
  const riserCol = lerpColor("#7DD3FC", "#38BDF8", cleanOut);

  ctx.save();
  ctx.translate(cx, topY + h / 2);
  ctx.scale(clamp(show, 0.01, 1.04), clamp(show, 0.01, 1.04));
  ctx.translate(-cx, -(topY + h / 2));

  // 1. Dudukan Kaki Hitam Tabung FRP (base skirt duduk mantap di tanah!)
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 12, topY + h - 22);
  ctx.lineTo(cx + w / 2 - 12, topY + h - 22);
  ctx.lineTo(cx + w / 2 + 6, topY + h + 8);
  ctx.lineTo(cx - w / 2 - 6, topY + h + 8);
  ctx.closePath();
  ctx.fill();

  // 2. Badan Silinder Tabung FRP 3D Berbentuk Kubah (Domed FRP Tank) + Shading Silinder
  const tankG = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  tankG.addColorStop(0, "#CBD5E1");
  tankG.addColorStop(0.25, "#F8FAFC");
  tankG.addColorStop(0.75, "#E2E8F0");
  tankG.addColorStop(1, "#94A3B8");
  ctx.fillStyle = tankG;
  drawRoundedRect(ctx, cx - w / 2, topY, w, h - 8, 62);
  ctx.fill();

  // Clip jendela cutaway di dalam tabung FRP agar 4 media rapi mengikuti lengkungan tabung
  ctx.save();
  drawRoundedRect(ctx, cx - w / 2 + 12, topY + 14, w - 24, h - 34, 52);
  ctx.clip();

  // Ruang kosong berisi air kuning di puncak kubah tabung (freeboard)
  ctx.fillStyle = "rgba(217, 119, 6, 0.42)";
  ctx.fillRect(cx - w / 2, topY, w, 66);

  // 3. 4 Lapisan Media Filter Realistis BERTEKSTUR BUTIRAN (dari atas ke bawah):
  const layers = [
    { y: topY + 64, lh: 72, bg: "#EAB308", dot1: "#FEF08A", dot2: "#A16207", label: "PASIR SILIKA", text: "#422006" },
    { y: topY + 136, lh: 74, bg: "#7C2D12", dot1: "#B45309", dot2: "#451A03", label: "MANGAN / ZEOLIT", text: "#FEF3C7" },
    { y: topY + 210, lh: 74, bg: "#1E293B", dot1: "#475569", dot2: "#020617", label: "KARBON AKTIF", text: "#F8FAFC" },
    { y: topY + 284, lh: 74, bg: "#94A3B8", dot1: "#CBD5E1", dot2: "#475569", label: "KERIKIL HALUS", text: "#0F172A" },
  ];

  for (let li = 0; li < layers.length; li++) {
    const ly = layers[li];
    ctx.fillStyle = ly.bg;
    ctx.fillRect(cx - w / 2, ly.y, w, ly.lh);

    // Tekstur butiran pasir / zeolit / karbon / kerikil deterministik!
    for (let g = 0; g < 26; g++) {
      const gx = cx - w / 2 + 16 + ((g * 31 + li * 17) % (w - 32));
      const gy = ly.y + 8 + ((g * 19 + li * 13) % (ly.lh - 16));
      const gr = li === 3 ? 4.5 : li === 0 ? 2.2 : 3.2;
      ctx.fillStyle = g % 2 === 0 ? ly.dot1 : ly.dot2;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Tetesan Air Turun di Kiri & Kanan Pipa Tengah — Berubah Warna dari KUNING -> BENING BIRU!
  for (let d = 0; d < 12; d++) {
    const cyc = (time * 0.42 + d * 0.083) % 1;
    const dy = lerp(topY + 22, topY + h - 42, cyc);
    const side = d % 2 === 0 ? -1 : 1;
    const dx = cx + side * (32 + (d % 3) * 16) + Math.sin(cyc * 10 + d) * 4;
    let col = "#D97706";
    if (cyc < 0.35) col = lerpColor("#D97706", "#EAB308", cyc / 0.35);
    else if (cyc < 0.72) col = lerpColor("#EAB308", "#7DD3FC", (cyc - 0.35) / 0.37);
    else col = "#38BDF8";

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(dx, dy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. PIPA TENGAH (RISER PIPE) + STRAINER BAWAH — Cara Kerja Asli Tabung FRP!
  // Air bening masuk strainer di dasar -> naik vertikal ke atas lewat pipa tengah!
  ctx.fillStyle = "#E2E8F0";
  ctx.fillRect(cx - 10, topY, 20, h - 44);
  ctx.fillStyle = riserCol;
  ctx.fillRect(cx - 5, topY, 10, h - 44);

  // Gelembung/aliran air bening NAIK di dalam Pipa Tengah (Riser Pipe)!
  ctx.fillStyle = "#FFFFFF";
  for (let u = 0; u < 5; u++) {
    const cyc = (time * 0.9 + u * 0.2) % 1;
    const uy = lerp(topY + h - 46, topY + 10, cyc);
    ctx.beginPath();
    ctx.arc(cx, uy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom Strainer (Saringan Bawah bergaris di ujung pipa tengah)
  ctx.fillStyle = "#F8FAFC";
  drawRoundedRect(ctx, cx - 18, topY + h - 54, 36, 26, 6);
  ctx.fill();
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  for (let s = -12; s <= 12; s += 6) {
    ctx.beginPath();
    ctx.moveTo(cx + s, topY + h - 50);
    ctx.lineTo(cx + s, topY + h - 32);
    ctx.stroke();
  }

  // Label 4 Lapisan Media (dengan pil gelap tipis agar terbaca tajam di atas butiran!)
  for (const ly of layers) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    drawRoundedRect(ctx, cx - 64, ly.y + ly.lh / 2 - 11, 128, 22, 6);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 12px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ly.label, cx, ly.y + ly.lh / 2);
  }

  ctx.restore(); // selesai clip jendela cutaway

  // Outline Tabung FRP + Highlight Kaca 3D
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, cx - w / 2, topY, w, h - 8, 62);
  ctx.stroke();

  // 6. KEPALA 3-WAY MULTIPORT VALVE DI ATAS TABUNG (Inlet Kiri, Outlet Kanan, Tuas Backwash Atas!)
  const valveY = topY - 28;
  ctx.fillStyle = "#1E293B";
  drawRoundedRect(ctx, cx - 44, valveY - 18, 88, 42, 10);
  ctx.fill();
  // Leher ulir sambungan valve ke tabung FRP
  ctx.fillStyle = "#334155";
  drawRoundedRect(ctx, cx - 28, topY - 12, 56, 18, 4);
  ctx.fill();
  // Tuas pegangan 3-Way Valve (Handle Backwash/Filter) di puncak
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, cx - 12, valveY - 30, 24, 16, 4);
  ctx.fill();
  ctx.fillStyle = "#38BDF8";
  drawRoundedRect(ctx, cx - 4, valveY - 34, 48, 9, 4);
  ctx.fill();

  // Label kecil IN / OUT di kepala valve
  ctx.fillStyle = "#FDE047";
  ctx.font = "900 11px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("IN", cx - 28, valveY + 3);
  ctx.fillStyle = "#7DD3FC";
  ctx.fillText("OUT", cx + 28, valveY + 3);

  ctx.restore();
}

/**
 * Karakter Utama: BURHAN (3D Clay-Toy, topi biru, kaos kuning-biru, ekspresif!)
 */
function drawBurhan3D(ctx, time) {
  let bx = 610;
  let mood = "smile";

  if (time < 9.5) {
    bx = 590;
    mood = "smile";
  } else if (time < 29.0) {
    bx = 590;
    mood = "shock";
  } else if (time < 56.0) {
    bx = lerp(590, 470, progress(time, 29.5, 31.2, easeInOutCubic));
    mood = "smile";
  } else {
    bx = lerp(470, 755, progress(time, 56.5, 58.2, easeInOutCubic));
    mood = "happy";
  }

  const baseY = GROUND_Y - 6;
  const bob = Math.sin(time * 3.2) * 3;

  ctx.save();
  ctx.translate(bx, baseY);

  // Bayangan lembut
  ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 11, 0, 0, Math.PI * 2);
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

  // Kaos biru cerah
  const bodyG = ctx.createLinearGradient(-38, -172, 38, -78);
  bodyG.addColorStop(0, "#3B82F6");
  bodyG.addColorStop(1, "#1D4ED8");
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

  // Wajah Burhan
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
    ctx.arc(0, headY + 10, 9, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }

  // Topi santai biru-putih khas Burhan
  ctx.fillStyle = "#0EA5E9";
  ctx.beginPath();
  ctx.arc(0, headY - 12, 38, Math.PI, Math.PI * 2);
  ctx.fill();
  drawRoundedRect(ctx, -44, headY - 16, 62, 9, 4);
  ctx.fill();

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
