"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const HEART_BALLOON_PALETTE = [
  { color: "#ff5d8f", hi: "#ffc2d4", sh: "#a4133c" },
  { color: "#f4a261", hi: "#ffe3c2", sh: "#9c4a1a" },
  { color: "#9b5de5", hi: "#e2cfff", sh: "#5a249e" },
  { color: "#00bbf9", hi: "#b8f0ff", sh: "#006d9c" },
  { color: "#43aa8b", hi: "#b7f0de", sh: "#1e5c49" },
  { color: "#ff9f1c", hi: "#ffe0a3", sh: "#a85c00" },
];

const BALLOON_COUNT = 18;

const CONFETTI_PIECES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 100}%`,
  delay: `${(i % 9) * 0.18}s`,
  dur: `${2.4 + (i % 5) * 0.45}s`,
  color:
    i % 3 === 0 ? "#f3d58d" : i % 3 === 1 ? "#fff4cc" : "#d4a84f",
  rotate: `${(i * 47) % 360}deg`,
}));

function HeartBalloonSvg({ color, hi, sh }) {
  return (
    <svg viewBox="0 0 64 60" className="pbs-heart-svg" aria-hidden="true">
      <defs>
        <radialGradient id={`hb-${color.replace("#", "")}`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={sh} />
        </radialGradient>
      </defs>
      <path
        d="M32 54 C32 54 6 37 6 19 C6 10 13 5 21 5 C26.5 5 30.2 8.2 32 12.2 C33.8 8.2 37.5 5 43 5 C51 5 58 10 58 19 C58 37 32 54 32 54 Z"
        fill={`url(#hb-${color.replace("#", "")})`}
      />
      <ellipse
        cx="20"
        cy="17"
        rx="4.2"
        ry="2.4"
        transform="rotate(-28 20 17)"
        fill="rgba(255,255,255,0.65)"
      />
    </svg>
  );
}

function ScratchNoteCanvas({ onRevealed }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const revealedRef = useRef(false);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#b88a38");
    grad.addColorStop(0.28, "#f3d58d");
    grad.addColorStop(0.52, "#fff0bd");
    grad.addColorStop(0.76, "#cfa049");
    grad.addColorStop(1, "#9e7226");

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.45, h);
      ctx.stroke();
    }

    // Label on foil
    ctx.fillStyle = "#5a4214";
    ctx.font = "700 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.letterSpacing = "3px";
    ctx.fillText("SCRATCH HERE", w / 2, h / 2);
  }, []);

  useEffect(() => {
    revealedRef.current = false;
    paintGoldFoil();
  }, [paintGoldFoil]);

  const checkScratchProgress = () => {
    if (revealedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

    let transparentPixels = 0;
    const totalSamples = data.length / 4;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 40) transparentPixels += 1;
    }

    const ratio = (transparentPixels * 4) / totalSamples;
    if (ratio >= 0.52) {
      revealedRef.current = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      onRevealed?.();
    }
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={240}
      className="pbs-scratch-canvas"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        isDrawingRef.current = true;
        scratchAt(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!isDrawingRef.current) return;
        scratchAt(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        isDrawingRef.current = false;
        checkScratchProgress();
      }}
      onPointerCancel={() => {
        isDrawingRef.current = false;
        checkScratchProgress();
      }}
    />
  );
}

export default function BalloonScratchSurprise({ onFinish, onNext, onComplete }) {
  // "pop" -> "scratch"
  const [phase, setPhase] = useState("pop");
  const [poppedIds, setPoppedIds] = useState([]);
  const [flyAwayIds, setFlyAwayIds] = useState([]);
  const [noteRevealed, setNoteRevealed] = useState(false);

  const balloons = Array.from({ length: BALLOON_COUNT }, (_, idx) => {
    const palette = HEART_BALLOON_PALETTE[idx % HEART_BALLOON_PALETTE.length];
    return {
      id: idx,
      ...palette,
      driftX: (idx % 2 === 0 ? -1 : 1) * (18 + (idx % 4) * 9),
    };
  });

  const allPopped = poppedIds.length === BALLOON_COUNT;

  const handlePopBalloon = (id) => {
    if (poppedIds.includes(id)) return;
    setPoppedIds((prev) => [...prev, id]);
    setFlyAwayIds((prev) => [...prev, id]);

    setTimeout(() => {
      setFlyAwayIds((prev) => prev.filter((item) => item !== id));
    }, 950);
  };

  const handleContinueFinal = () => {
    if (typeof onFinish === "function") return onFinish();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  return (
    <section className="pbs-root">
      <style>{`
        .pbs-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 36px 16px 56px;
          background:
            radial-gradient(circle at 50% 18%, rgba(212, 168, 79, 0.14) 0%, transparent 45%),
            linear-gradient(180deg, #14120f 0%, #0b0a08 100%);
          color: #f4ebd2;
          font-family: "Georgia", "Times New Roman", serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .pbs-confetti-layer {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 2;
        }

        .pbs-confetti-piece {
          position: absolute;
          top: -20px;
          width: 8px;
          height: 14px;
          border-radius: 2px;
          animation: pbsConfettiFall var(--cf-dur, 3s) linear var(--cf-delay, 0s) infinite;
        }

        @keyframes pbsConfettiFall {
          0% {
            transform: translate3d(0, -10px, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(0, 105dvh, 0) rotate(540deg);
            opacity: 0.2;
          }
        }

        .pbs-inner {
          position: relative;
          z-index: 4;
          width: min(94vw, 520px);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .pbs-title {
          margin: 0 0 8px;
          font-size: clamp(1.7rem, 5vw, 2.45rem);
          font-weight: 600;
          color: #f5df9c;
          letter-spacing: 0.02em;
        }

        .pbs-subtitle {
          margin: 0 0 22px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.92rem;
          color: rgba(235, 224, 198, 0.78);
        }

        .pbs-mascot-wrap {
          margin-bottom: 18px;
          font-size: 3.1rem;
          line-height: 1;
          filter: drop-shadow(0 10px 22px rgba(0, 0, 0, 0.45));
          animation: pbsMascotFloat 2.8s ease-in-out infinite;
        }

        @keyframes pbsMascotFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }

        .pbs-secret-banner {
          margin: 0 0 20px;
          padding: 12px 18px;
          border-radius: 14px;
          border: 1px solid rgba(245, 223, 156, 0.35);
          background: rgba(28, 24, 18, 0.85);
          animation: pbsFadeUp 0.4s ease-out;
        }

        .pbs-secret-heading {
          margin: 0 0 4px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: clamp(1.05rem, 3.2vw, 1.45rem);
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #f5df9c;
        }

        .pbs-secret-sub {
          margin: 0;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.78rem;
          color: rgba(235, 224, 198, 0.72);
        }

        .pbs-balloons-panel {
          width: 100%;
          padding: 20px 14px;
          border-radius: 20px;
          background: rgba(25, 22, 17, 0.86);
          border: 1px solid rgba(212, 168, 79, 0.28);
          box-shadow: 0 22px 48px rgba(0, 0, 0, 0.55);
          box-sizing: border-box;
        }

        .pbs-balloons-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px;
        }

        .pbs-balloon-slot {
          position: relative;
          height: 74px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-balloon-btn {
          border: none;
          background: transparent;
          padding: 0;
          width: 58px;
          height: 62px;
          cursor: pointer;
          transition: transform 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .pbs-balloon-btn:hover {
          transform: scale(1.1);
        }

        .pbs-heart-svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.45));
        }

        .pbs-fly-away-heart {
          position: absolute;
          width: 52px;
          height: 50px;
          pointer-events: none;
          animation: pbsHeartRisePop 0.9s ease-out forwards;
        }

        @keyframes pbsHeartRisePop {
          0% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1.15);
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--drift-x, 20px), -145px, 0) scale(0.35);
          }
        }

        .pbs-next-btn {
          margin-top: 24px;
          padding: 13px 32px;
          border-radius: 12px;
          border: 1px solid rgba(245, 223, 156, 0.55);
          background: linear-gradient(135deg, #2d2415, #18130b);
          color: #f5df9c;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          cursor: pointer;
          box-shadow: 0 12px 26px rgba(0, 0, 0, 0.45);
          transition: transform 0.18s ease, border-color 0.18s ease;
        }

        .pbs-next-btn:hover {
          transform: translateY(-2px);
          border-color: #f5df9c;
        }

        /* Scratch Card Stage */
        .pbs-scratch-shell {
          position: relative;
          width: 100%;
          max-width: 440px;
          min-height: 220px;
          border-radius: 18px;
          border: 1.5px solid rgba(245, 223, 156, 0.45);
          background: rgba(24, 21, 16, 0.94);
          box-shadow: 0 24px 54px rgba(0, 0, 0, 0.65);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-hidden-note-content {
          padding: 28px 22px;
          text-align: center;
          line-height: 1.72;
          font-size: clamp(0.98rem, 2.6vw, 1.12rem);
          color: #f7ebd0;
        }

        .pbs-scratch-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          touch-action: none;
          cursor: grab;
          transition: opacity 0.45s ease;
        }

        .pbs-scratch-canvas.done {
          opacity: 0;
          pointer-events: none;
        }

        @keyframes pbsFadeUp {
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

      {(allPopped || noteRevealed) && (
        <div className="pbs-confetti-layer" aria-hidden="true">
          {CONFETTI_PIECES.map((c) => (
            <span
              key={c.id}
              className="pbs-confetti-piece"
              style={{
                left: c.left,
                background: c.color,
                transform: `rotate(${c.rotate})`,
                "--cf-delay": c.delay,
                "--cf-dur": c.dur,
              }}
            />
          ))}
        </div>
      )}

      <div className="pbs-inner">
        {phase === "pop" ? (
          <>
            <h2 className="pbs-title">🎈 Pop Every Balloon 🎈</h2>
            <p className="pbs-subtitle">
              Pop them all to reveal a secret message!
            </p>

            <div className="pbs-mascot-wrap" aria-hidden="true">
              🐼🎈
            </div>

            {allPopped && (
              <div className="pbs-secret-banner">
                <p className="pbs-secret-heading">YOU ARE AMAZING</p>
                <p className="pbs-secret-sub">
                  Every single heart balloon popped — ready for the next surprise?
                </p>
              </div>
            )}

            <div className="pbs-balloons-panel">
              <div className="pbs-balloons-grid">
                {balloons.map((b) => {
                  const isPopped = poppedIds.includes(b.id);
                  const isFlying = flyAwayIds.includes(b.id);

                  return (
                    <div key={b.id} className="pbs-balloon-slot">
                      {!isPopped && (
                        <button
                          type="button"
                          className="pbs-balloon-btn"
                          onClick={() => handlePopBalloon(b.id)}
                          aria-label={`Pop heart balloon ${b.id + 1}`}
                        >
                          <HeartBalloonSvg
                            color={b.color}
                            hi={b.hi}
                            sh={b.sh}
                          />
                        </button>
                      )}

                      {isFlying && (
                        <div
                          className="pbs-fly-away-heart"
                          style={{ "--drift-x": `${b.driftX}px` }}
                          aria-hidden="true"
                        >
                          <HeartBalloonSvg
                            color={b.color}
                            hi={b.hi}
                            sh={b.sh}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {allPopped && (
              <button
                type="button"
                className="pbs-next-btn"
                onClick={() => setPhase("scratch")}
              >
                NEXT SURPRISE →
              </button>
            )}
          </>
        ) : (
          <>
            <h2 className="pbs-title">🟡 A Hidden Note 🟡</h2>
            <p className="pbs-subtitle">
              {noteRevealed
                ? "Here it is 🤍"
                : "👆 Rub the card with your mouse or finger!"}
            </p>

            <div className="pbs-scratch-shell">
              <div className="pbs-hidden-note-content">
                Every quiet late night, every plan, every version of yourself
                you&apos;ve worked to become, it all counts. This is your year to
                be bold, guard your peace, and chase every dream on your own
                terms. 🎉
              </div>

              <ScratchNoteCanvas
                onRevealed={() => setNoteRevealed(true)}
              />
            </div>

            {noteRevealed && (
              <button
                type="button"
                className="pbs-next-btn"
                onClick={handleContinueFinal}
              >
                CONTINUE →
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
