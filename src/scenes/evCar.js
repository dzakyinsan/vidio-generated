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
 * Film Animasi 1-Shot (95 Detik) — Tersinkron dengan Voiceover:
 * "Bagaimana Mobil Listrik Bekerja?"
 *
 * Alur (sesuai audio assets/audio/voiceover-ev-car.mp3):
 *  - Babak 1 (0 - 17.6s)    : Wide jauh -> zoom mobil listrik melaju senyap tanpa suara mesin & asap
 *  - Babak 2 (17.6 - 25.3s) : Bedah sasis skateboard floor vs ruang mesin mobil bensin
 *  - Babak 3 (25.3 - 41.2s) : Baterai Lithium-ion (DC) di lantai + pipa pendingin zig-zag & chip BMS
 *  - Babak 4 (41.2 - 56.1s) : Kabel oranye -> Inverter (mengubah DC ke AC 3 fasa + atur tenaga gas)
 *  - Babak 5 (56.1 - 78.2s) : Macro Motor Listrik (tanpa busi/piston -> stator tembaga + rotor magnet + gigi reduksi)
 *  - Babak 6 (78.2 - 95.0s) : Regenerative Braking (aliran hijau isi baterai saat ngerem) + Penutup
 */

const ROAD_Y = 1140;

const CAMERA_KEYFRAMES = [
  { time: 0.0, x: 540, y: 900, zoom: 0.72 },
  { time: 3.0, x: 540, y: 900, zoom: 0.72 },
  { time: 7.5, x: 540, y: 940, zoom: 1.05, ease: easeInOutCubic },
  { time: 17.6, x: 540, y: 940, zoom: 1.05 },
  { time: 19.2, x: 540, y: 960, zoom: 1.15, ease: easeInOutCubic }, // Bedah sasis & kap depan kosong
  { time: 24.8, x: 540, y: 960, zoom: 1.15 },
  { time: 26.2, x: 520, y: 1085, zoom: 1.85, ease: easeInOutCubic }, // Zoom ke Baterai Kolong Mobil
  { time: 40.6, x: 520, y: 1085, zoom: 1.85 },
  { time: 42.0, x: 650, y: 1030, zoom: 2.0, ease: easeInOutCubic }, // Pan ke Inverter
  { time: 55.5, x: 650, y: 1030, zoom: 2.0 },
  { time: 57.0, x: 745, y: 1070, zoom: 2.25, ease: easeInOutCubic }, // Macro Motor Listrik (Stator + Rotor)
  { time: 77.6, x: 745, y: 1070, zoom: 2.25 },
  { time: 79.0, x: 560, y: 1015, zoom: 1.35, ease: easeInOutCubic }, // Regenerative Braking
  { time: 87.5, x: 560, y: 1015, zoom: 1.35 },
  { time: 89.2, x: 540, y: 940, zoom: 1.0, ease: easeInOutCubic }, // Wide Penutup
  { time: 95.0, x: 540, y: 940, zoom: 1.0 },
];

export function drawEvCarScene(ctx, time, width, height) {
  const camera = evaluateCamera(CAMERA_KEYFRAMES, time);

  ctx.save();
  applyCamera(ctx, camera, width, height);

  // 1. Latar Rumah Indonesia Hangat (Genteng Terakota, Dinding Kuning, Tanaman) & Jalan Paving
  drawIndonesianHouseBackdrop(ctx, time);

  // 2. Wallbox Charger di Dinding Carport (0-12s)
  drawWallCharger(ctx, time);

  // 3. Mobil Listrik + Mode Cutaway X-Ray (Baterai, Coolant, Inverter, Motor Tembaga & Regen!)
  drawElectricCarCutaway(ctx, time);

  // 4. Karakter Kaos Biru (persis gaya tokoh di video referensi!)
  drawBlueShirtGuy(ctx, time);

  ctx.restore();

  // 5. Label Singkat Ringkas di Atas Layar (hanya muncul saat bagian tersebut dijelaskan!)
  const pill = getStagePill(time);
  if (pill) {
    drawAutoPill(
      ctx,
      width / 2,
      height * 0.165,
      pill.text,
      "900 26px Arial, sans-serif",
      pill.bg,
      pill.fg,
      pill.border,
      52,
    );
  }
}

function getStagePill(t) {
  if (t >= 25.3 && t <= 41.0) {
    return {
      text: "🔋 BATERAI LITHIUM (DC) + PENDINGIN & BMS",
      bg: "rgba(15,23,42,0.92)",
      fg: "#7DD3FC",
      border: "#38BDF8",
    };
  }
  if (t >= 41.2 && t <= 55.8) {
    return {
      text: "⚡ INVERTER: UBAH DC → AC 3 FASA",
      bg: "rgba(180,83,9,0.92)",
      fg: "#FEF08A",
      border: "#F59E0B",
    };
  }
  if (t >= 56.1 && t <= 78.0) {
    return {
      text: "🧲 MOTOR LISTRIK: MEDAN MAGNET BERPUTAR",
      bg: "rgba(2,132,199,0.94)",
      fg: "#FFFFFF",
      border: "#7DD3FC",
    };
  }
  if (t >= 78.2 && t <= 87.5) {
    return {
      text: "♻️ REGENERATIVE BRAKING: NGEREM = NGECAS!",
      bg: "rgba(21,128,61,0.94)",
      fg: "#FFFFFF",
      border: "#86EFAC",
    };
  }
  return null;
}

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
  const w = Math.max(210, ctx.measureText(text).width + 48);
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

function drawIndonesianHouseBackdrop(ctx, time) {
  // Langit cerah
  const skyG = ctx.createLinearGradient(0, -100, 0, ROAD_Y);
  skyG.addColorStop(0, "#60A5FA");
  skyG.addColorStop(0.7, "#BAE6FD");
  skyG.addColorStop(1, "#E0F2FE");
  ctx.fillStyle = skyG;
  ctx.fillRect(-300, -180, 1700, ROAD_Y + 200);
  drawCloud(ctx, 200 + Math.sin(time * 0.25) * 20, 400, 0.9, "#FFFFFF", 0.9);
  drawCloud(
    ctx,
    840 + Math.sin(time * 0.2 + 1) * 18,
    430,
    0.85,
    "#FFFFFF",
    0.85,
  );

  // Rumah kuning hangat + genteng terakota (persis suasana rumah referensi!)
  ctx.fillStyle = "#EAB308";
  ctx.fillRect(100, 680, 880, ROAD_Y - 680);
  ctx.fillStyle = "#D97706";
  ctx.fillRect(100, 680, 880, 26);
  // Jendela hijau gelap
  ctx.fillStyle = "#1E293B";
  drawRoundedRect(ctx, 250, 760, 155, 165, 8);
  ctx.fill();
  ctx.strokeStyle = "#14532D";
  ctx.lineWidth = 10;
  ctx.stroke();
  drawRoundedRect(ctx, 645, 760, 155, 165, 8);
  ctx.fill();
  ctx.stroke();

  // Atap Genteng Terakota
  ctx.fillStyle = "#C2410C";
  ctx.beginPath();
  ctx.moveTo(40, 690);
  ctx.lineTo(540, 500);
  ctx.lineTo(1040, 690);
  ctx.closePath();
  ctx.fill();

  // Pot tanaman bunga pink di halaman
  ctx.fillStyle = "#9A3412";
  drawRoundedRect(ctx, 470, ROAD_Y - 46, 54, 46, 6);
  ctx.fill();
  ctx.fillStyle = "#16A34A";
  ctx.beginPath();
  ctx.arc(497, ROAD_Y - 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#F472B6";
  for (const [fx, fy] of [
    [-12, -10],
    [10, -14],
    [0, 4],
  ]) {
    ctx.beginPath();
    ctx.arc(497 + fx, ROAD_Y - 64 + fy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Jalan paving halaman
  ctx.fillStyle = "#94A3B8";
  ctx.fillRect(-300, ROAD_Y, 1700, 760);
  ctx.fillStyle = "#64748B";
  ctx.fillRect(-300, ROAD_Y, 1700, 18);
}

function drawWallCharger(ctx, time) {
  if (time > 14.0) return;
  const cx = 145;
  const cy = 920;
  ctx.fillStyle = "#F8FAFC";
  drawRoundedRect(ctx, cx - 26, cy - 42, 52, 84, 10);
  ctx.fill();
  ctx.fillStyle = "#22C55E";
  ctx.beginPath();
  ctx.arc(cx, cy - 12, 8, 0, Math.PI * 2);
  ctx.fill();

  // Kabel charger melengkung ke mobil (tercolok 0 - 10s)
  if (time < 10.5) {
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 40);
    ctx.quadraticCurveTo(cx + 60, ROAD_Y - 25, 290, ROAD_Y - 110);
    ctx.stroke();
  }
}

function drawElectricCarCutaway(ctx, time) {
  const xray =
    progress(time, 15.2, 17.6, easeInOutCubic) *
    (1 - progress(time, 86.8, 89.2, easeInOutCubic));
  const hoodOpen =
    progress(time, 18.0, 19.6, easeOutCubic) * (1 - progress(time, 23.6, 25.0));
  const isRegen = time >= 78.0 && time <= 87.6;
  const driveSpeed = time >= 0.0 && time < 95.0 ? (isRegen ? 6 : 20) : 0;

  // Mobil diam di x=550 (efek jalan bergerak di roda & background saat ngebut)
  const carX = 550;
  const carY = ROAD_Y - 12;

  ctx.save();
  ctx.translate(carX, carY);

  // Bayangan bawah mobil
  ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, 6, 290, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. BODI MOBIL LISTRIK PUTIH-BIRU (Transparan saat mode X-Ray!)
  ctx.save();
  ctx.globalAlpha = 1 - xray * 0.82;
  ctx.fillStyle = "#F8FAFC";
  drawRoundedRect(ctx, -275, -145, 550, 110, 32);
  ctx.fill();
  // Atap & kaca mobil aerodinamis
  ctx.beginPath();
  ctx.moveTo(-165, -145);
  ctx.lineTo(-95, -230);
  ctx.lineTo(135, -230);
  ctx.lineTo(220, -145);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#0F172A";
  ctx.beginPath();
  ctx.moveTo(-140, -145);
  ctx.lineTo(-82, -214);
  ctx.lineTo(122, -214);
  ctx.lineTo(192, -145);
  ctx.closePath();
  ctx.fill();

  // Kap depan (Frunk) terbuka di Babak 2 (15.2 - 23s) -> KOSONG!
  if (hoodOpen > 0.02) {
    ctx.save();
    ctx.translate(155, -145);
    ctx.rotate(-0.65 * hoodOpen);
    ctx.fillStyle = "#E2E8F0";
    drawRoundedRect(ctx, 0, -10, 115, 14, 6);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#0EA5E9";
    ctx.font = "900 18px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KOSONG! (FRUNK)", 200, -170);
  }
  ctx.restore();

  // 2. KOMPONEN DALAM CUTAWAY (Terlihat jelas saat X-Ray!)
  if (xray > 0.05) {
    ctx.save();
    ctx.globalAlpha = xray;

    // A. BATERAI LITHIUM-ION RAKSASA DI KOLONG LANTAI (x = -180 .. +80, y = -68 .. -30)
    ctx.fillStyle = "#0F172A";
    drawRoundedRect(ctx, -180, -72, 260, 44, 8);
    ctx.fill();
    ctx.strokeStyle = isRegen ? "#22C55E" : "#38BDF8";
    ctx.lineWidth = 3;
    ctx.stroke();
    // Sel-sel silinder baterai berjejer
    for (let b = 0; b < 11; b++) {
      ctx.fillStyle = isRegen ? "#4ADE80" : "#0EA5E9";
      drawRoundedRect(ctx, -168 + b * 22, -64, 15, 28, 3);
      ctx.fill();
    }
    // Pipa cairan pendingin biru muda di bawah baterai
    ctx.strokeStyle = "#7DD3FC";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-175, -32);
    ctx.lineTo(75, -32);
    ctx.stroke();

    // B. INVERTER (x = 95 .. 175, y = -132 .. -86)
    ctx.fillStyle = "#D97706";
    drawRoundedRect(ctx, 88, -135, 86, 48, 8);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 13px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("INVERTER", 131, -116);
    ctx.fillText("DC → AC", 131, -99);

    // Kabel oranye tegangan tinggi + aliran partikel listrik!
    ctx.strokeStyle = "#F97316";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(60, -72);
    ctx.lineTo(88, -110);
    ctx.moveTo(174, -110);
    ctx.lineTo(195, -72);
    ctx.stroke();

    // Aliran partikel listrik (Biru maju saat gas, Hijau balik ke baterai saat Regenerative Braking!)
    const flowCol = isRegen ? "#4ADE80" : "#FDE047";
    const dir = isRegen ? -1 : 1;
    ctx.fillStyle = flowCol;
    for (let f = 0; f < 5; f++) {
      const p = (((time * 1.4 * dir + f * 0.2) % 1) + 1) % 1;
      const fx = lerp(20, 195, p);
      const fy = -88 + Math.sin(p * Math.PI) * -22;
      ctx.beginPath();
      ctx.arc(fx, fy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // C. MOTOR LISTRIK CUTAWAY (Stator Kumparan Tembaga + Rotor Magnet Berputar di x = 195, y = -58!)
    ctx.save();
    ctx.translate(195, -58);
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    // 6 Kumparan Stator Tembaga menyala bergantian!
    for (let c = 0; c < 6; c++) {
      const a = (c / 6) * Math.PI * 2;
      const pulse = 0.55 + 0.45 * Math.sin(time * 14 - c);
      ctx.fillStyle = `rgba(249, 115, 22, ${pulse})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 30, Math.sin(a) * 30, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Rotor Magnetik Berputar Cepat di Tengah!
    ctx.rotate(time * (isRegen ? 6 : 16));
    ctx.fillStyle = "#38BDF8";
    drawRoundedRect(ctx, -16, -6, 32, 12, 4);
    ctx.fill();
    ctx.fillStyle = "#EF4444";
    drawRoundedRect(ctx, -6, -16, 12, 32, 4);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // Lampu rem menyala merah saat Regenerative Braking!
  if (isRegen) {
    ctx.fillStyle = "#EF4444";
    drawRoundedRect(ctx, -278, -110, 14, 28, 4);
    ctx.fill();
  }

  // 3. Roda Depan & Belakang berputar
  for (const wx of [-175, 195]) {
    ctx.save();
    ctx.translate(wx, -34);
    ctx.rotate(time * driveSpeed);
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawBlueShirtGuy(ctx, time) {
  if (time > 15.2 && time < 87.5) return;
  const x = 845;
  const y = ROAD_Y - 10;
  const bob = Math.sin(time * 3.2) * 3;

  ctx.save();
  ctx.translate(x, y);
  // Celana pendek hitam & kaki
  ctx.fillStyle = "#E8B98E";
  drawRoundedRect(ctx, -22, -74, 16, 74, 6);
  ctx.fill();
  drawRoundedRect(ctx, 6, -74, 16, 74, 6);
  ctx.fill();
  ctx.fillStyle = "#0F172A";
  drawRoundedRect(ctx, -28, -96, 56, 46, 8);
  ctx.fill();
  // Kaos biru khas referensi
  ctx.fillStyle = "#0284C7";
  drawRoundedRect(ctx, -36, -182 + bob, 72, 92, 18);
  ctx.fill();
  // Kepala
  ctx.fillStyle = "#E8B98E";
  ctx.beginPath();
  ctx.arc(0, -216 + bob, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1E1B18";
  ctx.beginPath();
  ctx.arc(0, -226 + bob, 33, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
