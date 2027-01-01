"use client";
import React, { useState, useEffect, useRef } from "react";

export default function GalaxyBirthday({
  recipientName = "Nasima",
  senderName = "Rafee",
  handle = "rafee_69",
  onEnter,
}) {
  const [entered, setEntered] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowBubble(true), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 160 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.08 + Math.random() * 0.85,
      speed: 0.0008 + Math.random() * 0.0018,
      size: 0.7 + Math.random() * 1.8,
      streak: 6 + Math.random() * 22,
      alpha: 0.35 + Math.random() * 0.65,
    }));

    const draw = (t) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = h * 0.42;

      ctx.clearRect(0, 0, w, h);

      // Deep space backdrop
      const sky = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.8);
      sky.addColorStop(0, "#24133d");
      sky.addColorStop(0.5, "#0d081d");
      sky.addColorStop(1, "#05030c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Warm nebula glow behind the sun
      const nebula = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.min(w, h) * 0.42);
      nebula.addColorStop(0, "rgba(255, 179, 71, 0.28)");
      nebula.addColorStop(0.45, "rgba(255, 107, 139, 0.12)");
      nebula.addColorStop(1, "rgba(13, 8, 29, 0)");
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, w, h);

      // Warp / starfield streaks
      for (const s of stars) {
        s.dist += s.speed;
        if (s.dist > 1.15) {
          s.dist = 0.08;
          s.angle = Math.random() * Math.PI * 2;
        }
        const radius = s.dist * Math.max(w, h) * 0.62;
        const x = cx + Math.cos(s.angle) * radius;
        const y = cy + Math.sin(s.angle) * radius;
        const tailX = x - Math.cos(s.angle) * s.streak * s.dist;
        const tailY = y - Math.sin(s.angle) * s.streak * s.dist;

        ctx.strokeStyle = `rgba(255, 246, 255, ${s.alpha * (0.65 + 0.35 * Math.sin(t * 0.004 + radius))})`;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      // Curved planet horizon at bottom (demo site style)
      const horizonY = h * 0.96;
      const horizonR = Math.max(w * 1.15, 520);
      const planetGrad = ctx.createRadialGradient(cx, horizonY - horizonR + 70, horizonR - 140, cx, horizonY + 120, horizonR + 140);
      planetGrad.addColorStop(0, "#ffe5ec");
      planetGrad.addColorStop(0.12, "#9d4edd");
      planetGrad.addColorStop(0.55, "#2b1647");
      planetGrad.addColorStop(1, "#090514");

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, horizonY + horizonR - 58, horizonR, Math.PI * 1.15, Math.PI * 1.85);
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(255, 194, 226, 0.55)";
      ctx.stroke();

      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = planetGrad;
      ctx.fill();
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleEnterClick = () => {
    setEntered(true);
    if (typeof onEnter === "function") onEnter();
  };

  return (
    <section className="gbi-root">
      <style>{`
        .gbi-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 44px 20px 34px;
          box-sizing: border-box;
          color: #ffffff;
          font-family: "Trebuchet MS", system-ui, sans-serif;
          text-align: center;
        }
        .gbi-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
        }
        .gbi-header {
          position: relative;
          z-index: 2;
          margin-top: 8px;
        }
        .gbi-title {
          margin: 0;
          font-size: clamp(1.7rem, 6.2vw, 2.55rem);
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.02em;
          text-shadow: 0 6px 28px rgba(0, 0, 0, 0.65);
        }
        .gbi-for {
          margin: 12px 0 0;
          font-size: 1rem;
          font-weight: 600;
          color: rgba(255, 232, 245, 0.92);
        }
        .gbi-center {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          margin: auto 0;
        }
        .gbi-bubble {
          padding: 9px 15px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.94);
          color: #1b1029;
          font-size: 0.84rem;
          font-weight: 700;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.35);
          opacity: 0;
          transform: translateY(8px) scale(0.96);
          transition: all 0.35s ease;
        }
        .gbi-bubble.show {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        .gbi-sun-stage {
          position: relative;
          width: 142px;
          height: 142px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: gbiBob 3.2s ease-in-out infinite;
        }
        .gbi-corona {
          position: absolute;
          inset: -14px;
          border-radius: 50%;
          background:
            repeating-conic-gradient(
              from 0deg,
              rgba(255, 210, 92, 0.55) 0deg 8deg,
              transparent 8deg 24deg
            );
          -webkit-mask-image: radial-gradient(circle, transparent 52%, #000 72%);
          mask-image: radial-gradient(circle, transparent 52%, #000 72%);
          animation: gbiSpin 24s linear infinite;
          filter: blur(1px);
        }
        .gbi-sun-sphere {
          position: relative;
          width: 112px;
          height: 112px;
          border-radius: 50%;
          background:
            radial-gradient(circle at 32% 28%, #fffbe0 0%, #ffd166 28%, #ff7b00 68%, #b5179e 100%);
          box-shadow:
            0 0 38px rgba(255, 183, 77, 0.85),
            0 0 88px rgba(255, 107, 139, 0.45),
            inset -10px -12px 24px rgba(120, 15, 60, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .gbi-face {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          color: #3b131e;
          transform: translateY(2px);
        }
        .gbi-eyes {
          display: flex;
          gap: 18px;
          font-weight: 900;
          font-size: 0.95rem;
        }
        .gbi-smile {
          width: 16px;
          height: 8px;
          border-bottom: 3px solid #3b131e;
          border-radius: 0 0 14px 14px;
        }
        .gbi-tap-hint {
          margin: 0;
          font-size: 0.9rem;
          color: rgba(255, 240, 248, 0.82);
        }
        .gbi-footer {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          margin-bottom: 6px;
        }
        .gbi-btn {
          border: none;
          border-radius: 999px;
          padding: 13px 32px;
          font-size: 0.98rem;
          font-weight: 800;
          color: #190b24;
          background: linear-gradient(135deg, #ffe082, #ff7aa8);
          box-shadow: 0 12px 30px rgba(255, 122, 168, 0.45);
          cursor: pointer;
          transition: transform 0.18s ease;
        }
        .gbi-btn:hover {
          transform: translateY(-2px);
        }
        .gbi-credit {
          font-size: 0.82rem;
          letter-spacing: 0.04em;
          color: rgba(255, 232, 245, 0.72);
        }
        @keyframes gbiBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }
        @keyframes gbiSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <canvas ref={canvasRef} className="gbi-canvas" aria-hidden="true" />

      <header className="gbi-header">
        <h1 className="gbi-title">
          Someone made a whole galaxy
          <br />
          for you
        </h1>
        <p className="gbi-for">For {recipientName}</p>
      </header>

      <div className="gbi-center">
        <div className={`gbi-bubble ${showBubble ? "show" : ""}`}>
          {entered ? "Let’s go ✨" : "Ready for your surprise? ☀️"}
        </div>

        <div className="gbi-sun-stage" aria-hidden="true">
          <div className="gbi-corona" />
          <div className="gbi-sun-sphere">
            <div className="gbi-face">
              <div className="gbi-eyes">
                <span>•</span>
                <span>•</span>
              </div>
              <div className="gbi-smile" />
            </div>
          </div>
        </div>

        <p className="gbi-tap-hint">Tap to enter your birthday universe</p>
      </div>

      <footer className="gbi-footer">
        <button type="button" className="gbi-btn" onClick={handleEnterClick}>
          Enter Galaxy
        </button>
        <div className="gbi-credit">
          {senderName} @{handle}
        </div>
      </footer>
    </section>
  );
}
