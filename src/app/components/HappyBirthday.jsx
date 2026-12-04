"use client";
import React, { useState } from "react";

const BALLOON_REASONS = [
  {
    id: 1,
    color: "#f472a8",
    highlight: "#ffadd0",
    shadow: "#c8467e",
    text: "Your laugh is my favourite sound",
  },
  {
    id: 2,
    color: "#b79ced",
    highlight: "#dcd0ff",
    shadow: "#8a6bc9",
    text: "You make ordinary days feel special",
  },
  {
    id: 3,
    color: "#6ec6c2",
    highlight: "#a9ece9",
    shadow: "#429692",
    text: "You believed in me when I didn't",
  },
  {
    id: 4,
    color: "#ef6fa3",
    highlight: "#ffa8cb",
    shadow: "#c24478",
    text: "The world is kinder with you in it",
  },
  {
    id: 5,
    color: "#f278a9",
    highlight: "#ffb3d1",
    shadow: "#c44b7c",
    text: "You remember the little things I forget",
  },
];

function AnimatedButterfly({ id, color, delay = 0, driftX = 0 }) {
  return (
    <div
      className="hb-butterfly"
      style={{
        "--bf-delay": `${delay}s`,
        "--bf-drift": `${driftX}px`,
        "--bf-wing": color,
      }}
    >
      <svg viewBox="0 0 64 56" width="38" height="34" aria-hidden="true">
        <g className="hb-wing-left">
          <path
            d="M31 27 C20 8, 4 10, 7 24 C9 32, 21 31, 31 29 Z"
            fill={color}
            opacity="0.92"
          />
          <path
            d="M31 30 C18 31, 10 42, 18 48 C25 52, 30 41, 31 32 Z"
            fill={color}
            opacity="0.78"
          />
        </g>
        <g className="hb-wing-right">
          <path
            d="M33 27 C44 8, 60 10, 57 24 C55 32, 43 31, 33 29 Z"
            fill={color}
            opacity="0.92"
          />
          <path
            d="M33 30 C46 31, 54 42, 46 48 C39 52, 34 41, 33 32 Z"
            fill={color}
            opacity="0.78"
          />
        </g>
        <ellipse cx="32" cy="30" rx="2.2" ry="11" fill="#3a1c2a" />
        <path
          d="M31 20 Q27 13 23 12 M33 20 Q37 13 41 12"
          stroke="#3a1c2a"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function HappyBirthday({ onContinue, onNext, onComplete }) {
  const [poppedIds, setPoppedIds] = useState([]);
  const [butterflies, setButterflies] = useState([]);
  const [popBursts, setPopBursts] = useState([]);

  const handleBalloonPop = (balloon) => {
    if (poppedIds.includes(balloon.id)) return;

    const updatedPopped = [...poppedIds, balloon.id];
    setPoppedIds(updatedPopped);

    // Spawn 2 animated butterflies flying up from this balloon
    const baseKey = `${balloon.id}-${Date.now()}`;
    const spawnedButterflies = [
      {
        key: `${baseKey}-a`,
        id: balloon.id,
        color: balloon.color,
        delay: 0,
        driftX: -48 + (Math.random() - 0.5) * 28,
        leftPct: 12 + (balloon.id - 1) * 18,
      },
      {
        key: `${baseKey}-b`,
        id: balloon.id,
        color: balloon.highlight,
        delay: 0.14,
        driftX: 52 + (Math.random() - 0.5) * 28,
        leftPct: 16 + (balloon.id - 1) * 18,
      },
    ];

    setButterflies((prev) => [...prev, ...spawnedButterflies]);

    const burstId = `${baseKey}-burst`;
    setPopBursts((prev) => [
      ...prev,
      { id: burstId, slotIdx: balloon.id - 1, color: balloon.color },
    ]);

    setTimeout(() => {
      setButterflies((prev) =>
        prev.filter((b) => !b.key.startsWith(baseKey))
      );
    }, 2400);

    setTimeout(() => {
      setPopBursts((prev) => prev.filter((p) => p.id !== burstId));
    }, 650);
  };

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

        .hb-butterfly {
          position: absolute;
          top: 24px;
          left: var(--bf-left, 50%);
          z-index: 25;
          pointer-events: none;
          animation: hbButterflyFly 2.2s cubic-bezier(0.22, 0.85, 0.36, 1) var(--bf-delay, 0s) forwards;
        }

        .hb-wing-left {
          transform-origin: 31px 29px;
          animation: hbFlapLeft 0.24s ease-in-out infinite alternate;
        }
        .hb-wing-right {
          transform-origin: 33px 29px;
          animation: hbFlapRight 0.24s ease-in-out infinite alternate;
        }

        @keyframes hbFlapLeft {
          0% { transform: rotateY(0deg) rotate(0deg); }
          100% { transform: rotateY(65deg) rotate(8deg); }
        }
        @keyframes hbFlapRight {
          0% { transform: rotateY(0deg) rotate(0deg); }
          100% { transform: rotateY(-65deg) rotate(-8deg); }
        }

        @keyframes hbButterflyFly {
          0% {
            opacity: 0;
            transform: translate3d(0, 12px, 0) scale(0.55) rotate(-8deg);
          }
          18% {
            opacity: 1;
            transform: translate3d(calc(var(--bf-drift) * 0.25), -26px, 0) scale(1) rotate(10deg);
          }
          55% {
            opacity: 1;
            transform: translate3d(calc(var(--bf-drift) * 0.72), -88px, 0) scale(1.06) rotate(-12deg);
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--bf-drift), -165px, 0) scale(0.92) rotate(8deg);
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
        {butterflies.map((bf) => (
          <div
            key={bf.key}
            style={{
              position: "absolute",
              left: `${bf.leftPct}%`,
              top: "12px",
              pointerEvents: "none",
              zIndex: 30,
            }}
          >
            <AnimatedButterfly
              id={bf.id}
              color={bf.color}
              delay={bf.delay}
              driftX={bf.driftX}
            />
          </div>
        ))}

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
                onClick={() => handleBalloonPop(balloon)}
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
