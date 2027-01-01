"use client";
import React, { useState, useEffect, useRef } from "react";

const CHAT_MESSAGES = [
  "Surprise Nadima, it’s me Rafee",
  "I made you a whole galaxy for your birthday 🍰",
  "Come on, I will show you around",
];

const PLANETS = [
  { id: "lucky-orbit", name: "Lucky Orbit", icon: "🎡", top: "24%", left: "22%" },
  { id: "note-nebula", name: "Note Nebula", icon: "☄️", top: "20%", left: "76%" },
  { id: "memory-moon", name: "Memory Moon", icon: "🌙", top: "48%", left: "18%" },
  { id: "cake-planet", name: "Cake Planet", icon: "🎂", top: "46%", left: "80%" },
];

export default function GalaxyBirthday({
  recipientName = "Nadima",
  senderName = "Rafee",
  handle = "rafee_69",
  onSelectPlanet,
}) {
  const [msgIndex, setMsgIndex] = useState(-1); // -1 = none yet, 0..2 = chat messages
  const [docked, setDocked] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (msgIndex < CHAT_MESSAGES.length - 1) return;
    const t = setTimeout(() => setDocked(true), 650);
    return () => clearTimeout(t);
  }, [msgIndex]);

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

    const stars = Array.from({ length: 150 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 0.08 + Math.random() * 0.85,
      speed: 0.0007 + Math.random() * 0.0016,
      size: 0.7 + Math.random() * 1.7,
      streak: 6 + Math.random() * 20,
      alpha: 0.35 + Math.random() * 0.65,
    }));

    const draw = (t) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w * 0.5;
      const cy = docked ? h * 0.76 : h * 0.44;

      ctx.clearRect(0, 0, w, h);

      const sky = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.85);
      sky.addColorStop(0, "#24133d");
      sky.addColorStop(0.55, "#0d081d");
      sky.addColorStop(1, "#05030c");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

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

      // Base planet horizon at bottom
      const horizonY = h * 0.96;
      const horizonR = Math.max(w * 1.15, 520);
      const planetGrad = ctx.createRadialGradient(
        cx,
        horizonY - horizonR + 70,
        horizonR - 140,
        cx,
        horizonY + 120,
        horizonR + 140
      );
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
  }, [docked]);

  const handleScreenTap = () => {
    if (docked) return;
    setMsgIndex((prev) => (prev < CHAT_MESSAGES.length - 1 ? prev + 1 : prev));
  };

  const handleEnterClick = (e) => {
    e.stopPropagation();
    if (msgIndex < CHAT_MESSAGES.length - 1) {
      setMsgIndex((prev) => prev + 1);
    } else {
      setDocked(true);
    }
  };

  const visibleMessages = msgIndex >= 0 ? CHAT_MESSAGES.slice(0, msgIndex + 1) : [];

  return (
    <section className="gbi-root" onClick={handleScreenTap}>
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
          padding: 36px 20px 30px;
          box-sizing: border-box;
          color: #ffffff;
          font-family: "Trebuchet MS", system-ui, sans-serif;
          text-align: center;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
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
          z-index: 3;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }
        .gbi-header.hidden {
          opacity: 0;
          transform: translateY(-16px);
          pointer-events: none;
          position: absolute;
        }
        .gbi-title {
          margin: 0;
          font-size: clamp(1.65rem, 6vw, 2.45rem);
          font-weight: 800;
          line-height: 1.15;
          text-shadow: 0 6px 28px rgba(0, 0, 0, 0.65);
        }
        .gbi-for {
          margin: 10px 0 0;
          font-size: 1rem;
          color: rgba(255, 232, 245, 0.9);
        }
        .gbi-chat-stack {
          position: fixed;
          top: 64px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 5;
          width: min(92vw, 400px);
          display: flex;
          flex-direction: column;
          gap: 10px;
          pointer-events: none;
        }
        .gbi-msg {
          align-self: flex-start;
          background: rgba(28, 18, 48, 0.92);
          border: 1px solid rgba(255, 194, 226, 0.42);
          color: #fff7fb;
          padding: 11px 16px;
          border-radius: 18px 18px 18px 4px;
          font-size: 0.95rem;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.42);
          animation: gbiMsgIn 0.32s cubic-bezier(0.2, 0.9, 0.3, 1);
        }
        @keyframes gbiMsgIn {
          from { opacity: 0; transform: translateY(12px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .gbi-sun-dock {
          position: fixed;
          left: 50%;
          top: 46%;
          transform: translate(-50%, -50%) scale(1);
          z-index: 4;
          transition: top 0.95s cubic-bezier(0.22, 1, 0.36, 1), transform 0.95s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .gbi-sun-dock.docked {
          top: 82%;
          transform: translate(-50%, -50%) scale(0.72);
        }
        .gbi-sun-spinner {
          position: relative;
          width: 138px;
          height: 138px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: gbiSpin 14s linear infinite;
        }
        .gbi-corona {
          position: absolute;
          inset: -14px;
          border-radius: 50%;
          background: repeating-conic-gradient(
            from 0deg,
            rgba(255, 210, 92, 0.65) 0deg 8deg,
            transparent 8deg 24deg
          );
          -webkit-mask-image: radial-gradient(circle, transparent 52%, #000 72%);
          mask-image: radial-gradient(circle, transparent 52%, #000 72%);
          filter: blur(0.6px);
        }
        .gbi-sun-sphere {
          width: 112px;
          height: 112px;
          border-radius: 50%;
          background: radial-gradient(circle at 32% 28%, #fffbe0 0%, #ffd166 28%, #ff7b00 68%, #b5179e 100%);
          box-shadow:
            0 0 38px rgba(255, 183, 77, 0.85),
            0 0 88px rgba(255, 107, 139, 0.45),
            inset -10px -12px 24px rgba(120, 15, 60, 0.45);
        }
        .gbi-planets {
          position: fixed;
          inset: 0;
          z-index: 3;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.6s ease 0.25s;
        }
        .gbi-planets.visible {
          opacity: 1;
          pointer-events: auto;
        }
        .gbi-planet-btn {
          position: fixed;
          transform: translate(-50%, -50%);
          background: rgba(24, 14, 42, 0.86);
          border: 1.5px solid rgba(255, 209, 102, 0.65);
          color: #fff;
          border-radius: 999px;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 0.82rem;
          font-weight: 700;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
          cursor: pointer;
        }
        .gbi-footer {
          position: relative;
          z-index: 6;
          margin-top: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }
        .gbi-tap-hint {
          margin: 0;
          font-size: 0.88rem;
          color: rgba(255, 240, 248, 0.82);
        }
        .gbi-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 30px;
          font-size: 0.96rem;
          font-weight: 800;
          color: #190b24;
          background: linear-gradient(135deg, #ffe082, #ff7aa8);
          box-shadow: 0 12px 30px rgba(255, 122, 168, 0.45);
          cursor: pointer;
        }
        .gbi-credit {
          font-size: 0.82rem;
          color: rgba(255, 232, 245, 0.72);
        }
        @keyframes gbiSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <canvas ref={canvasRef} className="gbi-canvas" aria-hidden="true" />

      <header className={`gbi-header ${docked ? "hidden" : ""}`}>
        <h1 className="gbi-title">
          Someone made a whole galaxy
          <br />
          for you
        </h1>
        <p className="gbi-for">For {recipientName}</p>
      </header>

      {visibleMessages.length > 0 && (
        <div className="gbi-chat-stack" aria-live="polite">
          {visibleMessages.map((text, idx) => (
            <div key={idx} className="gbi-msg">
              {text}
            </div>
          ))}
        </div>
      )}

      <div className={`gbi-sun-dock ${docked ? "docked" : ""}`} aria-hidden="true">
        <div className="gbi-sun-spinner">
          <div className="gbi-corona" />
          <div className="gbi-sun-sphere" />
        </div>
      </div>

      <div className={`gbi-planets ${docked ? "visible" : ""}`}>
        {PLANETS.map((planet) => (
          <button
            key={planet.id}
            type="button"
            className="gbi-planet-btn"
            style={{ top: planet.top, left: planet.left }}
            onClick={(e) => {
              e.stopPropagation();
              if (typeof onSelectPlanet === "function") onSelectPlanet(planet.id);
            }}
          >
            <span style={{ fontSize: "1.5rem" }}>{planet.icon}</span>
            <span>{planet.name}</span>
          </button>
        ))}
      </div>

      <footer className="gbi-footer">
        {!docked && (
          <>
            <p className="gbi-tap-hint">Tap to enter your birthday universe</p>
            <button type="button" className="gbi-btn" onClick={handleEnterClick}>
              Enter Galaxy
            </button>
          </>
        )}
        <div className="gbi-credit">
          {senderName} @{handle}
        </div>
      </footer>
    </section>
  );
}
