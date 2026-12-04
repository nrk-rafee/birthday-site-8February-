"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const BALLOON_REASONS = [
  {
    id: 1,
    color: "#f472a8",
    highlight: "#ffbdd9",
    shadow: "#c44178",
    text: "Your smile has a quiet magic that brightens any room",
  },
  {
    id: 2,
    color: "#b79ced",
    highlight: "#e2d6ff",
    shadow: "#8565c7",
    text: "You have such a genuine, warm, and thoughtful heart",
  },
  {
    id: 3,
    color: "#6ec6c2",
    highlight: "#b3f0ed",
    shadow: "#3e918d",
    text: "Your grace and kindness make you truly unforgettable",
  },
  {
    id: 4,
    color: "#ef6fa3",
    highlight: "#ffb6d4",
    shadow: "#bd3e72",
    text: "There is a rare sweetness in the way you care for others",
  },
  {
    id: 5,
    color: "#f278a9",
    highlight: "#ffbed8",
    shadow: "#c24577",
    text: "Every moment feels lighter and happier with your energy around",
  },
];

function VideoButterflyFlight({ spawn, videoSrc = "/videos/butterflies.mp4" }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const keyCanvasRef = useRef(null);

  useEffect(() => {
    const vid = document.createElement("video");
    vid.src = videoSrc;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.crossOrigin = "anonymous";
    vid.play().catch(() => {});
    videoRef.current = vid;

    const kCanvas = document.createElement("canvas");
    kCanvas.width = 180;
    kCanvas.height = 320;
    keyCanvasRef.current = kCanvas;

    return () => {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    };
  }, [videoSrc]);

  useEffect(() => {
    if (!spawn) return;
    let rafId;
    let cancelled = false;

    const canvas = canvasRef.current;
    const vid = videoRef.current;
    const kCanvas = keyCanvasRef.current;
    if (!canvas || !vid || !kCanvas) return;

    const ctx = canvas.getContext("2d");
    const kCtx = kCanvas.getContext("2d", { willReadFrequently: true });
    const t0 = performance.now();
    const duration = 2400;

    const render = (now) => {
      if (cancelled) return;
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / duration);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (vid.readyState >= 2) {
        const kw = kCanvas.width;
        const kh = kCanvas.height;
        kCtx.clearRect(0, 0, kw, kh);
        kCtx.drawImage(vid, 0, 0, kw, kh);

        const imgData = kCtx.getImageData(0, 0, kw, kh);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // Remove bright green screen chroma background while keeping turquoise/gold butterflies
          const greenDominance = g - Math.max(r, b);
          if (g > 95 && greenDominance > 28) {
            const softEdge = Math.max(0, Math.min(1, (greenDominance - 28) / 48));
            data[i + 3] = Math.round(data[i + 3] * (1 - softEdge));
          }
        }
        kCtx.putImageData(imgData, 0, 0);

        const fadeIn = Math.min(1, p / 0.14);
        const fadeOut = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
        const alpha = fadeIn * fadeOut;

        // Fly upward and gently drift sideways from the popped balloon
        const flyY = canvas.height * 0.62 - p * canvas.height * 0.56;
        const driftX =
          canvas.width * (0.14 + (spawn.slotIdx / 4) * 0.72) +
          (spawn.dir || 1) * p * 46 +
          Math.sin(p * Math.PI * 3) * 10;

        const drawW = 132;
        const drawH = 220;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(driftX, flyY);
        ctx.rotate((spawn.dir || 1) * (-0.08 + Math.sin(p * Math.PI * 2) * 0.08));
        ctx.drawImage(kCanvas, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }

      if (p < 1) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [spawn]);

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={260}
      className="hb-butterfly-video-canvas"
      aria-hidden="true"
    />
  );
}

export default function HappyBirthday({ onContinue, onNext, onComplete }) {
  const [poppedIds, setPoppedIds] = useState([]);
  const [activeFlight, setActiveFlight] = useState(null);
  const [popBursts, setPopBursts] = useState([]);

  const handleBalloonPop = useCallback((balloon, idx) => {
    if (poppedIds.includes(balloon.id)) return;

    setPoppedIds((prev) => [...prev, balloon.id]);

    setActiveFlight({
      key: `${balloon.id}-${Date.now()}`,
      slotIdx: idx,
      dir: idx < 2 ? 1 : idx > 2 ? -1 : 1,
    });

    const burstId = `burst-${balloon.id}-${Date.now()}`;
    setPopBursts((prev) => [
      ...prev,
      { id: burstId, slotIdx: idx, color: balloon.color },
    ]);

    setTimeout(() => {
      setPopBursts((prev) => prev.filter((p) => p.id !== burstId));
    }, 650);
  }, [poppedIds]);

  const revealedItems = BALLOON_REASONS.filter((b) => poppedIds.includes(b.id));
  const allPopped = poppedIds.length === BALLOON_REASONS.length;

  const handleContinueClick = () => {
    if (typeof onContinue === "function") return onContinue();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  return (
    <section className="hb-reasons-root">
      <style>{`
        .hb-reasons-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 44px 18px 48px;
          background: radial-gradient(circle at 50% 15%, #ffffff 0%, #faf6f4 65%, #f3ece8 100%);
          color: #2f292b;
          font-family: "Georgia", "Times New Roman", serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          overflow: hidden;
        }

        .hb-progress-dots {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
        }
        .hb-dot {
          width: 26px;
          height: 3px;
          border-radius: 999px;
          background: #dfd7d5;
          transition: background 0.3s ease;
        }
        .hb-dot.active {
          background: #b9384a;
        }

        .hb-eyebrow {
          margin: 0 0 8px;
          font-size: 0.72rem;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #9e8f8c;
          font-family: system-ui, -apple-system, sans-serif;
          font-weight: 600;
        }

        .hb-heading {
          margin: 0 0 10px;
          font-size: clamp(2rem, 6vw, 3.1rem);
          font-weight: 500;
          color: #262123;
          text-align: center;
          line-height: 1.15;
        }

        .hb-subprompt {
          margin: 0 0 36px;
          font-size: clamp(0.88rem, 2.4vw, 1rem);
          color: #8f8280;
          text-align: center;
        }

        .hb-balloons-stage {
          position: relative;
          width: 100%;
          max-width: 680px;
          min-height: 185px;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          gap: clamp(12px, 3.6vw, 34px);
          margin-bottom: 28px;
          z-index: 5;
        }

        .hb-butterfly-video-canvas {
          position: absolute;
          top: -32px;
          left: 50%;
          transform: translateX(-50%);
          width: min(100%, 560px);
          height: 230px;
          pointer-events: none;
          z-index: 25;
        }

        .hb-balloon-slot {
          position: relative;
          width: clamp(58px, 14vw, 86px);
          height: 165px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .hb-balloon-btn {
          position: relative;
          border: none;
          background: none;
          padding: 0;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          outline: none;
          transform-origin: 50% 0%;
          animation: hbBreezeSway var(--sway-dur, 3.6s) ease-in-out var(--sway-delay, 0s) infinite;
          transition: transform 0.2s ease, opacity 0.25s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .hb-balloon-btn:hover {
          transform: scale(1.06) translateY(-3px);
        }

        .hb-balloon-btn.popped {
          opacity: 0;
          pointer-events: none;
          transform: scale(1.45);
        }

        @keyframes hbBreezeSway {
          0% {
            transform: translate3d(-4px, 0px, 0px) rotate(-3.5deg);
          }
          50% {
            transform: translate3d(5px, -7px, 0px) rotate(3.8deg);
          }
          100% {
            transform: translate3d(-4px, 0px, 0px) rotate(-3.5deg);
          }
        }

        .hb-balloon-body {
          position: relative;
          width: clamp(56px, 13.5vw, 82px);
          height: clamp(68px, 16.5vw, 98px);
          border-radius: 50% 50% 47% 47% / 52% 52% 45% 45%;
          background: radial-gradient(
            circle at 32% 28%,
            var(--b-hi) 0%,
            var(--b-col) 58%,
            var(--b-sh) 100%
          );
          box-shadow:
            0 12px 22px rgba(40, 24, 30, 0.12),
            inset -6px -8px 14px rgba(0, 0, 0, 0.08),
            inset 5px 5px 10px rgba(255, 255, 255, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hb-balloon-knot {
          width: 0;
          height: 0;
          border-left: 5px solid transparent;
          border-right: 5px solid transparent;
          border-bottom: 6px solid var(--b-sh);
          margin-top: -1px;
        }

        .hb-balloon-string {
          width: 1px;
          height: 52px;
          background: rgba(140, 128, 126, 0.45);
          transform-origin: top center;
          animation: hbStringWave 2.8s ease-in-out infinite;
        }

        @keyframes hbStringWave {
          0%, 100% { transform: rotate(2deg); }
          50% { transform: rotate(-2.5deg); }
        }

        .hb-pop-ring {
          position: absolute;
          top: 14px;
          left: 50%;
          width: 66px;
          height: 66px;
          margin-left: -33px;
          border-radius: 50%;
          border: 3px solid var(--p-col);
          pointer-events: none;
          animation: hbPopExpand 0.6s ease-out forwards;
        }

        @keyframes hbPopExpand {
          0% {
            transform: scale(0.35);
            opacity: 0.95;
          }
          100% {
            transform: scale(1.75);
            opacity: 0;
          }
        }

        .hb-reasons-grid {
          width: 100%;
          max-width: 740px;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 14px;
          margin-top: 6px;
          z-index: 4;
        }

        .hb-reason-card {
          flex: 1 1 205px;
          max-width: 235px;
          min-height: 78px;
          padding: 16px 18px;
          border-radius: 14px;
          background: #ffffff;
          border: 1px solid #ece5e3;
          box-shadow: 0 8px 20px rgba(38, 33, 35, 0.04);
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-style: italic;
          font-size: clamp(0.92rem, 2.3vw, 1.04rem);
          line-height: 1.45;
          color: #3d3537;
          animation: hbReasonReveal 0.42s cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
        }

        @keyframes hbReasonReveal {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .hb-continue-wrap {
          margin-top: 34px;
          animation: hbReasonReveal 0.45s ease-out forwards;
          z-index: 6;
        }

        .hb-continue-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 30px;
          background: linear-gradient(135deg, #c9184a, #800f2f);
          color: #ffffff;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.98rem;
          font-weight: 700;
          letter-spacing: 0.02em;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(128, 15, 47, 0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .hb-continue-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 28px rgba(128, 15, 47, 0.36);
        }
      `}</style>

      <div className="hb-progress-dots" aria-hidden="true">
        {BALLOON_REASONS.map((b) => (
          <span
            key={b.id}
            className={`hb-dot ${poppedIds.includes(b.id) ? "active" : ""}`}
          />
        ))}
      </div>

      <p className="hb-eyebrow">FIVE LITTLE REASONS</p>
      <h1 className="hb-heading">You are so loved.</h1>
      <p className="hb-subprompt">Tap each balloon to discover why you are loved.</p>

      <div className="hb-balloons-stage">
        {activeFlight && (
          <VideoButterflyFlight
            key={activeFlight.key}
            spawn={activeFlight}
          />
        )}

        {BALLOON_REASONS.map((balloon, idx) => {
          const isPopped = poppedIds.includes(balloon.id);
          const burstHere = popBursts.filter((p) => p.slotIdx === idx);

          return (
            <div key={balloon.id} className="hb-balloon-slot">
              {burstHere.map((burst) => (
                <span
                  key={burst.id}
                  className="hb-pop-ring"
                  style={{ "--p-col": burst.color }}
                />
              ))}

              <button
                type="button"
                aria-label={`Pop balloon ${balloon.id}`}
                onClick={() => handleBalloonPop(balloon, idx)}
                className={`hb-balloon-btn ${isPopped ? "popped" : ""}`}
                style={{
                  "--b-col": balloon.color,
                  "--b-hi": balloon.highlight,
                  "--b-sh": balloon.shadow,
                  "--sway-dur": `${3.3 + idx * 0.28}s`,
                  "--sway-delay": `${idx * 0.35}s`,
                }}
              >
                <span className="hb-balloon-body">
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </span>
                <span className="hb-balloon-knot" />
                <span className="hb-balloon-string" />
              </button>
            </div>
          );
        })}
      </div>

      {revealedItems.length > 0 && (
        <div className="hb-reasons-grid">
          {revealedItems.map((item) => (
            <div key={item.id} className="hb-reason-card">
              {item.text}
            </div>
          ))}
        </div>
      )}

      {allPopped && (
        <div className="hb-continue-wrap">
          <button
            type="button"
            className="hb-continue-btn"
            onClick={handleContinueClick}
          >
            Continue 💖
          </button>
        </div>
      )}
    </section>
  );
}
