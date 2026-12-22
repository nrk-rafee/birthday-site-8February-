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

const AZ_NOTES = [
  { letter: "A", title: "Adorable", text: "Your cute expressions and little moments make every day brighter." },
  { letter: "B", title: "Beautiful", text: "Even on messy hair days, you still look unreal to me." },
  { letter: "C", title: "Caring", text: "The way you check in and care makes me feel so lucky." },
  { letter: "D", title: "Dream Come True", text: "Every wish I ever quietly made feels real with you." },
  { letter: "E", title: "Everything", text: "My best friend, my safe place, my favorite person." },
  { letter: "F", title: "Funny", text: "Your silly jokes fix my mood in seconds." },
  { letter: "G", title: "Gorgeous", text: "I still catch myself smiling whenever I see you." },
  { letter: "H", title: "Hugs", text: "There is no peace quite like a hug from you." },
  { letter: "I", title: "Irreplaceable", text: "No one could ever take your spot in my life." },
  { letter: "J", title: "Joy", text: "You turn ordinary hours into memories I keep forever." },
  { letter: "K", title: "Kindness", text: "Your soft heart is my favorite thing about you." },
  { letter: "L", title: "Laughter", text: "Our random inside jokes are a whole language." },
  { letter: "M", title: "Magic", text: "You bring warmth into every room you walk into." },
  { letter: "N", title: "Naughty", text: "Your playful teasing keeps life exciting." },
  { letter: "O", title: "One & Only", text: "Out of everyone in the world, it's always you." },
  { letter: "P", title: "Precious", text: "Even your name brings a smile to my face." },
  { letter: "Q", title: "Queen", text: "Ruling my heart effortlessly every single day." },
  { letter: "R", title: "Radiance", text: "You glow even when you're tired." },
  { letter: "S", title: "Smile", text: "I always want to be the reason behind it." },
  { letter: "T", title: "Together", text: "Here's to every birthday, trip, and quiet evening ahead." },
  { letter: "U", title: "Understanding", text: "Thank you for accepting every version of me." },
  { letter: "V", title: "Voice", text: "Hearing you call my name is instant comfort." },
  { letter: "W", title: "Warmth", text: "A steady, gentle light in my life." },
  { letter: "X", title: "Xtra Special", text: "Plain days turn golden just because you're in them." },
  { letter: "Y", title: "You", text: "Not just as you are—just being you is enough." },
  { letter: "Z", title: "Forever", text: "My favorite chapter, written with you." },
];

function CloudSvg({ className }) {
  return (
    <svg viewBox="0 0 120 62" className={className} aria-hidden="true">
      <path
        d="M28 50 H92 A16 16 0 0 0 94 18 A22 22 0 0 0 53 13 A18 18 0 0 0 24 26 A13 13 0 0 0 28 50 Z"
        fill="rgba(255, 255, 255, 0.14)"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
          <ellipse cx="32" cy="28" rx="22" ry="25" fill={`url(#${gradId})`} />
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
  // "pop" -> "scratch" -> "deck"
  const [phase, setPhase] = useState("pop");
  const [poppedIds, setPoppedIds] = useState([]);
  const [flyAwayIds, setFlyAwayIds] = useState([]);
  const [noteRevealed, setNoteRevealed] = useState(false);

  // Stacked A-Z deckle-edge notes state
  const [cardIndex, setCardIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState(null); // "left" | "right" | null
  const dragStartXRef = useRef(null);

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

  const advanceCard = (dir = "right") => {
    if (swipeDir) return;
    setSwipeDir(dir);
    setTimeout(() => {
      setCardIndex((prev) => (prev + 1 < AZ_NOTES.length ? prev + 1 : 0));
      setSwipeDir(null);
    }, 340);
  };

  const handleFinishAction = () => {
    if (typeof onFinish === "function") return onFinish();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  const visibleStack = AZ_NOTES.slice(cardIndex, cardIndex + 4);

  return (
    <section className="pbs-root">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&display=swap");

        .pbs-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 26px 16px 56px;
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
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(0, 105dvh, 0) rotate(540deg); opacity: 0.2; }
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

        /* Panda with clouds on both sides */
        .pbs-panda-stage {
          position: relative;
          width: 310px;
          height: 152px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 10px;
        }

        .pbs-cloud-svg {
          position: absolute;
          width: 96px;
          height: 50px;
          pointer-events: none;
          z-index: 1;
        }

        .pbs-cloud-left {
          left: 2px;
          bottom: 16px;
          animation: pbsCloudDriftL 4.2s ease-in-out infinite;
        }

        .pbs-cloud-right {
          right: 2px;
          top: 18px;
          animation: pbsCloudDriftR 4.6s ease-in-out infinite;
        }

        @keyframes pbsCloudDriftL {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(6px); }
        }

        @keyframes pbsCloudDriftR {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-6px); }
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
          0% { transform: translate3d(0, 210px, 0) scale(0.92); opacity: 0; }
          18% { opacity: 1; }
          100% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
        }

        @keyframes pbsPandaGentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        .pbs-secret-banner {
          margin: 4px 0 14px;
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

        /* Balloon panel pushed down into the lower marked region */
        .pbs-balloons-panel {
          margin-top: 84px;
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
          0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1.12); }
          100% { opacity: 0; transform: translate3d(var(--drift-x, 20px), -150px, 0) scale(0.35); }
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

        /* Video-style stacked deckle-edge A-Z note cards */
        .pbs-deck-stage {
          position: relative;
          width: min(92vw, 370px);
          height: 310px;
          margin-top: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-deck-card {
          position: absolute;
          width: 100%;
          min-height: 256px;
          padding: 26px 24px 24px;
          box-sizing: border-box;
          background:
            radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.92), transparent 60%),
            linear-gradient(165deg, #fbf6eb 0%, #f1e5cf 100%);
          color: #241d19;
          border-radius: 10px 14px 12px 16px;
          box-shadow:
            0 18px 36px rgba(0, 0, 0, 0.55),
            inset 0 0 26px rgba(145, 108, 66, 0.2);
          border: 1px solid rgba(176, 134, 84, 0.45);
          cursor: pointer;
          touch-action: pan-y;
          transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.34s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .pbs-deck-card.is-top.swipe-right {
          transform: translate3d(145%, 24px, 0) rotate(18deg);
          opacity: 0;
        }

        .pbs-deck-card.is-top.swipe-left {
          transform: translate3d(-145%, 24px, 0) rotate(-18deg);
          opacity: 0;
        }

        .pbs-deck-letter {
          font-family: "Caveat", cursive;
          font-size: 2.2rem;
          font-weight: 700;
          line-height: 1;
          color: #241d19;
        }

        .pbs-deck-word {
          margin: 2px 0 12px;
          font-family: "Caveat", cursive;
          font-size: 1.95rem;
          font-weight: 700;
          color: #c8285b;
        }

        .pbs-deck-text {
          margin: 0 0 12px;
          font-family: "Caveat", cursive;
          font-size: 1.48rem;
          line-height: 1.38;
          color: #2d2521;
        }

        .pbs-deck-heart {
          font-size: 0.95rem;
          color: #241d19;
        }

        .pbs-deck-footer {
          margin-top: 14px;
          display: flex;
          align-items: center;
          gap: 14px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.82rem;
          color: rgba(245, 223, 156, 0.82);
        }

        @keyframes pbsFadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {(allPopped || noteRevealed || phase === "deck") && (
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
            {phase === "pop"
              ? "🎈 Pop Every Balloon 🎈"
              : phase === "scratch"
              ? "🟡 A Hidden Note 🟡"
              : "💌 Little Notes For You 💌"}
          </h2>
          <p className="pbs-subtitle">
            {phase === "pop"
              ? "Pop them all to reveal a secret message!"
              : phase === "scratch"
              ? noteRevealed
                ? "Here it is 🤍"
                : "👆 Rub the card with your mouse or finger!"
              : "Tap or slide each card aside to reveal the next note"}
          </p>
        </div>

        {phase === "pop" && (
          <>
            <div className="pbs-panda-stage">
              <CloudSvg className="pbs-cloud-svg pbs-cloud-left" />
              <CloudSvg className="pbs-cloud-svg pbs-cloud-right" />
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
        )}

        {phase === "scratch" && (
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
                onClick={() => {
                  setCardIndex(0);
                  setPhase("deck");
                }}
              >
                NEXT SURPRISE →
              </button>
            )}
          </div>
        )}

        {phase === "deck" && (
          <>
            <div className="pbs-deck-stage">
              {[...visibleStack].reverse().map((card, revIdx) => {
                const depth = visibleStack.length - 1 - revIdx;
                const isTop = depth === 0;
                const rotateDeg = depth === 0 ? -2 : depth === 1 ? 3.5 : -4.5;
                const offsetY = depth * 11;
                const offsetX = depth * 5;

                return (
                  <article
                    key={card.letter}
                    className={`pbs-deck-card ${isTop ? "is-top" : ""} ${
                      isTop && swipeDir ? `swipe-${swipeDir}` : ""
                    }`}
                    style={{
                      zIndex: 20 - depth,
                      transform: isTop
                        ? "translate3d(0, 0, 0) rotate(-2deg)"
                        : `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${rotateDeg}deg) scale(${
                            1 - depth * 0.03
                          })`,
                    }}
                    onPointerDown={(e) => {
                      if (!isTop) return;
                      dragStartXRef.current = e.clientX;
                    }}
                    onPointerUp={(e) => {
                      if (!isTop || dragStartXRef.current === null) return;
                      const deltaX = e.clientX - dragStartXRef.current;
                      dragStartXRef.current = null;
                      if (Math.abs(deltaX) > 36) {
                        advanceCard(deltaX < 0 ? "left" : "right");
                      } else {
                        advanceCard("right");
                      }
                    }}
                  >
                    <span className="pbs-deck-letter">{card.letter}</span>
                    <h3 className="pbs-deck-word">{card.title}</h3>
                    <p className="pbs-deck-text">{card.text}</p>
                    <span className="pbs-deck-heart" aria-hidden="true">
                      ♥
                    </span>
                  </article>
                );
              })}
            </div>

            <div className="pbs-deck-footer">
              <span>
                Card {cardIndex + 1} of {AZ_NOTES.length}
              </span>
              <button
                type="button"
                className="pbs-next-btn"
                style={{ marginTop: 0, padding: "9px 20px", fontSize: "0.8rem" }}
                onClick={handleFinishAction}
              >
                FINISH →
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
