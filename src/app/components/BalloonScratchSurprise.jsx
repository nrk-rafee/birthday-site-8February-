"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const PANDA_BALLOON_IMG = "/images/Screenshot_20261222-204532.png";

const BALLOON_PALETTE = [
  { color: "#ff5d8f", hi: "#ffc2d4", sh: "#a4133c", stringCol: "#ff9ebb" },
  { color: "#f4a261", hi: "#ffe3c2", sh: "#9c4a1a", stringCol: "#ffd1a3" },
  { color: "#9b5de5", hi: "#e2cfff", sh: "#5a249e", stringCol: "#cfa8ff" },
  { color: "#00bbf9", hi: "#b8f0ff", sh: "#006d9c", stringCol: "#8ce2ff" },
  { color: "#43aa8b", hi: "#b7f0de", sh: "#1e5c49", stringCol: "#9ce3ce" },
  { color: "#ff9f1c", hi: "#ffe0a3", sh: "#a85c00", stringCol: "#ffd082" },
];

const BALLOON_COUNT = 18;

const CONFETTI_PIECES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 100}%`,
  delay: `${(i % 9) * 0.18}s`,
  dur: `${2.4 + (i % 5) * 0.45}s`,
  color: i % 3 === 0 ? "#f3d58d" : i % 3 === 1 ? "#fff4cc" : "#d4a84f",
  rotate: `${(i * 47) % 360}deg`,
}));

function MixedBalloonGraphic({ id, shape, color, hi, sh, stringCol }) {
  const gradId = `bl-${shape}-${id}-${color.replace("#", "")}`;

  return (
    <svg viewBox="0 0 64 88" className="pbs-balloon-svg" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={sh} />
        </radialGradient>
      </defs>

      {shape === "heart" ? (
        <>
          <path
            d="M32 54 C32 54 6 37 6 19 C6 10 13 5 21 5 C26.5 5 30.2 8.2 32 12.2 C33.8 8.2 37.5 5 43 5 C51 5 58 10 58 19 C58 37 32 54 32 54 Z"
            fill={`url(#${gradId})`}
          />
          <ellipse
            cx="20"
            cy="17"
            rx="4.2"
            ry="2.4"
            transform="rotate(-28 20 17)"
            fill="rgba(255,255,255,0.62)"
          />
        </>
      ) : (
        <>
          <ellipse
            cx="32"
            cy="28"
            rx="22"
            ry="25"
            fill={`url(#${gradId})`}
          />
          <polygon points="28,52 36,52 32,57" fill={sh} />
          <ellipse
            cx="22"
            cy="18"
            rx="4.8"
            ry="8.5"
            transform="rotate(-24 22 18)"
            fill="rgba(255,255,255,0.52)"
          />
        </>
      )}

      {/* Colored string tied beneath the balloon */}
      <path
        d="M32 55 Q27 65 34 73 T31 87"
        fill="none"
        stroke={stringCol}
        strokeWidth="1.9"
        strokeLinecap="round"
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

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.45, h);
      ctx.stroke();
    }

    ctx.fillStyle = "#5a4214";
    ctx.font = "700 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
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
  const [phase, setPhase] = useState("pop");
  const [poppedIds, setPoppedIds] = useState([]);
  const [flyAwayIds, setFlyAwayIds] = useState([]);
  const [noteRevealed, setNoteRevealed] = useState(false);

  const balloons = Array.from({ length: BALLOON_COUNT }, (_, idx) => {
    const palette = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];
    const shape = idx % 3 === 1 ? "oval" : "heart";
    return {
      id: idx,
      shape,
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
          padding: 26px 16px 52px;
          background:
            radial-gradient(circle at 50% 16%, rgba(212, 168, 79, 0.14) 0%, transparent 45%),
            linear-gradient(180deg, #14120f 0%, #0b0a08 100%);
          color: #f4ebd2;
          font-family: "Georgia", "Times New Roman", serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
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

        .pbs-header-top {
          margin-top: 4px;
        }

        .pbs-title {
          margin: 0 0 6px;
          font-size: clamp(1.68rem, 5vw, 2.38rem);
          font-weight: 600;
          color: #f5df9c;
          letter-spacing: 0.02em;
        }

        .pbs-subtitle {
          margin: 0 0 18px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.9rem;
          color: rgba(235, 224, 198, 0.78);
        }

        /* Panda with balloons rising from bottom to reference height + cloud outlines */
        .pbs-panda-stage {
          position: relative;
          width: 240px;
          height: 148px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 10px;
        }

        .pbs-cloud-outline {
          position: absolute;
          border: 1.5px solid rgba(255, 255, 255, 0.42);
          border-radius: 999px;
          pointer-events: none;
        }

        .pbs-cloud-left {
          left: 6px;
          bottom: 18px;
          width: 48px;
          height: 20px;
          border-bottom: none;
          border-radius: 28px 28px 0 0;
          opacity: 0.7;
        }

        .pbs-cloud-right {
          right: 4px;
          top: 26px;
          width: 58px;
          height: 24px;
          border-bottom: none;
          border-radius: 30px 30px 0 0;
          opacity: 0.75;
        }

        .pbs-panda-rise {
          position: relative;
          z-index: 2;
          animation: pbsPandaRiseIn 1.35s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .pbs-panda-img {
          width: 132px;
          height: 136px;
          object-fit: contain;
          border-radius: 16px;
          filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.55));
          animation: pbsPandaGentleBob 3s ease-in-out 1.35s infinite;
        }

        @keyframes pbsPandaRiseIn {
          0% {
            transform: translate3d(0, 210px, 0) scale(0.92);
            opacity: 0;
          }
          18% {
            opacity: 1;
          }
          100% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 1;
          }
        }

        @keyframes pbsPandaGentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        .pbs-secret-banner {
          margin: 4px 0 16px;
          padding: 10px 18px;
          border-radius: 14px;
          border: 1px solid rgba(245, 223, 156, 0.35);
          background: rgba(28, 24, 18, 0.85);
          animation: pbsFadeUp 0.4s ease-out;
        }

        .pbs-secret-heading {
          margin: 0 0 3px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: clamp(1.02rem, 3.2vw, 1.38rem);
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #f5df9c;
        }

        .pbs-secret-sub {
          margin: 0;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.76rem;
          color: rgba(235, 224, 198, 0.72);
        }

        /* Pushed further down as requested */
        .pbs-balloons-panel {
          margin-top: 34px;
          width: 100%;
          padding: 20px 12px 16px;
          border-radius: 20px;
          background: rgba(25, 22, 17, 0.86);
          border: 1px solid rgba(212, 168, 79, 0.28);
          box-shadow: 0 22px 48px rgba(0, 0, 0, 0.55);
          box-sizing: border-box;
        }

        .pbs-balloons-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px 8px;
        }

        .pbs-balloon-slot {
          position: relative;
          height: 86px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-balloon-btn {
          border: none;
          background: transparent;
          padding: 0;
          width: 60px;
          height: 82px;
          cursor: pointer;
          transition: transform 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .pbs-balloon-btn:hover {
          transform: translateY(-3px) scale(1.08);
        }

        .pbs-balloon-svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.45));
        }

        .pbs-fly-away-heart {
          position: absolute;
          width: 56px;
          height: 76px;
          pointer-events: none;
          animation: pbsHeartRisePop 0.9s ease-out forwards;
        }

        @keyframes pbsHeartRisePop {
          0% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1.12);
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--drift-x, 20px), -150px, 0) scale(0.35);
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

        .pbs-scratch-wrap {
          margin-top: 44px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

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
        <div className="pbs-header-top">
          <h2 className="pbs-title">
            {phase === "pop" ? "🎈 Pop Every Balloon 🎈" : "🟡 A Hidden Note 🟡"}
          </h2>
          <p className="pbs-subtitle">
            {phase === "pop"
              ? "Pop them all to reveal a secret message!"
              : noteRevealed
              ? "Here it is 🤍"
              : "👆 Rub the card with your mouse or finger!"}
          </p>
        </div>

        {phase === "pop" ? (
          <>
            <div className="pbs-panda-stage">
              <span className="pbs-cloud-outline pbs-cloud-left" aria-hidden="true" />
              <span className="pbs-cloud-outline pbs-cloud-right" aria-hidden="true" />
              <div className="pbs-panda-rise">
                <img
                  src={PANDA_BALLOON_IMG}
                  alt="Panda holding balloons"
                  className="pbs-panda-img"
                />
              </div>
            </div>

            {allPopped && (
              <div className="pbs-secret-banner">
                <p className="pbs-secret-heading">YOU ARE AMAZING</p>
                <p className="pbs-secret-sub">
                  Every single balloon popped — ready for the next surprise?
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
                          aria-label={`Pop balloon ${b.id + 1}`}
                        >
                          <MixedBalloonGraphic
                            id={b.id}
                            shape={b.shape}
                            color={b.color}
                            hi={b.hi}
                            sh={b.sh}
                            stringCol={b.stringCol}
                          />
                        </button>
                      )}

                      {isFlying && (
                        <div
                          className="pbs-fly-away-heart"
                          style={{ "--drift-x": `${b.driftX}px` }}
                          aria-hidden="true"
                        >
                          <MixedBalloonGraphic
                            id={b.id}
                            shape={b.shape}
                            color={b.color}
                            hi={b.hi}
                            sh={b.sh}
                            stringCol={b.stringCol}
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
          <div className="pbs-scratch-wrap">
            <div className="pbs-scratch-shell">
              <div className="pbs-hidden-note-content">
                Every quiet late night, every plan, every version of yourself
                you&apos;ve worked to become, it all counts. This is your year to
                be bold, guard your peace, and chase every dream on your own
                terms. 🎉
              </div>

              <ScratchNoteCanvas onRevealed={() => setNoteRevealed(true)} />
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
          </div>
        )}
      </div>
    </section>
  );
}
