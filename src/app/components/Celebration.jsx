"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const CANDLE_SPECS = [
  { id: 1, x: 0.35, y: 0.21, h: 42 },
  { id: 2, x: 0.43, y: 0.17, h: 46 },
  { id: 3, x: 0.50, y: 0.14, h: 52 },
  { id: 4, x: 0.57, y: 0.18, h: 45 },
  { id: 5, x: 0.64, y: 0.22, h: 41 },
];

const GIFTS = [
  {
    id: 1,
    side: "left",
    label: "Gift 1",
    color: "#f2b5b5",
    ribbon: "#ffffff",
    badge: "SURPRISE 01",
    emoji: "💌",
    title: "A Little Note For You",
    message:
      "Happy Birthday! Wishing you a day filled with warm smiles, gentle moments, and everything that makes you genuinely happy.",
    note: "Tap ✕ to close and open another gift.",
  },
  {
    id: 2,
    side: "left",
    label: "Gift 2",
    color: "#f9f5f2",
    ribbon: "#c9184a",
    badge: "SURPRISE 02 • LIVING PORTRAIT REVEAL",
    emoji: "✨",
    title: "A Special Memory",
    imageSrc: "/images/birthday.png",
    livingPortraitReveal: true,
    note: "Background removed on pure black — move cursor or touch to interact.",
  },
  {
    id: 3,
    side: "right",
    label: "Gift 3",
    color: "#9b2226",
    ribbon: "#e9c46a",
    badge: "SURPRISE 03",
    emoji: "📸",
    title: "Birthday Moment",
    imageSrc: "/images/1796181174123.jpg",
    fullPhotoView: true,
    note: "Tap ✕ to close and check other surprises.",
  },
  {
    id: 4,
    side: "right",
    label: "Gift 4",
    color: "#d99b78",
    ribbon: "#fff8f2",
    badge: "SURPRISE 04",
    emoji: "🎁",
    title: "Special Keepsake",
    message:
      "A little keepsake to remember how bright today felt. Whenever you want, we can put your own custom photo or message here.",
    note: "Edit GIFTS array in Celebration.jsx to personalize.",
  },
];

// Living Portrait Grid Reveal (Pure black background, character only, cursor/touch response)
function LivingPortraitReveal({ src, replayKey }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  useEffect(() => {
    let rafId;
    let cancelled = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const w = 360;
    const h = 420;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    const img = new Image();
    img.src = src;

    img.onload = () => {
      if (cancelled) return;

      const cols = 76;
      const rows = 88;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d");

      const imgAspect = img.width / img.height;
      const boxAspect = cols / rows;
      let sx = 0,
        sy = 0,
        sw = img.width,
        sh = img.height;

      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) * 0.2;
      }

      octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);

      let cells = [];
      let pixelSamplingOk = false;

      try {
        const data = octx.getImageData(0, 0, cols, rows).data;
        pixelSamplingOk = true;

        // ছবির বর্ডার থেকে ব্যাকগ্রাউন্ডের গড় রঙ বের করা
        let bgR = 0,
          bgG = 0,
          bgB = 0,
          bgCount = 0;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const isBorder = r < 4 || r >= rows - 4 || c < 4 || c >= cols - 4;
            if (!isBorder) continue;
            const idx = (r * cols + c) * 4;
            bgR += data[idx];
            bgG += data[idx + 1];
            bgB += data[idx + 2];
            bgCount++;
          }
        }
        bgR /= Math.max(1, bgCount);
        bgG /= Math.max(1, bgCount);
        bgB /= Math.max(1, bgCount);

        const cellW = w / cols;
        const cellH = h / rows;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = (r * cols + c) * 4;
            const red = data[idx];
            const green = data[idx + 1];
            const blue = data[idx + 2];
            const alpha = data[idx + 3];
            if (alpha < 40) continue;

            const nx = c / cols;
            const ny = r / rows;

            // রঙের পার্থক্য ও স্যাচুরেশন/ডার্কনেস দিয়ে ব্যাকগ্রাউন্ড বাদ দিয়ে ক্যারেক্টার রাখা
            const diffFromBg = Math.hypot(red - bgR, green - bgG, blue - bgB);
            const maxCh = Math.max(red, green, blue);
            const minCh = Math.min(red, green, blue);
            const saturation = maxCh > 0 ? (maxCh - minCh) / maxCh : 0;
            const luma = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;

            // ওপরের-বামের ফাঁকা জায়গা ও হালকা ধূসর-সাদা ব্যাকগ্রাউন্ড বাদ দেওয়া
            const isLightNeutralBg = diffFromBg < 36 && saturation < 0.22 && luma > 0.45;
            const isTopLeftEmpty = ny < 0.34 && nx < 0.36 && saturation < 0.25;
            const isBottomLeftEmpty = ny > 0.78 && nx < 0.22 && saturation < 0.25;

            if (isLightNeutralBg || isTopLeftEmpty || isBottomLeftEmpty) continue;
            if (diffFromBg < 20 && saturation < 0.18) continue;

            const bx = (c + 0.5) * cellW;
            const by = (r + 0.5) * cellH;

            cells.push({
              bx,
              by,
              ox: (Math.random() - 0.5) * 42,
              oy: (Math.random() - 0.5) * 42,
              red,
              green,
              blue,
              luma,
              phase: Math.random() * Math.PI * 2,
              delay: Math.min(2.1, ny * 1.1 + Math.abs(nx - 0.52) * 0.55 + Math.random() * 0.6),
              dur: 1.0 + Math.random() * 0.65,
            });
          }
        }
      } catch {
        pixelSamplingOk = false;
      }

      if (!pixelSamplingOk || cells.length === 0) {
        const cellW = w / cols;
        const cellH = h / rows;
        for (let r = 8; r < rows - 6; r++) {
          for (let c = 18; c < cols - 8; c++) {
            const bx = (c + 0.5) * cellW;
            const by = (r + 0.5) * cellH;
            cells.push({
              bx,
              by,
              ox: (Math.random() - 0.5) * 32,
              oy: (Math.random() - 0.5) * 32,
              red: 235,
              green: 195,
              blue: 175,
              luma: 0.75,
              phase: Math.random() * Math.PI * 2,
              delay: Math.min(2.0, (r / rows) * 1.1 + Math.random() * 0.5),
              dur: 1.0 + Math.random() * 0.6,
            });
          }
        }
      }

      const t0 = performance.now();
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
      const cellW = w / cols;
      const dotMaxR = Math.min(cellW * 0.56, 3.2);

      const renderFrame = (now) => {
        if (cancelled) return;
        const elapsed = (now - t0) / 1000;

        // একদম পিওর ব্ল্যাক ব্যাকগ্রাউন্ড
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, w, h);

        const ptr = pointerRef.current;

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const p = (elapsed - cell.delay) / cell.dur;
          if (p <= 0) continue;

          const t = Math.min(1, p);
          const e = easeOutCubic(t);

          const breathX = Math.sin(now * 0.0022 + cell.phase) * (0.45 + (1 - t) * 2.0);
          const breathY = Math.cos(now * 0.0019 + cell.phase) * (0.45 + (1 - t) * 2.0);

          let x = cell.bx + cell.ox * (1 - e) + breathX;
          let y = cell.by + cell.oy * (1 - e) + breathY;

          if (ptr.active) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 56 && dist > 0.1) {
              const push = ((56 - dist) / 56) * 7;
              x += (dx / dist) * push;
              y += (dy / dist) * push;
            }
          }

          const shimmer = 0.86 + 0.14 * Math.sin(now * 0.005 + cell.phase);
          const dotR = Math.max(1.15, Math.min(dotMaxR, (1.15 + cell.luma * 2.1) * shimmer));

          const settle = Math.min(1, Math.max(0, (t - 0.25) / 0.75));
          const rCol = Math.round(242 + (cell.red - 242) * settle);
          const gCol = Math.round(236 + (cell.green - 236) * settle);
          const bCol = Math.round(248 + (cell.blue - 248) * settle);

          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${0.35 + 0.65 * e})`;
          ctx.fill();
        }

        rafId = requestAnimationFrame(renderFrame);
      };

      rafId = requestAnimationFrame(renderFrame);
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [src, replayKey]);

  const updatePointer = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    pointerRef.current = {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
      active: true,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={updatePointer}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      onTouchMove={updatePointer}
      onTouchStart={updatePointer}
      onTouchEnd={() => {
        pointerRef.current.active = false;
      }}
      style={{
        width: "100%",
        maxWidth: "360px",
        height: "auto",
        aspectRatio: "360 / 420",
        borderRadius: "14px",
        background: "#000000",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.7)",
        display: "block",
        margin: "0 auto",
        touchAction: "none",
      }}
    />
  );
}

// রেফারেন্স ছবির স্টাইলে রিয়েলিস্টিক কেক + মোমবাতি + ধোঁয়া ক্যানভাসে আঁকার ফাংশন
function drawRealisticCakeScene(
  ctx,
  width,
  height,
  candles,
  timeMs,
  cutLine,
  cutPiece
) {
  ctx.clearRect(0, 0, width, height);

  const cx = width * 0.5;
  const baseY = height * 0.78;
  const cakeW = Math.min(width * 0.68, 250);
  const cakeH = 126;
  const rxTop = cakeW * 0.5;
  const ryTop = cakeW * 0.165;
  const topY = baseY - cakeH;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 12, rxTop + 26, ryTop + 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(70, 42, 30, 0.22)";
  ctx.fill();

  const plateGrad = ctx.createLinearGradient(0, baseY - 2, 0, baseY + 24);
  plateGrad.addColorStop(0, "#ffffff");
  plateGrad.addColorStop(0.7, "#ece4dc");
  plateGrad.addColorStop(1, "#cfc3b8");
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 8, rxTop + 20, ryTop + 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = plateGrad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(150, 130, 115, 0.35)";
  ctx.stroke();
  ctx.restore();

  const drawCakeCylinder = (targetCtx) => {
    const bodyGrad = targetCtx.createLinearGradient(cx - rxTop, 0, cx + rxTop, 0);
    bodyGrad.addColorStop(0, "#e2c49e");
    bodyGrad.addColorStop(0.24, "#f9ead6");
    bodyGrad.addColorStop(0.55, "#fff6ea");
    bodyGrad.addColorStop(0.82, "#eed2b0");
    bodyGrad.addColorStop(1, "#d8b68e");

    targetCtx.beginPath();
    targetCtx.moveTo(cx - rxTop, topY);
    targetCtx.lineTo(cx - rxTop, baseY);
    targetCtx.ellipse(cx, baseY, rxTop, ryTop, 0, Math.PI, 0, true);
    targetCtx.lineTo(cx + rxTop, topY);
    targetCtx.ellipse(cx, topY, rxTop, ryTop, 0, 0, Math.PI, false);
    targetCtx.closePath();
    targetCtx.fillStyle = bodyGrad;
    targetCtx.fill();

    targetCtx.save();
    targetCtx.fillStyle = "#9b182e";
    targetCtx.textAlign = "center";
    targetCtx.font = "italic bold 19px Georgia, serif";
    targetCtx.fillText("Happy", cx, topY + 52);
    targetCtx.fillText("Birthday", cx, topY + 72);
    targetCtx.font = "bold 16px Georgia, serif";
    targetCtx.fillText("♡", cx, topY + 91);

    const hearts = [
      [cx - 66, topY + 34, 9],
      [cx - 52, topY + 62, 8],
      [cx - 74, topY + 86, 9],
      [cx + 62, topY + 38, 9],
      [cx + 76, topY + 66, 8],
      [cx + 56, topY + 90, 9],
    ];
    hearts.forEach(([hx, hy, sz]) => {
      targetCtx.fillStyle = "#c9183a";
      targetCtx.font = `${sz}px sans-serif`;
      targetCtx.fillText("♥", hx, hy);
    });

    const pearls = [
      [cx - 42, topY + 42],
      [cx - 78, topY + 56],
      [cx - 34, topY + 94],
      [cx + 44, topY + 46],
      [cx + 72, topY + 92],
      [cx + 36, topY + 102],
    ];
    pearls.forEach(([px, py]) => {
      targetCtx.beginPath();
      targetCtx.arc(px, py, 2.1, 0, Math.PI * 2);
      targetCtx.fillStyle = "#fff8ee";
      targetCtx.fill();
    });
    targetCtx.restore();

    const botCount = 15;
    for (let i = 0; i <= botCount; i++) {
      const ang = Math.PI * (i / botCount);
      const bx = cx - Math.cos(ang) * rxTop;
      const by = baseY + Math.sin(ang) * ryTop - 2;
      const rGrad = targetCtx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 10);
      rGrad.addColorStop(0, "#ffe0e9");
      rGrad.addColorStop(0.65, "#f48fb1");
      rGrad.addColorStop(1, "#d85a82");
      targetCtx.beginPath();
      targetCtx.arc(bx, by, 9.5, 0, Math.PI * 2);
      targetCtx.fillStyle = rGrad;
      targetCtx.fill();
    }

    const topGrad = targetCtx.createRadialGradient(cx, topY - 4, 8, cx, topY, rxTop);
    topGrad.addColorStop(0, "#fff2f6");
    topGrad.addColorStop(0.7, "#ffd6e3");
    topGrad.addColorStop(1, "#f7a1bd");
    targetCtx.beginPath();
    targetCtx.ellipse(cx, topY, rxTop, ryTop, 0, 0, Math.PI * 2);
    targetCtx.fillStyle = topGrad;
    targetCtx.fill();

    const ringCount = 24;
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (rxTop - 7);
      const sy = topY + Math.sin(a) * (ryTop - 3);
      const sGrad = targetCtx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, 10.5);
      sGrad.addColorStop(0, "#ffe5ec");
      sGrad.addColorStop(0.6, "#f284a8");
      sGrad.addColorStop(1, "#cf4c76");
      targetCtx.beginPath();
      targetCtx.arc(sx, sy, 9.5, 0, Math.PI * 2);
      targetCtx.fillStyle = sGrad;
      targetCtx.fill();
    }

    const berries = [
      [cx - 56, topY - 8],
      [cx - 12, topY - 14],
      [cx + 34, topY - 10],
      [cx + 68, topY - 2],
      [cx - 26, topY + 6],
    ];
    berries.forEach(([stx, sty]) => {
      targetCtx.save();
      targetCtx.fillStyle = "#3a6b35";
      targetCtx.beginPath();
      targetCtx.ellipse(stx - 3, sty - 6, 6, 2.5, -0.4, 0, Math.PI * 2);
      targetCtx.ellipse(stx + 4, sty - 6, 6, 2.5, 0.4, 0, Math.PI * 2);
      targetCtx.fill();

      const bGrad = targetCtx.createRadialGradient(stx - 2, sty - 2, 1, stx, sty + 2, 11);
      bGrad.addColorStop(0, "#ff4d6d");
      bGrad.addColorStop(0.75, "#c9184a");
      bGrad.addColorStop(1, "#7a0c28");
      targetCtx.beginPath();
      targetCtx.moveTo(stx, sty - 5);
      targetCtx.quadraticCurveTo(stx + 11, sty - 2, stx, sty + 11);
      targetCtx.quadraticCurveTo(stx - 11, sty - 2, stx, sty - 5);
      targetCtx.fillStyle = bGrad;
      targetCtx.fill();
      targetCtx.restore();
    });
  };

  if (!cutPiece) {
    drawCakeCylinder(ctx);

    if (cutLine && cutLine.p1 && cutLine.p2) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cutLine.p1.x, cutLine.p1.y);
      ctx.lineTo(cutLine.p2.x, cutLine.p2.y);
      ctx.strokeStyle = "#c9184a";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.moveTo(cutPiece.poly[0].x, cutPiece.poly[0].y);
    for (let i = 1; i < cutPiece.poly.length; i++) {
      ctx.lineTo(cutPiece.poly[i].x, cutPiece.poly[i].y);
    }
    ctx.closePath();
    ctx.clip("evenodd");
    drawCakeCylinder(ctx);
    ctx.restore();

    ctx.save();
    ctx.translate(cutPiece.offsetX, cutPiece.offsetY);
    ctx.beginPath();
    ctx.moveTo(cutPiece.poly[0].x, cutPiece.poly[0].y);
    for (let i = 1; i < cutPiece.poly.length; i++) {
      ctx.lineTo(cutPiece.poly[i].x, cutPiece.poly[i].y);
    }
    ctx.closePath();
    ctx.save();
    ctx.clip();
    drawCakeCylinder(ctx);
    ctx.strokeStyle = "rgba(110, 40, 25, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  candles.forEach((c, idx) => {
    const mx = width * c.x;
    const myTop = topY - c.h + 10;
    const myBot = topY + 6;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(mx + 2, myBot + 1, 4, 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(mx - 3.2, myTop, 6.4, myBot - myTop, 2);
    ctx.fillStyle = "#fff9f2";
    ctx.fill();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "#e5989b";
    ctx.stroke();

    ctx.strokeStyle = "#f2849e";
    ctx.lineWidth = 1.6;
    for (let sy = myTop + 6; sy < myBot - 2; sy += 8) {
      ctx.beginPath();
      ctx.moveTo(mx - 3, sy);
      ctx.lineTo(mx + 3, sy + 3);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(mx, myTop);
    ctx.lineTo(mx, myTop - 5);
    ctx.strokeStyle = "#2b2d42";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    if (c.lit) {
      const flicker = Math.sin(timeMs * 0.022 + idx * 1.7) * 2.2;
      const scaleY = 1 + Math.cos(timeMs * 0.019 + idx) * 0.1;

      const glow = ctx.createRadialGradient(
        mx,
        myTop - 13,
        1,
        mx,
        myTop - 13,
        18
      );
      glow.addColorStop(0, "rgba(255, 214, 102, 0.65)");
      glow.addColorStop(1, "rgba(255, 159, 28, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(mx, myTop - 13, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(mx, myTop - 5);
      ctx.rotate((flicker * Math.PI) / 180);
      ctx.scale(1, scaleY);
      const flameGrad = ctx.createLinearGradient(0, 0, 0, -20);
      flameGrad.addColorStop(0, "#ff9f1c");
      flameGrad.addColorStop(0.55, "#ffd166");
      flameGrad.addColorStop(1, "#fff8d6");
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(6.5, -3, 5.5, -13, 0, -20);
      ctx.bezierCurveTo(-5.5, -13, -6.5, -3, 0, 0);
      ctx.fillStyle = flameGrad;
      ctx.fill();
      ctx.restore();
    }

    if (!c.lit && c.smokeStart) {
      const elapsed = (timeMs - c.smokeStart) / 1000;
      if (elapsed >= 0 && elapsed < 2.2) {
        for (let p = 0; p < 4; p++) {
          const pAge = elapsed - p * 0.18;
          if (pAge > 0 && pAge < 1.6) {
            const alpha = Math.max(0, (1 - pAge / 1.6) * 0.55);
            const sx = mx + Math.sin(pAge * 4 + p) * 7;
            const sy = myTop - 7 - pAge * 36;
            const sr = 2.5 + pAge * 6;
            ctx.beginPath();
            ctx.arc(sx, sy, sr, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(165, 165, 175, ${alpha})`;
            ctx.fill();
          }
        }
      }
    }

    ctx.restore();
  });
}

export default function Celebration({ onComplete, onNext }) {
  const [phase, setPhase] = useState("wish");
  const [candles, setCandles] = useState(
    CANDLE_SPECS.map((c) => ({ ...c, lit: true, smokeStart: null }))
  );

  const [cutLine, setCutLine] = useState(null);
  const [cutPiece, setCutPiece] = useState(null);
  const [draggingPiece, setDraggingPiece] = useState(false);

  const [openedIds, setOpenedIds] = useState([]);
  const [selectedGift, setSelectedGift] = useState(null);
  const [replayKey, setReplayKey] = useState(0);
  const [particles, setParticles] = useState([]);

  const canvasRef = useRef(null);
  const dragStartRef = useRef(null);
  const pieceDragStartRef = useRef(null);

  const spawnCelebration = useCallback(() => {
    const palette = ["#ff4d8d", "#ffd166", "#c9184a", "#ffffff", "#ff8fab", "#a8dadc"];
    const list = Array.from({ length: 65 }).map((_, i) => ({
      id: i,
      kind: i % 2 === 0 ? "confetti" : "snow",
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2.6 + Math.random() * 2.2,
      size: i % 2 === 0 ? 7 + Math.random() * 6 : 5 + Math.random() * 6,
      color: palette[i % palette.length],
      drift: (Math.random() - 0.5) * 90,
    }));
    setParticles(list);
  }, []);

  useEffect(() => {
    let rafId;
    const render = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const targetW = Math.max(1, Math.floor(rect.width * dpr));
        const targetH = Math.max(1, Math.floor(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext("2d");
        ctx.save();
        ctx.scale(dpr, dpr);
        drawRealisticCakeScene(
          ctx,
          rect.width,
          rect.height,
          candles,
          now,
          cutLine,
          cutPiece
        );
        ctx.restore();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [candles, cutLine, cutPiece]);

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleCanvasClick = (e) => {
    if (phase !== "wish") return;
    const pt = getCanvasPoint(e);
    const canvas = canvasRef.current;
    if (!pt || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const topY = rect.height * 0.78 - 126;

    for (const c of candles) {
      if (!c.lit) continue;
      const mx = rect.width * c.x;
      const flameY = topY - c.h + 2;
      if (Math.hypot(pt.x - mx, pt.y - flameY) <= 28) {
        setCandles((prev) => {
          const next = prev.map((item) =>
            item.id === c.id
              ? { ...item, lit: false, smokeStart: performance.now() }
              : item
          );
          if (next.every((item) => !item.lit)) {
            setTimeout(() => setPhase("cut"), 450);
          }
          return next;
        });
        break;
      }
    }
  };

  const buildCutPolygon = (p1, p2, rect) => {
    const cx = rect.width * 0.5;
    const baseY = rect.height * 0.78;
    const cakeW = Math.min(rect.width * 0.68, 250);
    const cakeH = 126;
    const topY = baseY - cakeH;
    const leftEdge = cx - cakeW * 0.5;
    const rightEdge = cx + cakeW * 0.5;

    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * 34;
    const ny = (dx / len) * 34;

    const startX = Math.max(leftEdge, Math.min(rightEdge, p1.x));
    const startY = Math.max(topY - 12, Math.min(baseY + 12, p1.y));
    const endX = Math.max(leftEdge, Math.min(rightEdge, p2.x));
    const endY = Math.max(topY - 12, Math.min(baseY + 12, p2.y));

    const poly = [
      { x: startX, y: startY },
      { x: endX, y: endY },
      { x: endX + nx, y: endY + ny },
      { x: startX + nx, y: startY + ny },
    ];

    return {
      poly,
      offsetX: (nx / 34) * 20,
      offsetY: (ny / 34) * 20,
    };
  };

  const handlePointerDown = (e) => {
    const pt = getCanvasPoint(e);
    if (!pt) return;

    if (cutPiece) {
      pieceDragStartRef.current = {
        x: pt.x - cutPiece.offsetX,
        y: pt.y - cutPiece.offsetY,
      };
      setDraggingPiece(true);
      return;
    }

    if (phase !== "cut") return;
    dragStartRef.current = pt;
    setCutLine({ p1: pt, p2: pt });
  };

  const handlePointerMove = (e) => {
    const pt = getCanvasPoint(e);
    if (!pt) return;

    if (draggingPiece && cutPiece && pieceDragStartRef.current) {
      setCutPiece({
        ...cutPiece,
        offsetX: pt.x - pieceDragStartRef.current.x,
        offsetY: pt.y - pieceDragStartRef.current.y,
      });
      return;
    }

    if (phase !== "cut" || !dragStartRef.current) return;
    setCutLine({ p1: dragStartRef.current, p2: pt });
  };

  const handlePointerUp = () => {
    if (draggingPiece) {
      setDraggingPiece(false);
      pieceDragStartRef.current = null;
      return;
    }

    if (phase === "cut" && cutLine && canvasRef.current) {
      const dist = Math.hypot(cutLine.p2.x - cutLine.p1.x, cutLine.p2.y - cutLine.p1.y);
      if (dist > 24) {
        const rect = canvasRef.current.getBoundingClientRect();
        const piece = buildCutPolygon(cutLine.p1, cutLine.p2, rect);
        setCutPiece(piece);
        setCutLine(null);
        setPhase("done");
        spawnCelebration();
      } else {
        setCutLine(null);
      }
    }
    dragStartRef.current = null;
  };

  const handleGiftClick = (gift) => {
    setSelectedGift(gift);
    if (gift.livingPortraitReveal) {
      setReplayKey((k) => k + 1);
    }
    if (!openedIds.includes(gift.id)) {
      setOpenedIds((prev) => [...prev, gift.id]);
    }
  };

  const leftGifts = GIFTS.filter((g) => g.side === "left");
  const rightGifts = GIFTS.filter((g) => g.side === "right");

  return (
    <div className="ref-scene-root">
      <style>{`
        .ref-scene-root {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 14px 12px 20px;
          background:
            linear-gradient(145deg, rgba(255, 246, 225, 0.35) 0%, transparent 45%),
            linear-gradient(180deg, #ead8c8 0%, #dfc3ae 52%, #d3b29b 100%);
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: Georgia, "Times New Roman", serif;
        }

        .bg-balloons-top {
          position: relative;
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          pointer-events: none;
          z-index: 5;
        }

        .bal-pair {
          display: flex;
          gap: 10px;
        }

        .bal-item {
          position: relative;
          width: 34px;
          height: 42px;
          border-radius: 50% 50% 45% 45%;
          background: radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.78), var(--bc));
          box-shadow: 0 6px 12px rgba(60, 32, 20, 0.16);
          animation: balFloat 3.4s ease-in-out infinite;
        }
        .bal-item::after {
          content: "";
          position: absolute;
          bottom: -15px;
          left: 50%;
          width: 1px;
          height: 15px;
          background: rgba(90, 52, 38, 0.38);
        }
        .bal-item:nth-child(2) {
          margin-top: 8px;
          animation-delay: 1s;
        }

        @keyframes balFloat {
          0%, 100% { transform: translateY(0) rotate(-2.5deg); }
          50% { transform: translateY(-6px) rotate(2.5deg); }
        }

        .top-guide-box {
          position: relative;
          z-index: 15;
          text-align: center;
          max-width: 540px;
          margin: 2px auto 6px;
        }

        .guide-main-title {
          margin: 0 0 5px;
          font-size: clamp(1.45rem, 4vw, 2.1rem);
          color: #6b1924;
          font-weight: 700;
        }

        .guide-sub-text {
          margin: 0 auto;
          display: inline-block;
          font-size: clamp(0.84rem, 2.3vw, 0.96rem);
          color: #492b23;
          background: rgba(255, 250, 245, 0.86);
          padding: 4px 14px;
          border-radius: 999px;
          border: 1px solid rgba(155, 36, 52, 0.25);
        }

        .center-table-area {
          position: relative;
          width: 100%;
          max-width: 920px;
          margin: auto;
          padding: 28px 10px 18px;
          border-radius: 22px;
          background:
            radial-gradient(ellipse at 50% 35%, rgba(255, 255, 255, 0.72), transparent 68%),
            repeating-linear-gradient(
              115deg,
              rgba(170, 145, 130, 0.14) 0px,
              rgba(170, 145, 130, 0.14) 3px,
              transparent 3px,
              transparent 22px
            ),
            linear-gradient(180deg, #f4ede6 0%, #e4d8ce 100%);
          box-shadow:
            0 14px 30px rgba(55, 28, 18, 0.2),
            inset 0 2px 6px rgba(255, 255, 255, 0.85);
          display: grid;
          grid-template-columns: 1fr minmax(250px, 340px) 1fr;
          align-items: center;
          gap: 8px;
          z-index: 10;
        }

        @media (max-width: 640px) {
          .center-table-area {
            grid-template-columns: 78px 1fr 78px;
            padding: 18px 6px 14px;
            gap: 4px;
          }
        }

        .side-gifts-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          z-index: 12;
        }

        .gift-trigger-btn {
          background: none;
          border: none;
          padding: 3px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.2s ease;
        }
        .gift-trigger-btn:hover,
        .gift-trigger-btn:active {
          transform: translateY(-4px) scale(1.05);
        }

        .gift-3d-box {
          position: relative;
          width: 58px;
          height: 48px;
          border-radius: 6px;
          background: var(--gbg);
          box-shadow: 0 8px 14px rgba(45, 22, 16, 0.24), inset 0 2px 3px rgba(255, 255, 255, 0.45);
        }

        @media (max-width: 640px) {
          .gift-3d-box {
            width: 48px;
            height: 40px;
          }
        }

        .gift-3d-lid {
          position: absolute;
          top: -6px;
          left: -2px;
          width: calc(100% + 4px);
          height: 11px;
          border-radius: 5px;
          background: var(--gbg);
          filter: brightness(1.06);
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.15);
        }

        .gift-rib-v {
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%);
          width: 9px;
          height: calc(100% + 6px);
          background: var(--grb);
          z-index: 2;
        }

        .gift-rib-h {
          position: absolute;
          top: 50%;
          left: 0;
          transform: translateY(-50%);
          width: 100%;
          height: 8px;
          background: var(--grb);
          z-index: 1;
        }

        .gift-bow-top {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.9rem;
          z-index: 3;
        }

        .gift-caption-tag {
          margin-top: 5px;
          font-size: 0.68rem;
          font-weight: 700;
          color: #492b23;
          background: rgba(255, 252, 248, 0.88);
          padding: 2px 7px;
          border-radius: 999px;
        }

        .cake-canvas-holder {
          position: relative;
          width: 100%;
          height: 255px;
          display: flex;
          align-items: center;
          justify-content: center;
          touch-action: none;
          cursor: ${cutPiece ? "grab" : phase === "cut" ? "crosshair" : "pointer"};
        }

        .cake-canvas-el {
          width: 100%;
          height: 100%;
          display: block;
        }

        .bottom-bar {
          position: relative;
          z-index: 15;
          text-align: center;
          margin-top: 6px;
        }

        .bottom-status-txt {
          margin: 0;
          font-size: 0.84rem;
          color: #492b23;
          font-weight: 600;
        }

        .next-step-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #c9184a, #800f2f);
          color: #ffffff;
          border: none;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(128, 15, 47, 0.35);
        }

        .gift-modal-bg {
          position: fixed;
          inset: 0;
          background: rgba(14, 10, 12, 0.82);
          backdrop-filter: blur(6px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
        }

        .gift-modal-panel {
          position: relative;
          width: 100%;
          max-width: 540px;
          max-height: 92dvh;
          overflow-y: auto;
          background: linear-gradient(180deg, #fffdfb 0%, #fdf0f3 100%);
          border-radius: 22px;
          padding: 24px 16px 20px;
          text-align: center;
          box-shadow: 0 22px 50px rgba(0, 0, 0, 0.5);
          border: 2px solid #f4acb7;
          box-sizing: border-box;
        }

        .gift-modal-panel.dark-stage {
          background: #000000;
          border-color: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }

        .gift-close-btn {
          position: sticky;
          float: right;
          top: 0;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: #ffe5ec;
          color: #9b182e;
          font-size: 1.15rem;
          font-weight: 800;
          cursor: pointer;
          z-index: 10;
        }

        .gift-modal-panel.dark-stage .gift-close-btn {
          background: rgba(255, 255, 255, 0.15);
          color: #ffffff;
        }

        .gift-modal-badge {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #9b182e;
          background: #ffe5ec;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 8px;
        }

        .gift-modal-panel.dark-stage .gift-modal-badge {
          background: rgba(255, 255, 255, 0.14);
          color: #ffd6e5;
        }

        .gift-modal-emoji {
          font-size: 2.6rem;
          margin-bottom: 6px;
        }

        .gift-modal-h3 {
          margin: 0 0 10px;
          font-size: 1.32rem;
          color: #3a141e;
          clear: both;
        }

        .gift-modal-panel.dark-stage .gift-modal-h3 {
          color: #ffffff;
        }

        .gift-modal-p {
          margin: 0 0 12px;
          font-size: 0.95rem;
          line-height: 1.55;
          color: #543039;
        }

        .full-note-photo {
          width: 100%;
          max-height: 68dvh;
          object-fit: contain;
          border-radius: 14px;
          background: #f6efe9;
          box-shadow: 0 10px 24px rgba(45, 18, 25, 0.2);
          display: block;
          margin: 0 auto 10px;
        }

        .replay-reveal-btn {
          margin-top: 10px;
          margin-bottom: 6px;
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.28);
          padding: 6px 16px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }

        .gift-modal-note {
          margin: 6px 0 0;
          font-size: 0.8rem;
          color: #9b182e;
          font-style: italic;
        }

        .gift-modal-panel.dark-stage .gift-modal-note {
          color: #b8b8c4;
        }

        .celebrate-drop {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 75;
          animation: dropFall linear infinite;
        }

        .celebrate-drop.confetti {
          border-radius: 2px;
        }

        .celebrate-drop.snow {
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 35%, rgba(255, 255, 255, 0.15) 100%);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
        }

        @keyframes dropFall {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--dx), 106vh, 0) rotate(580deg); opacity: 0.85; }
        }
      `}</style>

      {particles.map((p) => (
        <span
          key={p.id}
          className={`celebrate-drop ${p.kind}`}
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: p.kind === "confetti" ? `${p.size * 0.62}px` : `${p.size}px`,
            backgroundColor: p.kind === "confetti" ? p.color : undefined,
            "--dx": `${p.drift}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      <div className="bg-balloons-top">
        <div className="bal-pair">
          <div className="bal-item" style={{ "--bc": "#ff8fab" }} />
          <div className="bal-item" style={{ "--bc": "#ffd166" }} />
        </div>
        <div className="bal-pair">
          <div className="bal-item" style={{ "--bc": "#c9184a" }} />
          <div className="bal-item" style={{ "--bc": "#f4acb7" }} />
        </div>
      </div>

      <div className="top-guide-box">
        {phase === "wish" && (
          <>
            <h2 className="guide-main-title">Make a Wish! ✨</h2>
            <p className="guide-sub-text">
              Tap the flame on each candle to blow it out.
            </p>
          </>
        )}

        {phase === "cut" && (
          <>
            <h2 className="guide-main-title">Swipe to Cut the Cake! 🔪</h2>
            <p className="guide-sub-text">
              Drag your finger/cursor inside box to slice...
            </p>
          </>
        )}

        {phase === "done" && (
          <>
            <h2 className="guide-main-title">Happy Birthday! 🎉❄️</h2>
            <p className="guide-sub-text">
              Drag the cut piece anywhere or tap any gift box to open!
            </p>
          </>
        )}
      </div>

      <div className="center-table-area">
        <div className="side-gifts-col">
          {leftGifts.map((gift) => {
            const opened = openedIds.includes(gift.id);
            return (
              <button
                key={gift.id}
                type="button"
                className="gift-trigger-btn"
                onClick={() => handleGiftClick(gift)}
              >
                <div
                  className="gift-3d-box"
                  style={{ "--gbg": gift.color, "--grb": gift.ribbon }}
                >
                  <span className="gift-bow-top">🎀</span>
                  <div className="gift-3d-lid" />
                  <div className="gift-rib-v" />
                  <div className="gift-rib-h" />
                </div>
                <span className="gift-caption-tag">
                  {opened ? "Opened ✓" : gift.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="cake-canvas-holder">
          <canvas
            ref={canvasRef}
            className="cake-canvas-el"
            onClick={handleCanvasClick}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
          />
        </div>

        <div className="side-gifts-col">
          {rightGifts.map((gift) => {
            const opened = openedIds.includes(gift.id);
            return (
              <button
                key={gift.id}
                type="button"
                className="gift-trigger-btn"
                onClick={() => handleGiftClick(gift)}
              >
                <div
                  className="gift-3d-box"
                  style={{ "--gbg": gift.color, "--grb": gift.ribbon }}
                >
                  <span className="gift-bow-top">🎀</span>
                  <div className="gift-3d-lid" />
                  <div className="gift-rib-v" />
                  <div className="gift-rib-h" />
                </div>
                <span className="gift-caption-tag">
                  {opened ? "Opened ✓" : gift.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bottom-bar">
        <p className="bottom-status-txt">
          {phase === "wish"
            ? `Candles lit: ${candles.filter((c) => c.lit).length} / ${candles.length} • Gifts opened: ${openedIds.length}/4`
            : `Gifts opened: ${openedIds.length} / 4`}
        </p>

        {phase === "done" && (onComplete || onNext) && (
          <button
            type="button"
            className="next-step-btn"
            onClick={() => (onComplete ? onComplete() : onNext())}
          >
            Continue Surprise 💖
          </button>
        )}
      </div>

      {selectedGift && (
        <div className="gift-modal-bg" onClick={() => setSelectedGift(null)}>
          <div
            className={`gift-modal-panel ${selectedGift.livingPortraitReveal ? "dark-stage" : ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gift-close-btn"
              onClick={() => setSelectedGift(null)}
              aria-label="Close"
            >
              ✕
            </button>
            <span className="gift-modal-badge">{selectedGift.badge}</span>
            {!selectedGift.imageSrc && (
              <div className="gift-modal-emoji">{selectedGift.emoji}</div>
            )}
            <h3 className="gift-modal-h3">{selectedGift.title}</h3>

            {selectedGift.livingPortraitReveal && selectedGift.imageSrc ? (
              <>
                <LivingPortraitReveal
                  src={selectedGift.imageSrc}
                  replayKey={replayKey}
                />
                <button
                  type="button"
                  className="replay-reveal-btn"
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  ↻ Replay Reveal
                </button>
              </>
            ) : selectedGift.imageSrc ? (
              <img
                src={selectedGift.imageSrc}
                alt={selectedGift.title}
                className="full-note-photo"
              />
            ) : (
              <p className="gift-modal-p">{selectedGift.message}</p>
            )}

            <p className="gift-modal-note">{selectedGift.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
