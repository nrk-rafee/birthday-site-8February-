"use client";
import React, { useState, useRef, useCallback, useEffect } from "react";

const GALLERY_PHOTOS = [
  { src: "/images/pic1.jpg", caption: "Moment 01 • Where the story begins" },
  { src: "/images/pic2.jpg", caption: "Moment 02 • A little spark of joy" },
  { src: "/images/pic4.jpeg", caption: "Moment 03 • Caught in golden light" },
  { src: "/images/IMG-20240119-WA0003.jpg", caption: "Moment 04 • A memory worth keeping" },
  { src: "/images/pic3.jpg", caption: "Moment 05 • Pure warmth & smiles" },
  { src: "/images/IMG-20240119-WA0004.jpg", caption: "Moment 06 • Quietly unforgettable" },
  { src: "/images/IMG-20240119-WA0009.jpg", caption: "Moment 07 • A frame full of heart" },
  { src: "/images/pic5.jpg", caption: "Moment 08 • Soft & timeless" },
  { src: "/images/pic6 (1).jpg", caption: "Moment 09 • One of a kind" },
  { src: "/images/pic8.jpg", caption: "Moment 10 • Always a favorite" },
];

const AMBIENT_BUTTERFLIES = [
  { id: 1, top: "14%", left: "8%", color: "#f9a8c9", hi: "#ffe4f0", sh: "#c95b88", dur: "7.5s", delay: "0s", dx: "28px", dy: "-18px" },
  { id: 2, top: "22%", left: "84%", color: "#9ee6e3", hi: "#e0fffd", sh: "#489b97", dur: "8.4s", delay: "-2.2s", dx: "-32px", dy: "16px" },
  { id: 3, top: "54%", left: "6%", color: "#ffd180", hi: "#fff1cf", sh: "#c98b34", dur: "7.9s", delay: "-1.1s", dx: "24px", dy: "20px" },
  { id: 4, top: "62%", left: "87%", color: "#f7a1c4", hi: "#ffe0ed", sh: "#b84676", dur: "8.8s", delay: "-3.4s", dx: "-26px", dy: "-22px" },
  { id: 5, top: "36%", left: "12%", color: "#d5b8ff", hi: "#f3eaff", sh: "#865ec4", dur: "9.2s", delay: "-4.1s", dx: "20px", dy: "-14px" },
  { id: 6, top: "78%", left: "82%", color: "#f9c0d8", hi: "#fff0f6", sh: "#c45a85", dur: "7.6s", delay: "-1.7s", dx: "-22px", dy: "-16px" },
];

function AmbientButterfly({ item }) {
  return (
    <div
      className="pg-amb-bf"
      style={{
        top: item.top,
        left: item.left,
        "--abf-dur": item.dur,
        "--abf-delay": item.delay,
        "--abf-dx": item.dx,
        "--abf-dy": item.dy,
        "--abf-main": item.color,
        "--abf-hi": item.hi,
        "--abf-sh": item.sh,
      }}
      aria-hidden="true"
    >
      <div className="pg-amb-bf-tilt">
        <div className="pg-amb-bf-wing pg-amb-bf-wing-l">
          <span className="pg-amb-bf-fore" />
          <span className="pg-amb-bf-hind" />
        </div>
        <div className="pg-amb-bf-body">
          <span className="pg-amb-bf-ant pg-amb-bf-ant-l" />
          <span className="pg-amb-bf-ant pg-amb-bf-ant-r" />
          <span className="pg-amb-bf-core" />
        </div>
        <div className="pg-amb-bf-wing pg-amb-bf-wing-r">
          <span className="pg-amb-bf-fore" />
          <span className="pg-amb-bf-hind" />
        </div>
      </div>
    </div>
  );
}

// ==========================================
// FULL-SCREEN BOTANICAL SAKURA FLOWER ANIMATION
// ==========================================
function SakuraBranchBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    let rafId;
    let cancelled = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const buildBranchData = (w, h) => {
      const baseX = w * 0.66;
      const baseY = h * 0.96;
      const scale = Math.min(w, h) / 420;

      const mainCurve = [
        { x: baseX, y: baseY, r: 10.5 * scale },
        { x: baseX - 24 * scale, y: baseY - 95 * scale, r: 8.5 * scale },
        { x: baseX - 52 * scale, y: baseY - 195 * scale, r: 6.4 * scale },
        { x: baseX - 78 * scale, y: baseY - 295 * scale, r: 4.2 * scale },
      ];

      const subBranches = [
        {
          startT: 0.28,
          pts: [
            { x: baseX - 18 * scale, y: baseY - 76 * scale, r: 6.2 * scale },
            { x: baseX - 72 * scale, y: baseY - 118 * scale, r: 4.5 * scale },
            { x: baseX - 122 * scale, y: baseY - 156 * scale, r: 2.6 * scale },
          ],
          delay: 1.2,
        },
        {
          startT: 0.45,
          pts: [
            { x: baseX - 34 * scale, y: baseY - 132 * scale, r: 5.8 * scale },
            { x: baseX + 16 * scale, y: baseY - 178 * scale, r: 4.1 * scale },
            { x: baseX + 58 * scale, y: baseY - 224 * scale, r: 2.3 * scale },
          ],
          delay: 1.8,
        },
        {
          startT: 0.66,
          pts: [
            { x: baseX - 54 * scale, y: baseY - 204 * scale, r: 5.0 * scale },
            { x: baseX - 106 * scale, y: baseY - 246 * scale, r: 3.3 * scale },
            { x: baseX - 148 * scale, y: baseY - 282 * scale, r: 1.9 * scale },
          ],
          delay: 2.4,
        },
        {
          startT: 0.78,
          pts: [
            { x: baseX - 66 * scale, y: baseY - 252 * scale, r: 4.4 * scale },
            { x: baseX - 24 * scale, y: baseY - 296 * scale, r: 2.8 * scale },
            { x: baseX + 6 * scale, y: baseY - 332 * scale, r: 1.7 * scale },
          ],
          delay: 2.9,
        },
      ];

      const sampleQuad = (p0, p1, p2, t) => {
        const mt = 1 - t;
        return {
          x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
          y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
        };
      };

      const mainPath = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const pt = sampleQuad(mainCurve[0], mainCurve[1], mainCurve[3], t);
        mainPath.push({
          x: pt.x + (mainCurve[2].x - (mainCurve[0].x + mainCurve[3].x) * 0.5) * Math.sin(t * Math.PI) * 0.45,
          y: pt.y,
          r: (10.5 * (1 - t) + 3.6 * t) * scale,
        });
      }

      const blossoms = [
        { x: baseX - 118 * scale, y: baseY - 154 * scale, size: 24 * scale, rot: -0.35, bloomAt: 5.2, isBud: false },
        { x: baseX - 88 * scale, y: baseY - 132 * scale, size: 21 * scale, rot: 0.45, bloomAt: 5.6, isBud: false },
        { x: baseX + 54 * scale, y: baseY - 220 * scale, size: 25 * scale, rot: 0.25, bloomAt: 5.9, isBud: false },
        { x: baseX + 20 * scale, y: baseY - 182 * scale, size: 22 * scale, rot: -0.5, bloomAt: 6.3, isBud: false },
        { x: baseX - 144 * scale, y: baseY - 278 * scale, size: 23 * scale, rot: -0.2, bloomAt: 6.6, isBud: false },
        { x: baseX - 108 * scale, y: baseY - 250 * scale, size: 26 * scale, rot: 0.55, bloomAt: 6.9, isBud: false },
        { x: baseX - 78 * scale, y: baseY - 295 * scale, size: 22 * scale, rot: 0.1, bloomAt: 7.2, isBud: false },
        { x: baseX - 24 * scale, y: baseY - 294 * scale, size: 20 * scale, rot: -0.4, bloomAt: 7.5, isBud: false },
        { x: baseX + 6 * scale, y: baseY - 332 * scale, size: 15 * scale, rot: 0.3, bloomAt: 4.3, isBud: true },
        { x: baseX - 154 * scale, y: baseY - 288 * scale, size: 14 * scale, rot: -0.6, bloomAt: 4.1, isBud: true },
        { x: baseX + 64 * scale, y: baseY - 232 * scale, size: 14 * scale, rot: 0.4, bloomAt: 4.5, isBud: true },
        { x: baseX - 62 * scale, y: baseY - 318 * scale, size: 13 * scale, rot: -0.15, bloomAt: 4.7, isBud: true },
      ];

      const motes = Array.from({ length: 34 }).map((_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.4,
        speedY: 7 + Math.random() * 11,
        driftX: (Math.random() - 0.5) * 14,
        phase: idx * 0.85,
        isPetal: idx % 5 === 0,
      }));

      return { mainPath, subBranches, blossoms, motes, scale };
    };

    let data = buildBranchData(window.innerWidth, window.innerHeight);
    const t0 = performance.now();
    const fullBloomTime = 8.4;

    const handleResize = () => {
      if (!canvasRef.current) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvasRef.current.width = Math.floor(w * dpr);
      canvasRef.current.height = Math.floor(h * dpr);
      data = buildBranchData(w, h);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const drawSakuraFlower = (ctx, x, y, size, rot, openAmt, sway) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot + sway);

      const petals = 5;
      for (let p = 0; p < petals; p++) {
        const ang = (p * Math.PI * 2) / petals;
        const pScale = 0.35 + 0.65 * openAmt;
        ctx.save();
        ctx.rotate(ang);
        ctx.scale(pScale, pScale);

        const grad = ctx.createRadialGradient(0, -size * 0.35, 1, 0, -size * 0.55, size * 0.85);
        grad.addColorStop(0, "#fff5f8");
        grad.addColorStop(0.55, "#f9bfd4");
        grad.addColorStop(1, "#e589ad");

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-size * 0.48, -size * 0.25, -size * 0.52, -size * 0.92, -size * 0.08, -size);
        // Subtle sakura petal notch
        ctx.lineTo(0, -size * 0.84);
        ctx.lineTo(size * 0.08, -size);
        ctx.bezierCurveTo(size * 0.52, -size * 0.92, size * 0.48, -size * 0.25, 0, 0);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = "rgba(186, 86, 126, 0.28)";
        ctx.lineWidth = 0.7;
        ctx.stroke();

        ctx.restore();
      }

      if (openAmt > 0.35) {
        const stamenAlpha = Math.min(1, (openAmt - 0.35) / 0.65);
        ctx.globalAlpha = stamenAlpha;
        const stamens = 10;
        for (let s = 0; s < stamens; s++) {
          const sa = (s * Math.PI * 2) / stamens;
          const len = size * (0.28 + (s % 2) * 0.08);
          const sx = Math.cos(sa) * len;
          const sy = Math.sin(sa) * len;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = "#d95d8a";
          ctx.lineWidth = 0.8;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = "#ffd166";
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const drawBud = (ctx, x, y, size, rot, openAmt, sway) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot + sway);
      const swell = 1 + openAmt * 0.35;
      ctx.scale(swell, swell);

      const grad = ctx.createRadialGradient(0, -size * 0.3, 1, 0, -size * 0.4, size);
      grad.addColorStop(0, "#ffe4ee");
      grad.addColorStop(0.65, "#f29cb9");
      grad.addColorStop(1, "#c95b84");

      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(-size * 0.65, -size * 0.2, -size * 0.45, -size * 1.05, 0, -size * 1.25);
      ctx.bezierCurveTo(size * 0.45, -size * 1.05, size * 0.65, -size * 0.2, 0, 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (now) => {
      if (cancelled || !canvasRef.current) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvasRef.current.width / dpr;
      const h = canvasRef.current.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      const elapsed = (now - t0) / 1000;
      const growT = Math.min(elapsed, fullBloomTime);
      const breeze = Math.sin(elapsed * 1.15) * 0.025;

      const bgGrad = ctx.createRadialGradient(w * 0.58, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      bgGrad.addColorStop(0, "#24131c");
      bgGrad.addColorStop(0.55, "#140b12");
      bgGrad.addColorStop(1, "#090509");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Ambient floating golden & petal particles
      for (let i = 0; i < data.motes.length; i++) {
        const m = data.motes[i];
        const yPos = ((m.y - elapsed * m.speedY) % h + h) % h;
        const xPos = m.x + Math.sin(elapsed * 0.9 + m.phase) * m.driftX;
        const pulse = 0.35 + 0.45 * Math.sin(elapsed * 2.1 + m.phase);

        if (m.isPetal) {
          ctx.save();
          ctx.translate(xPos, yPos);
          ctx.rotate(elapsed * 1.2 + m.phase);
          ctx.beginPath();
          ctx.ellipse(0, 0, m.r * 1.8, m.r * 0.95, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 198, 220, ${pulse * 0.75})`;
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(xPos, yPos, m.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 216, 155, ${pulse})`;
          ctx.fill();
        }
      }

      // Main branch & wireframe growth
      const stemProg = Math.min(1, growT / 3.4);
      const visibleCount = Math.max(2, Math.floor(stemProg * data.mainPath.length));

      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < visibleCount - 1; i++) {
        const pA = data.mainPath[i];
        const pB = data.mainPath[i + 1];
        const swayA = breeze * (i / data.mainPath.length);
        const swayB = breeze * ((i + 1) / data.mainPath.length);

        ctx.beginPath();
        ctx.moveTo(pA.x + swayA * 90, pA.y);
        ctx.lineTo(pB.x + swayB * 90, pB.y);
        ctx.strokeStyle = "#4b2c2a";
        ctx.lineWidth = pA.r * 1.65;
        ctx.stroke();

        // Subtle botanical wireframe overlay early in growth
        if (growT < 5.2) {
          const wireAlpha = Math.max(0, 1 - Math.max(0, growT - 2.6) / 2.6) * 0.55;
          ctx.strokeStyle = `rgba(245, 185, 175, ${wireAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.strokeRect(
            Math.min(pA.x, pB.x) - pA.r * 0.6,
            Math.min(pA.y, pB.y) - 2,
            Math.abs(pB.x - pA.x) + pA.r * 1.2,
            Math.abs(pB.y - pA.y) + 4
          );
        }
      }

      // Secondary branches
      data.subBranches.forEach((sb) => {
        const localP = Math.max(0, Math.min(1, (growT - sb.delay) / 2.2));
        if (localP <= 0) return;

        ctx.beginPath();
        ctx.moveTo(sb.pts[0].x, sb.pts[0].y);
        const midX = sb.pts[0].x + (sb.pts[1].x - sb.pts[0].x) * Math.min(1, localP * 1.3);
        const midY = sb.pts[0].y + (sb.pts[1].y - sb.pts[0].y) * Math.min(1, localP * 1.3);
        ctx.lineTo(midX, midY);
        if (localP > 0.5) {
          const t2 = (localP - 0.5) * 2;
          ctx.lineTo(
            sb.pts[1].x + (sb.pts[2].x - sb.pts[1].x) * t2,
            sb.pts[1].y + (sb.pts[2].y - sb.pts[1].y) * t2
          );
        }
        ctx.strokeStyle = "#563330";
        ctx.lineWidth = sb.pts[0].r;
        ctx.stroke();
      });
      ctx.restore();

      // Sakura blossoms & buds (once bloomed, stays open and gently sways)
      data.blossoms.forEach((b, idx) => {
        if (growT < b.bloomAt - 1.2) return;
        const localOpen = Math.max(0, Math.min(1, (growT - (b.bloomAt - 1.2)) / 2.4));
        const smoothOpen = localOpen * localOpen * (3 - 2 * localOpen);
        const individualSway = breeze * 1.4 + Math.sin(elapsed * 1.7 + idx) * 0.03;

        if (b.isBud) {
          drawBud(ctx, b.x, b.y, b.size, b.rot, smoothOpen, individualSway);
        } else {
          drawSakuraFlower(ctx, b.x, b.y, b.size, b.rot, smoothOpen, individualSway);
        }
      });

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pg-sakura-canvas"
      aria-hidden="true"
    />
  );
}

export default function PhotoGallery({ onNext, onComplete, onContinue }) {
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [turnProgress, setTurnProgress] = useState(0);
  const [isTurning, setIsTurning] = useState(false);
  const [hasSeenLastPhoto, setHasSeenLastPhoto] = useState(false);

  const rafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerAutoPageTurn = useCallback(() => {
    if (isTurning || currentIndex >= GALLERY_PHOTOS.length - 1) return;

    setIsTurning(true);
    const startTime = performance.now();
    const duration = 760;

    const step = (now) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      const eased =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      setTurnProgress(eased);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setCurrentIndex((prev) => {
          const nextIdx = Math.min(GALLERY_PHOTOS.length - 1, prev + 1);
          if (nextIdx >= GALLERY_PHOTOS.length - 1) {
            setHasSeenLastPhoto(true);
          }
          return nextIdx;
        });
        setTurnProgress(0);
        setIsTurning(false);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [currentIndex, isTurning]);

  const handleOpenBook = () => {
    setIsBookOpen(true);
    setCurrentIndex(0);
    setTurnProgress(0);
    setIsTurning(false);
    if (GALLERY_PHOTOS.length <= 1) {
      setHasSeenLastPhoto(true);
    }
  };

  const handlePageTouchOrClick = () => {
    if (!isBookOpen || isTurning) return;
    if (currentIndex < GALLERY_PHOTOS.length - 1) {
      triggerAutoPageTurn();
    } else {
      setHasSeenLastPhoto(true);
    }
  };

  const handleNextClick = () => {
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
    if (typeof onContinue === "function") return onContinue();
  };

  const activePhoto = GALLERY_PHOTOS[currentIndex];
  const nextPhoto =
    currentIndex < GALLERY_PHOTOS.length - 1
      ? GALLERY_PHOTOS[currentIndex + 1]
      : null;

  const flipAngle = -turnProgress * 168;
  const pageCurveLift = Math.sin(turnProgress * Math.PI) * 24;
  const nextPageScale = 0.955 + turnProgress * 0.045;
  const nextPageBrightness = 0.88 + turnProgress * 0.12;
  const sheetOpacity =
    turnProgress > 0.82 ? Math.max(0, 1 - (turnProgress - 0.82) / 0.18) : 1;

  return (
    <section className="pg-gallery-root">
      <style>{`
        .pg-gallery-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 28px 16px 46px;
          background: #0d070b;
          color: #fff8f5;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: "Georgia", "Times New Roman", serif;
          overflow-x: hidden;
          user-select: none;
          -webkit-user-select: none;
        }

        .pg-sakura-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }

        .pg-ambient-butterflies-layer {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 4;
        }

        /* Ambient flying butterflies around the album */
        .pg-amb-bf {
          position: absolute;
          animation: pgAbfFloat var(--abf-dur, 8s) ease-in-out var(--abf-delay, 0s) infinite;
        }

        .pg-amb-bf-tilt {
          position: relative;
          width: 42px;
          height: 36px;
          animation: pgAbfTilt 1.3s ease-in-out infinite alternate;
        }

        .pg-amb-bf-wing {
          position: absolute;
          top: 4px;
          width: 19px;
          height: 26px;
        }

        .pg-amb-bf-wing-l {
          left: 2px;
          transform-origin: 100% 52%;
          animation: pgAbfFlapL 0.2s ease-in-out infinite alternate;
        }

        .pg-amb-bf-wing-r {
          right: 2px;
          transform-origin: 0% 52%;
          animation: pgAbfFlapR 0.2s ease-in-out infinite alternate;
        }

        .pg-amb-bf-fore {
          position: absolute;
          top: 0;
          width: 18px;
          height: 16px;
          background: linear-gradient(145deg, var(--abf-hi), var(--abf-main) 65%, var(--abf-sh));
          border: 0.7px solid rgba(255, 255, 255, 0.55);
        }

        .pg-amb-bf-wing-l .pg-amb-bf-fore {
          right: 0;
          border-radius: 85% 25% 18% 72% / 85% 30% 15% 65%;
        }

        .pg-amb-bf-wing-r .pg-amb-bf-fore {
          left: 0;
          border-radius: 25% 85% 72% 18% / 30% 85% 65% 15%;
        }

        .pg-amb-bf-hind {
          position: absolute;
          bottom: 1px;
          width: 14px;
          height: 12px;
          background: linear-gradient(160deg, var(--abf-main), var(--abf-sh));
          border: 0.6px solid rgba(255, 255, 255, 0.35);
        }

        .pg-amb-bf-wing-l .pg-amb-bf-hind {
          right: 1px;
          border-radius: 20% 70% 85% 45%;
        }

        .pg-amb-bf-wing-r .pg-amb-bf-hind {
          left: 1px;
          border-radius: 70% 20% 45% 85%;
        }

        .pg-amb-bf-body {
          position: absolute;
          left: 50%;
          top: 8px;
          width: 3px;
          height: 16px;
          transform: translateX(-50%);
          border-radius: 999px;
          background: #2b131d;
          z-index: 3;
        }

        .pg-amb-bf-core {
          position: absolute;
          top: -2px;
          left: 50%;
          width: 4px;
          height: 4px;
          transform: translateX(-50%);
          border-radius: 50%;
          background: #2b131d;
        }

        .pg-amb-bf-ant {
          position: absolute;
          top: -6px;
          width: 5px;
          height: 6px;
          border-top: 0.9px solid rgba(255, 235, 242, 0.8);
        }

        .pg-amb-bf-ant-l {
          right: 1px;
          border-right: 0.9px solid rgba(255, 235, 242, 0.8);
          border-top-right-radius: 5px;
          transform: rotate(-12deg);
        }

        .pg-amb-bf-ant-r {
          left: 1px;
          border-left: 0.9px solid rgba(255, 235, 242, 0.8);
          border-top-left-radius: 5px;
          transform: rotate(12deg);
        }

        @keyframes pgAbfFlapL {
          0% { transform: scaleX(1) rotate(-3deg); }
          100% { transform: scaleX(0.32) rotate(7deg); }
        }

        @keyframes pgAbfFlapR {
          0% { transform: scaleX(1) rotate(3deg); }
          100% { transform: scaleX(0.32) rotate(-7deg); }
        }

        @keyframes pgAbfTilt {
          0% { transform: rotate(-10deg); }
          100% { transform: rotate(11deg); }
        }

        @keyframes pgAbfFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(0.95);
          }
          50% {
            transform: translate3d(var(--abf-dx, 20px), var(--abf-dy, -16px), 0) scale(1.04);
          }
        }

        .pg-header {
          position: relative;
          z-index: 2;
          text-align: center;
          margin-bottom: 18px;
          max-width: 520px;
        }

        .pg-kicker {
          margin: 0 0 6px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #f6b8d0;
        }

        .pg-title {
          margin: 0 0 6px;
          font-size: clamp(1.65rem, 4.6vw, 2.35rem);
          font-weight: 600;
          color: #fff6f9;
          text-shadow: 0 4px 18px rgba(0, 0, 0, 0.55);
        }

        .pg-subtitle {
          margin: 0;
          font-size: clamp(0.88rem, 2.2vw, 1rem);
          color: rgba(255, 234, 242, 0.85);
          font-style: italic;
        }

        /* Unique Botanical Keepsake Album Cover */
        .pg-cover-btn {
          position: relative;
          z-index: 2;
          width: min(88vw, 372px);
          aspect-ratio: 3 / 3.95;
          border: none;
          padding: 0;
          background: transparent;
          cursor: pointer;
          perspective: 1500px;
          -webkit-tap-highlight-color: transparent;
        }

        .pg-cover-card {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 10px 24px 24px 10px;
          background:
            radial-gradient(circle at 28% 20%, rgba(255, 198, 222, 0.18), transparent 48%),
            radial-gradient(circle at 80% 78%, rgba(244, 204, 134, 0.16), transparent 52%),
            linear-gradient(145deg, #5e1b30 0%, #3a0e1d 55%, #230711 100%);
          box-shadow:
            0 28px 60px rgba(0, 0, 0, 0.62),
            0 0 0 1px rgba(247, 212, 145, 0.25),
            inset 12px 0 20px rgba(0, 0, 0, 0.48);
          display: flex;
          padding: 20px 18px 20px 26px;
          box-sizing: border-box;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
        }

        .pg-cover-btn:hover .pg-cover-card {
          transform: translateY(-6px) rotateY(-4deg);
          box-shadow:
            0 34px 68px rgba(0, 0, 0, 0.72),
            0 0 28px rgba(246, 184, 208, 0.22);
        }

        .pg-cover-rings {
          position: absolute;
          left: 7px;
          top: 16px;
          bottom: 16px;
          width: 14px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }

        .pg-cover-ring {
          width: 14px;
          height: 7px;
          border-radius: 999px;
          background: linear-gradient(90deg, #b88a44, #fff0c2, #9b6e2c);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
        }

        .pg-cover-inner {
          position: relative;
          width: 100%;
          height: 100%;
          border: 1px solid rgba(247, 212, 145, 0.55);
          border-radius: 8px 18px 18px 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 22px 16px;
          box-sizing: border-box;
          background: linear-gradient(
            180deg,
            rgba(255, 240, 246, 0.05) 0%,
            rgba(247, 212, 145, 0.03) 50%,
            rgba(255, 240, 246, 0.06) 100%
          );
        }

        .pg-corner-flourish {
          position: absolute;
          width: 22px;
          height: 22px;
          border-color: rgba(247, 212, 145, 0.82);
          pointer-events: none;
        }
        .pg-corner-tl {
          top: -1px;
          left: -1px;
          border-top: 2px solid;
          border-left: 2px solid;
          border-top-left-radius: 8px;
        }
        .pg-corner-tr {
          top: -1px;
          right: -1px;
          border-top: 2px solid;
          border-right: 2px solid;
          border-top-right-radius: 16px;
        }
        .pg-corner-bl {
          bottom: -1px;
          left: -1px;
          border-bottom: 2px solid;
          border-left: 2px solid;
          border-bottom-left-radius: 8px;
        }
        .pg-corner-br {
          bottom: -1px;
          right: -1px;
          border-bottom: 2px solid;
          border-right: 2px solid;
          border-bottom-right-radius: 16px;
        }

        .pg-cover-badge {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.66rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #f6d18b;
        }

        .pg-cover-center {
          text-align: center;
        }

        .pg-cover-medallion {
          width: 66px;
          height: 66px;
          margin: 0 auto 12px;
          border-radius: 50%;
          border: 1px solid rgba(247, 212, 145, 0.55);
          background: radial-gradient(circle, rgba(255, 198, 222, 0.2), rgba(35, 7, 17, 0.65));
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.85rem;
          box-shadow: 0 0 22px rgba(246, 184, 208, 0.22);
        }

        .pg-cover-h3 {
          margin: 0 0 10px;
          font-size: clamp(1.5rem, 4.5vw, 1.98rem);
          line-height: 1.18;
          color: #fff6ea;
          font-weight: 600;
        }

        .pg-cover-divider {
          width: 72px;
          height: 1px;
          margin: 0 auto 10px;
          background: linear-gradient(90deg, transparent, rgba(247, 212, 145, 0.8), transparent);
        }

        .pg-cover-p {
          margin: 0;
          font-size: 0.88rem;
          line-height: 1.5;
          color: rgba(255, 232, 240, 0.88);
          font-style: italic;
        }

        .pg-cover-pill {
          padding: 9px 20px;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(247, 212, 145, 0.24), rgba(249, 168, 201, 0.16));
          border: 1px solid rgba(247, 212, 145, 0.65);
          color: #fff0cf;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        /* Open Scrapbook Stage */
        .pg-book-container {
          position: relative;
          z-index: 2;
          width: min(92vw, 405px);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pg-counter-pill {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #ffe4ee;
          background: rgba(34, 14, 24, 0.78);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(246, 184, 208, 0.35);
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 12px;
        }

        .pg-scrapbook-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.8;
          border-radius: 8px 18px 18px 8px;
          background: #fff9f4;
          padding: 12px 12px 12px 24px;
          box-sizing: border-box;
          box-shadow:
            0 24px 54px rgba(0, 0, 0, 0.6),
            0 0 26px rgba(246, 184, 208, 0.16);
          border: 1px solid rgba(247, 212, 145, 0.35);
          perspective: 1700px;
          overflow: hidden;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .pg-spiral-spine {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 18px;
          background: linear-gradient(90deg, rgba(70, 22, 35, 0.28), rgba(255, 255, 255, 0.55), rgba(70, 22, 35, 0.14));
          display: flex;
          flex-direction: column;
          justify-content: space-evenly;
          align-items: center;
          padding: 10px 0;
          z-index: 30;
          pointer-events: none;
        }

        .pg-spiral-coil {
          width: 14px;
          height: 5px;
          border-radius: 999px;
          background: linear-gradient(90deg, #8e8682, #f7f4f2, #6e6662);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
        }

        .pg-sheet {
          position: absolute;
          inset: 12px 12px 12px 24px;
          border-radius: 4px 14px 14px 4px;
          overflow: hidden;
          background: #fdf8f4;
          box-shadow: 0 8px 20px rgba(32, 14, 19, 0.16);
        }

        .pg-sheet-under {
          z-index: 1;
          transform-origin: center center;
        }

        .pg-sheet-top {
          z-index: 10;
          transform-origin: left center;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .pg-sheet-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          pointer-events: none;
        }

        .pg-page-curl-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(22, 8, 12, 0.34) 0%,
            rgba(255, 255, 255, 0.16) 45%,
            rgba(22, 8, 12, 0.22) 100%
          );
          pointer-events: none;
        }

        .pg-caption-text {
          margin-top: 12px;
          min-height: 24px;
          text-align: center;
          font-size: 0.94rem;
          color: #ffe8f1;
          font-style: italic;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
        }

        .pg-next-action {
          margin-top: 18px;
          z-index: 5;
          animation: pgRiseIn 0.4s ease-out forwards;
        }

        .pg-next-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 34px;
          background: linear-gradient(135deg, #e04372, #9e193d);
          color: #ffffff;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.98rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          cursor: pointer;
          box-shadow: 0 10px 26px rgba(190, 35, 78, 0.45);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .pg-next-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(210, 45, 92, 0.6);
        }

        @keyframes pgRiseIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <SakuraBranchBackdrop />

      <div className="pg-ambient-butterflies-layer">
        {AMBIENT_BUTTERFLIES.map((bf) => (
          <AmbientButterfly key={bf.id} item={bf} />
        ))}
      </div>

      <div className="pg-header">
        <p className="pg-kicker">MEMORY SCRAPBOOK • SAKURA EDITION</p>
        <h2 className="pg-title">Sweet Moments Captured</h2>
        <p className="pg-subtitle">
          {!isBookOpen
            ? "A keepsake album blooming with memories waiting just for you..."
            : currentIndex < GALLERY_PHOTOS.length - 1
            ? "Touch the page to turn smoothly to the next memory"
            : "Every sweet moment revealed ✨"}
        </p>
      </div>

      {!isBookOpen ? (
        <button
          type="button"
          className="pg-cover-btn"
          onClick={handleOpenBook}
          aria-label="Open Sweet Moments Captured scrapbook"
        >
          <div className="pg-cover-card">
            <div className="pg-cover-rings" aria-hidden="true">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="pg-cover-ring" />
              ))}
            </div>

            <div className="pg-cover-inner">
              <span className="pg-corner-flourish pg-corner-tl" aria-hidden="true" />
              <span className="pg-corner-flourish pg-corner-tr" aria-hidden="true" />
              <span className="pg-corner-flourish pg-corner-bl" aria-hidden="true" />
              <span className="pg-corner-flourish pg-corner-br" aria-hidden="true" />

              <span className="pg-cover-badge">10 SWEET MEMORIES</span>

              <div className="pg-cover-center">
                <div className="pg-cover-medallion" aria-hidden="true">
                  🌸
                </div>
                <h3 className="pg-cover-h3">Sweet Moments Captured</h3>
                <div className="pg-cover-divider" aria-hidden="true" />
                <p className="pg-cover-p">
                  Every page holds a quiet memory — tap once and watch each moment unfold...
                </p>
              </div>

              <span className="pg-cover-pill">Touch to Open →</span>
            </div>
          </div>
        </button>
      ) : (
        <div className="pg-book-container">
          <div className="pg-counter-pill">
            Page {currentIndex + 1} of {GALLERY_PHOTOS.length}
          </div>

          <div
            className="pg-scrapbook-stage"
            onClick={handlePageTouchOrClick}
            role="button"
            tabIndex={0}
            aria-label="Touch to turn page"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handlePageTouchOrClick();
              }
            }}
          >
            <div className="pg-spiral-spine" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="pg-spiral-coil" />
              ))}
            </div>

            {nextPhoto && (
              <div
                className="pg-sheet pg-sheet-under"
                style={{
                  transform: `scale(${nextPageScale})`,
                  filter: `brightness(${nextPageBrightness})`,
                }}
              >
                <img
                  src={nextPhoto.src}
                  alt={nextPhoto.caption}
                  className="pg-sheet-img"
                  draggable={false}
                />
              </div>
            )}

            {activePhoto && (
              <div
                className="pg-sheet pg-sheet-top"
                style={{
                  opacity: sheetOpacity,
                  transform: `translateY(${-pageCurveLift}px) rotateY(${flipAngle}deg)`,
                }}
              >
                <img
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  className="pg-sheet-img"
                  draggable={false}
                />
                {turnProgress > 0 && (
                  <div
                    className="pg-page-curl-shade"
                    style={{
                      opacity: Math.min(1, Math.sin(turnProgress * Math.PI) * 1.15),
                    }}
                  />
                )}
              </div>
            )}
          </div>

          <div className="pg-caption-text">
            {turnProgress > 0.55 && nextPhoto
              ? nextPhoto.caption
              : activePhoto?.caption}
          </div>

          {hasSeenLastPhoto && (
            <div className="pg-next-action">
              <button
                type="button"
                className="pg-next-btn"
                onClick={handleNextClick}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
