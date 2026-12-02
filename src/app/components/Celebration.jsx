"use client";
import React, { useState, useRef } from "react";

const CANDLE_POSITIONS = [
  { id: 1, left: "34%", top: "4px", color: "#ff8fab" },
  { id: 2, left: "42%", top: "-4px", color: "#ffd166" },
  { id: 3, left: "50%", top: "-10px", color: "#ff758f" },
  { id: 4, left: "58%", top: "-3px", color: "#a8dadc" },
  { id: 5, left: "66%", top: "5px", color: "#ffc2d1" },
];

const SURPRISE_GIFTS = [
  {
    id: 1,
    boxBg: "linear-gradient(145deg, #f4c2c2, #e5989b)",
    ribbon: "#fff8f6",
    emoji: "💌",
    badge: "GIFT 01 • SWEET NOTE",
    title: "Happy Birthday, Sunshine!",
    message:
      "Wishing you a day full of warm sunlight, soft smiles, and every little happiness that makes your heart glow.",
    extra: "Tap ✕ at the top to close and check the next gift.",
  },
  {
    id: 2,
    boxBg: "linear-gradient(145deg, #ffffff, #f3e8ee)",
    ribbon: "#c9184a",
    emoji: "🍓",
    badge: "GIFT 02 • BIRTHDAY WISHES",
    title: "Little Wishes For Your Year",
    message:
      "May this year bring you calm mornings, exciting adventures, true friends, and every wish you blew out on your candles.",
    extra: "Your wishes are officially in motion ✨",
  },
  {
    id: 3,
    boxBg: "linear-gradient(145deg, #9b2226, #6a040f)",
    ribbon: "#e9c46a",
    emoji: "👑",
    badge: "GIFT 03 • SPECIAL SPOTLIGHT",
    title: "Today Is All About You",
    message:
      "No rush, no worries—just celebrate yourself today. You deserve all the sweet moments and thoughtful surprises.",
    extra: "Enjoy every second of your celebration 🎂",
  },
  {
    id: 4,
    boxBg: "linear-gradient(145deg, #e09f7d, #c97b63)",
    ribbon: "#fff1e6",
    emoji: "🎁",
    badge: "GIFT 04 • MEMORY KEEPSAKE",
    title: "A Special Keepsake For You",
    message:
      "Keep this little memory close—whenever you revisit this page, a piece of today's celebration will always be waiting for you.",
    extra: "You can customize this message anytime in SURPRISE_GIFTS.",
  },
];

export default function Celebration({ onComplete, onNext }) {
  const [stage, setStage] = useState("wish"); // 'wish' | 'cut' | 'celebrate'
  const [candles, setCandles] = useState(
    CANDLE_POSITIONS.map((c) => ({ ...c, lit: true, smoking: false }))
  );

  // যেখানে কাটা হচ্ছে তার পজিশন (কেকের ভেতর শতাংশে 18% থেকে 82%)
  const [cutRatio, setCutRatio] = useState(56);
  const [sliceProgress, setSliceProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTrail, setDragTrail] = useState([]);
  const [isSliced, setIsSliced] = useState(false);

  // ৪টি গিফট বক্স স্টেট
  const [openedGifts, setOpenedGifts] = useState([]);
  const [activeGift, setActiveGift] = useState(null);

  // সেলিব্রেশন ঝরি ও স্নোফল
  const [confetti, setConfetti] = useState([]);
  const [snowflakes, setSnowflakes] = useState([]);

  const cakeSurfaceRef = useRef(null);
  const stageContainerRef = useRef(null);
  const lastPointerRef = useRef(null);

  const launchCelebration = () => {
    const colors = ["#ff4d8d", "#ffd166", "#c9184a", "#a8dadc", "#f783ac", "#ffffff"];
    const pieces = Array.from({ length: 56 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.4,
      duration: 2.3 + Math.random() * 1.8,
      color: colors[i % colors.length],
      size: 7 + Math.random() * 7,
      drift: (Math.random() - 0.5) * 90,
    }));
    setConfetti(pieces);

    const snow = Array.from({ length: 38 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2.2,
      duration: 3.5 + Math.random() * 2.5,
      size: 5 + Math.random() * 7,
      opacity: 0.6 + Math.random() * 0.35,
    }));
    setSnowflakes(snow);
  };

  const handleBlowCandle = (id) => {
    if (stage !== "wish") return;

    setCandles((prev) => {
      const nextCandles = prev.map((c) =>
        c.id === id && c.lit ? { ...c, lit: false, smoking: true } : c
      );
      if (nextCandles.every((c) => !c.lit)) {
        setTimeout(() => setStage("cut"), 500);
      }
      return nextCandles;
    });

    setTimeout(() => {
      setCandles((prev) =>
        prev.map((c) => (c.id === id ? { ...c, smoking: false } : c))
      );
    }, 2300);
  };

  const getStagePoint = (e) => {
    if (!stageContainerRef.current) return null;
    const rect = stageContainerRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const updateCutPositionFromClientX = (clientX) => {
    if (!cakeSurfaceRef.current) return;
    const cRect = cakeSurfaceRef.current.getBoundingClientRect();
    const relX = ((clientX - cRect.left) / cRect.width) * 100;
    const clamped = Math.max(20, Math.min(80, relX));
    setCutRatio(clamped);
  };

  const handlePointerDown = (e) => {
    if (stage !== "cut" || isSliced) return;
    const pt = getStagePoint(e);
    if (!pt) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    updateCutPositionFromClientX(clientX);
    setIsDragging(true);
    lastPointerRef.current = pt;
    setDragTrail([pt]);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || stage !== "cut" || isSliced) return;
    const pt = getStagePoint(e);
    if (!pt || !lastPointerRef.current) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    updateCutPositionFromClientX(clientX);

    const dx = pt.x - lastPointerRef.current.x;
    const dy = pt.y - lastPointerRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 2) {
      lastPointerRef.current = pt;
      setDragTrail((prev) => [...prev.slice(-22), pt]);

      setSliceProgress((prev) => {
        const next = Math.min(100, prev + dist * 0.7);
        if (next >= 100 && !isSliced) {
          setIsSliced(true);
          setIsDragging(false);
          setStage("celebrate");
          launchCelebration();
        }
        return next;
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setDragTrail([]);
    lastPointerRef.current = null;
  };

  const handleOpenGift = (gift) => {
    setActiveGift(gift);
    if (!openedGifts.includes(gift.id)) {
      setOpenedGifts((prev) => [...prev, gift.id]);
    }
  };

  // কেকের ডান অংশ (cutRatio থেকে 100%) আলাদা হবে, বাম অংশ (0 থেকে cutRatio) জায়গায় থাকবে
  const leftClip = `polygon(0 0, ${cutRatio}% 0, ${cutRatio + 2}% 100%, 0% 100%)`;
  const rightClip = `polygon(${cutRatio}% 0, 100% 0, 100% 100%, ${cutRatio + 2}% 100%)`;

  return (
    <div
      ref={stageContainerRef}
      className="full-celebration-screen"
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    >
      <style>{`
        .full-celebration-screen {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          padding: 14px 14px 20px;
          background:
            radial-gradient(circle at 78% 14%, rgba(255, 244, 214, 0.72), transparent 36%),
            linear-gradient(180deg, #ead8cb 0%, #dfc4b2 46%, #d5b49f 100%);
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: 'Georgia', 'Poppins', sans-serif;
        }

        /* জানালার হালকা রোদের ছায়া */
        .window-sunlight {
          position: absolute;
          top: -20px;
          right: -20px;
          width: 240px;
          height: 240px;
          background: linear-gradient(135deg, rgba(255, 252, 240, 0.36), transparent 70%);
          transform: rotate(18deg);
          pointer-events: none;
          z-index: 1;
        }

        /* ব্যাকগ্রাউন্ডের ওপরের বেলুন ডেকোরেশন */
        .top-balloons-decor {
          position: relative;
          width: 100%;
          max-width: 720px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          pointer-events: none;
          z-index: 6;
        }

        .balloon-group {
          display: flex;
          gap: 10px;
        }

        .party-balloon {
          position: relative;
          width: 34px;
          height: 42px;
          border-radius: 50% 50% 46% 46%;
          background: radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.78), var(--bal-color));
          box-shadow: 0 6px 14px rgba(60, 30, 20, 0.16);
          animation: swayBalloon 3.6s ease-in-out infinite;
        }

        .party-balloon::after {
          content: "";
          position: absolute;
          bottom: -16px;
          left: 50%;
          width: 1px;
          height: 17px;
          background: rgba(90, 55, 45, 0.4);
        }

        .party-balloon:nth-child(2) {
          margin-top: 10px;
          animation-delay: 1.1s;
        }

        @keyframes swayBalloon {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-7px) rotate(3deg); }
        }

        /* উপরের নির্দেশনা হেডার */
        .top-prompt-area {
          position: relative;
          z-index: 15;
          text-align: center;
          max-width: 520px;
          margin: 4px auto 8px;
        }

        .prompt-title {
          margin: 0 0 6px;
          font-size: clamp(1.45rem, 4.2vw, 2.15rem);
          font-weight: 700;
          color: #6d1a24;
          text-shadow: 0 1px 0 rgba(255, 255, 255, 0.7);
        }

        .prompt-sub {
          margin: 0 auto;
          display: inline-block;
          font-size: clamp(0.84rem, 2.4vw, 0.98rem);
          color: #4a2c24;
          background: rgba(255, 250, 245, 0.85);
          padding: 5px 15px;
          border-radius: 999px;
          border: 1px solid rgba(155, 44, 62, 0.25);
          box-shadow: 0 3px 10px rgba(60, 30, 20, 0.08);
        }

        .slice-bar-outer {
          width: 220px;
          height: 8px;
          margin: 8px auto 0;
          background: rgba(255, 255, 255, 0.65);
          border-radius: 99px;
          overflow: hidden;
          border: 1px solid rgba(155, 44, 62, 0.3);
        }

        .slice-bar-inner {
          height: 100%;
          background: linear-gradient(90deg, #e56b8a, #9b2226);
          transition: width 0.08s linear;
        }

        /* মার্বেল টেবিল ও সেন্টার সিন */
        .marble-scene-wrap {
          position: relative;
          width: 100%;
          max-width: 820px;
          flex: 1;
          min-height: 430px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
          z-index: 8;
        }

        .marble-tabletop {
          position: relative;
          width: 100%;
          height: 235px;
          border-radius: 26px 26px 0 0;
          background:
            radial-gradient(ellipse at 50% 18%, rgba(255, 255, 255, 0.78), transparent 65%),
            repeating-linear-gradient(
              118deg,
              rgba(180, 158, 145, 0.14) 0px,
              rgba(180, 158, 145, 0.14) 3px,
              transparent 3px,
              transparent 24px
            ),
            linear-gradient(180deg, #f5efe9 0%, #e7ddd4 55%, #d6c8bc 100%);
          box-shadow:
            inset 0 3px 8px rgba(255, 255, 255, 0.85),
            0 -6px 24px rgba(65, 38, 28, 0.14);
          border-top: 2px solid rgba(255, 255, 255, 0.85);
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }

        /* কেক পজিশনিং (টেবিলের মাঝখানে বড় করে) */
        .cake-hero-zone {
          position: relative;
          margin-top: -138px;
          width: 280px;
          height: 225px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          cursor: ${stage === "cut" && !isSliced ? "crosshair" : "default"};
          z-index: 12;
        }

        .cake-platter {
          position: absolute;
          bottom: 2px;
          width: 264px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(180deg, #ffffff 0%, #ece6e2 75%, #d5ccc6 100%);
          box-shadow: 0 8px 18px rgba(55, 28, 20, 0.24), inset 0 2px 4px #fff;
          z-index: 1;
        }

        /* কেকের মূল কন্টেইনার (বাম ও ডান অংশ একসাথে বা আলাদা) */
        .cake-split-container {
          position: relative;
          width: 226px;
          height: 152px;
          margin-bottom: 12px;
          z-index: 4;
        }

        .cake-half-layer {
          position: absolute;
          inset: 0;
          transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .cake-half-layer.right-piece.sliced-apart {
          transform: translate(28px, 14px) rotate(5deg);
        }

        .cake-half-layer.left-piece.sliced-apart {
          transform: translate(-8px, 3px) rotate(-1.5deg);
        }

        /* ভ্যানিলা কেকের সিলিন্ডার বডি */
        .vanilla-cake-body {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 14px 14px 24px 24px;
          background: linear-gradient(
            90deg,
            #e8cfa9 0%,
            #faebd7 24%,
            #fff7eb 52%,
            #f0d8b5 80%,
            #dfc29b 100%
          );
          box-shadow: inset 0 -6px 12px rgba(155, 110, 80, 0.18);
          overflow: hidden;
        }

        /* ওপরে ক্রিমের পাইপড রোজেট বর্ডার */
        .top-rosette-row {
          position: absolute;
          top: -11px;
          left: 50%;
          transform: translateX(-50%);
          width: 234px;
          height: 26px;
          border-radius: 50%;
          background: radial-gradient(ellipse at 50% 50%, #fff6f8 0%, #ffc2d4 65%, #ff8fab 100%);
          box-shadow: 0 3px 6px rgba(130, 45, 65, 0.2);
          z-index: 5;
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 0 6px;
          box-sizing: border-box;
        }

        .rosette-swirl {
          width: 18px;
          height: 16px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 35%, #ffe5ec, #ff8fab 70%, #e56b8a 100%);
          box-shadow: inset -1px -2px 3px rgba(140, 30, 55, 0.25);
        }

        /* নিচের ক্রিমের রোজেট বর্ডার */
        .bottom-rosette-row {
          position: absolute;
          bottom: -5px;
          left: 50%;
          transform: translateX(-50%);
          width: 232px;
          height: 20px;
          display: flex;
          justify-content: space-around;
          z-index: 6;
        }

        /* স্ট্রবেরি ও রেড হার্ট ডেকোরেশন */
        .strawberry-berry {
          position: absolute;
          width: 18px;
          height: 16px;
          border-radius: 45% 45% 55% 55%;
          background: radial-gradient(circle at 35% 30%, #ff4d6d, #c9184a 75%, #800f2f 100%);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          z-index: 7;
        }
        .strawberry-berry::before {
          content: "🌿";
          position: absolute;
          top: -7px;
          left: 2px;
          font-size: 9px;
        }

        .cake-caption-text {
          position: absolute;
          top: 52px;
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
          color: #9b1b30;
          font-style: italic;
          font-weight: 700;
          font-size: 1.05rem;
          line-height: 1.15;
          pointer-events: none;
          z-index: 4;
          white-space: nowrap;
        }

        .mini-red-heart {
          position: absolute;
          color: #d62839;
          font-size: 9px;
          line-height: 1;
          pointer-events: none;
          z-index: 4;
        }

        /* যেখানে কাটা হচ্ছে সেই লাইন */
        .active-cut-seam {
          position: absolute;
          top: -12px;
          width: 3px;
          background: linear-gradient(180deg, #ffffff, #9b1b30);
          transform: translateX(-50%);
          z-index: 14;
          box-shadow: 0 0 8px rgba(255, 255, 255, 0.95);
        }

        /* ৫টি মোমবাতি ও আগুন */
        .candles-top-bar {
          position: absolute;
          top: -42px;
          left: 0;
          width: 100%;
          height: 54px;
          z-index: 20;
        }

        .candle-item {
          position: absolute;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        .flame-tap-zone {
          width: 34px;
          height: 38px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          position: relative;
        }

        .real-flame {
          width: 13px;
          height: 23px;
          background: radial-gradient(
            ellipse at 50% 76%,
            #ffffff 0%,
            #fff3b0 36%,
            #ff9f1c 74%,
            rgba(255, 84, 0, 0) 100%
          );
          border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
          box-shadow:
            0 0 10px #ffbe0b,
            0 0 22px rgba(255, 159, 28, 0.85);
          transform-origin: bottom center;
          animation: flameDance 0.16s infinite alternate ease-in-out;
        }

        @keyframes flameDance {
          0% { transform: scale(0.95, 1.04) rotate(-2deg); }
          100% { transform: scale(1.04, 0.96) rotate(2deg); }
        }

        .smoke-plume {
          position: absolute;
          bottom: 3px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }

        .smoke-ring {
          position: absolute;
          bottom: 0;
          left: -4px;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(145, 145, 155, 0.75) 0%, rgba(210, 210, 215, 0) 75%);
          animation: smokeDriftUp 2.1s ease-out forwards;
        }
        .smoke-ring.r2 { animation-delay: 0.22s; width: 12px; height: 12px; }
        .smoke-ring.r3 { animation-delay: 0.44s; width: 14px; height: 14px; }

        @keyframes smokeDriftUp {
          0% { transform: translate(0, 0) scale(0.6); opacity: 0.85; }
          45% { transform: translate(-6px, -24px) scale(1.3); opacity: 0.55; }
          80% { transform: translate(7px, -48px) scale(1.8); opacity: 0.25; }
          100% { transform: translate(-2px, -72px) scale(2.2); opacity: 0; }
        }

        .candle-wick-tiny {
          width: 2px;
          height: 5px;
          background: #2b2d42;
        }

        .candle-rod {
          width: 9px;
          height: 34px;
          border-radius: 3px;
          background: repeating-linear-gradient(
            -45deg,
            var(--rod-c),
            var(--rod-c) 3.5px,
            #ffffff 3.5px,
            #ffffff 7px
          );
          box-shadow: inset -1.5px 0 3px rgba(0, 0, 0, 0.16), 0 2px 4px rgba(0, 0, 0, 0.14);
        }

        /* মার্বেল টেবিলের ওপর ৪টি গিফট বক্স (বাম ও ডান পাশে সুন্দরভাবে সাজানো) */
        .gifts-grid-table {
          position: relative;
          width: 100%;
          padding: 96px 12px 10px;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          box-sizing: border-box;
          z-index: 11;
        }

        .gift-card-btn {
          background: none;
          border: none;
          padding: 4px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.22s ease;
        }
        .gift-card-btn:hover,
        .gift-card-btn:active {
          transform: translateY(-6px) scale(1.05);
        }

        .ribbon-gift-box {
          position: relative;
          width: 66px;
          height: 56px;
          border-radius: 8px;
          background: var(--box-bg);
          box-shadow: 0 10px 18px rgba(45, 22, 16, 0.22), inset 0 2px 3px rgba(255, 255, 255, 0.5);
        }

        .ribbon-gift-lid {
          position: absolute;
          top: -8px;
          left: -3px;
          width: 72px;
          height: 14px;
          border-radius: 6px;
          background: var(--box-bg);
          filter: brightness(1.06);
          box-shadow: 0 3px 6px rgba(0, 0, 0, 0.14);
        }

        .ribbon-v {
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 11px;
          height: 64px;
          background: var(--rib-c);
          z-index: 2;
        }

        .ribbon-h {
          position: absolute;
          top: 22px;
          left: 0;
          width: 100%;
          height: 9px;
          background: var(--rib-c);
          z-index: 1;
        }

        .ribbon-bow-top {
          position: absolute;
          top: -19px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 1.05rem;
          z-index: 3;
        }

        .gift-tag-text {
          margin-top: 6px;
          font-size: 0.72rem;
          font-weight: 700;
          color: #4a2c24;
          background: rgba(255, 252, 248, 0.9);
          padding: 2px 9px;
          border-radius: 999px;
          border: 1px solid rgba(155, 27, 48, 0.2);
        }

        /* নিচের স্ট্যাটাস ও Continue বাটন */
        .bottom-controls {
          position: relative;
          z-index: 16;
          text-align: center;
          margin-top: 4px;
        }

        .status-summary {
          margin: 0;
          font-size: 0.84rem;
          color: #4a2c24;
          font-weight: 600;
        }

        .continue-celebrate-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #c9184a, #9b1b30);
          color: #fff;
          border: none;
          padding: 10px 24px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.92rem;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(155, 27, 48, 0.35);
        }

        /* ফুল-স্ক্রিন সারপ্রাইজ ওভারলে */
        .surprise-overlay {
          position: fixed;
          inset: 0;
          background: rgba(32, 14, 18, 0.68);
          backdrop-filter: blur(6px);
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }

        .surprise-modal-box {
          position: relative;
          width: 100%;
          max-width: 400px;
          background: linear-gradient(180deg, #fffdfb 0%, #fdf0f3 100%);
          border-radius: 24px;
          padding: 30px 22px 24px;
          text-align: center;
          box-shadow: 0 22px 48px rgba(20, 6, 10, 0.38);
          border: 2px solid #f4acb7;
        }

        .close-modal-x {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: #ffe5ec;
          color: #9b1b30;
          font-size: 1.15rem;
          font-weight: 800;
          cursor: pointer;
        }

        .modal-pill {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #9b1b30;
          background: #ffe5ec;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 10px;
        }

        .modal-emoji {
          font-size: 3rem;
          margin-bottom: 8px;
        }

        .modal-heading {
          margin: 0 0 10px;
          font-size: 1.38rem;
          color: #3d1620;
        }

        .modal-body-copy {
          margin: 0 0 12px;
          font-size: 0.96rem;
          line-height: 1.58;
          color: #56323b;
        }

        .modal-footnote {
          margin: 0;
          font-size: 0.82rem;
          color: #9b1b30;
          font-style: italic;
        }

        /* ঝরি ও স্নোফল */
        .festive-confetti {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 70;
          border-radius: 2px;
          animation: confettiDrop linear infinite;
        }

        @keyframes confettiDrop {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--drift), 106vh, 0) rotate(640deg); opacity: 0.85; }
        }

        .festive-snow {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 65;
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 40%, rgba(255, 255, 255, 0.15) 100%);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
          animation: snowDrop linear infinite;
        }

        @keyframes snowDrop {
          0% { transform: translate3d(0, -10px, 0); }
          50% { transform: translate3d(16px, 52vh, 0); }
          100% { transform: translate3d(-12px, 106vh, 0); }
        }
      `}</style>

      <div className="window-sunlight" />

      {/* ঝরি ও স্নোফল */}
      {confetti.map((item) => (
        <span
          key={`cf-${item.id}`}
          className="festive-confetti"
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.size * 0.6}px`,
            backgroundColor: item.color,
            "--drift": `${item.drift}px`,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        />
      ))}

      {snowflakes.map((flake) => (
        <span
          key={`sn-${flake.id}`}
          className="festive-snow"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
          }}
        />
      ))}

      {/* ব্যাকগ্রাউন্ডের ওপরে বেলুন ডেকোরেশন */}
      <div className="top-balloons-decor">
        <div className="balloon-group">
          <div className="party-balloon" style={{ "--bal-color": "#ff8fab" }} />
          <div className="party-balloon" style={{ "--bal-color": "#ffd166" }} />
        </div>
        <div className="balloon-group">
          <div className="party-balloon" style={{ "--bal-color": "#c9184a" }} />
          <div className="party-balloon" style={{ "--bal-color": "#f4acb7" }} />
        </div>
      </div>

      {/* উপরের টেক্সট */}
      <div className="top-prompt-area">
        {stage === "wish" ? (
          <div key="wish-mode">
            <h2 className="prompt-title">Make a Wish! ✨</h2>
            <p className="prompt-sub">
              Tap the flame on each candle to blow it out.
            </p>
          </div>
        ) : (
          <div key="cut-mode">
            <h2 className="prompt-title">
              {isSliced
                ? "Happy Birthday Celebration! 🎉❄️"
                : "Swipe to Cut the Cake! 🔪"}
            </h2>
            <p className="prompt-sub">
              {isSliced
                ? "Tap any of the 4 gift boxes on the marble table!"
                : "Drag your finger/cursor inside box to slice..."}
            </p>
          </div>
        )}

        {stage === "cut" && !isSliced && (
          <div className="slice-bar-outer">
            <div
              className="slice-bar-inner"
              style={{ width: `${sliceProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* মার্বেল টেবিল, রেফারেন্স স্টাইলের কেক ও ৪টি গিফট বক্স */}
      <div className="marble-scene-wrap">
        <div className="marble-tabletop">
          <div
            ref={cakeSurfaceRef}
            className="cake-hero-zone"
          >
            <div className="cake-platter" />

            <div className="cake-split-container">
              {/* ৫টি স্ট্রাইপড মোমবাতি */}
              <div className="candles-top-bar">
                {candles.map((candle) => (
                  <div
                    key={candle.id}
                    className="candle-item"
                    style={{
                      left: candle.left,
                      top: candle.top,
                      "--rod-c": candle.color,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBlowCandle(candle.id);
                    }}
                  >
                    <div className="flame-tap-zone">
                      {candle.lit && <div className="real-flame" />}
                      {candle.smoking && (
                        <div className="smoke-plume">
                          <span className="smoke-ring" />
                          <span className="smoke-ring r2" />
                          <span className="smoke-ring r3" />
                        </div>
                      )}
                    </div>
                    <div className="candle-wick-tiny" />
                    <div className="candle-rod" />
                  </div>
                ))}
              </div>

              {/* যেখানে কাটা হচ্ছে সেই লাইন */}
              {stage === "cut" && sliceProgress > 0 && !isSliced && (
                <div
                  className="active-cut-seam"
                  style={{
                    left: `${cutRatio}%`,
                    height: `${Math.min(156, (sliceProgress / 100) * 156)}px`,
                  }}
                />
              )}

              {/* কেকের বাম অংশ (যেখানে কাটা হচ্ছে তার বাম দিক) */}
              <div
                className={`cake-half-layer left-piece ${isSliced ? "sliced-apart" : ""}`}
                style={{ clipPath: leftClip }}
              >
                <div className="top-rosette-row">
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                </div>
                <div className="vanilla-cake-body">
                  <div className="cake-caption-text">
                    Happy
                    <br />
                    Birthday
                    <br />♡
                  </div>
                  <span className="mini-red-heart" style={{ top: 44, left: 26 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 72, left: 42 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 96, left: 22 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 48, left: 162 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 76, left: 176 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 98, left: 156 }}>♥</span>
                </div>
                <div className="bottom-rosette-row">
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                </div>
                <span className="strawberry-berry" style={{ top: -8, left: 46 }} />
                <span className="strawberry-berry" style={{ top: -14, left: 102 }} />
              </div>

              {/* কেকের কাটা অংশ (যেখানে কাটা হচ্ছে ঠিক সেই অংশটাই আলাদা হবে) */}
              <div
                className={`cake-half-layer right-piece ${isSliced ? "sliced-apart" : ""}`}
                style={{ clipPath: rightClip }}
              >
                <div className="top-rosette-row">
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                </div>
                <div className="vanilla-cake-body">
                  <div className="cake-caption-text">
                    Happy
                    <br />
                    Birthday
                    <br />♡
                  </div>
                  <span className="mini-red-heart" style={{ top: 44, left: 26 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 72, left: 42 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 96, left: 22 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 48, left: 162 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 76, left: 176 }}>♥</span>
                  <span className="mini-red-heart" style={{ top: 98, left: 156 }}>♥</span>
                </div>
                <div className="bottom-rosette-row">
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                  <span className="rosette-swirl" />
                </div>
                <span className="strawberry-berry" style={{ top: -10, left: 154 }} />
              </div>
            </div>
          </div>

          {/* মার্বেল টেবিলের ওপর ৪টি গিফট বক্স */}
          <div className="gifts-grid-table">
            {SURPRISE_GIFTS.map((gift, index) => {
              const opened = openedGifts.includes(gift.id);
              return (
                <button
                  key={gift.id}
                  type="button"
                  className="gift-card-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenGift(gift);
                  }}
                >
                  <div
                    className="ribbon-gift-box"
                    style={{
                      "--box-bg": gift.boxBg,
                      "--rib-c": gift.ribbon,
                    }}
                  >
                    <span className="ribbon-bow-top">🎀</span>
                    <div className="ribbon-gift-lid" />
                    <div className="ribbon-v" />
                    <div className="ribbon-h" />
                  </div>
                  <span className="gift-tag-text">
                    {opened ? "Opened ✓" : `Gift ${index + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* সোয়াইপ করার সময় ছুরির ট্রেইল */}
      {dragTrail.length > 1 && (
        <svg
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: 35,
          }}
        >
          <polyline
            fill="none"
            stroke="#c9184a"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={dragTrail.map((p) => `${p.x},${p.y}`).join(" ")}
            style={{ filter: "drop-shadow(0 0 6px #fff)" }}
          />
        </svg>
      )}

      {/* নিচের স্ট্যাটাস ও Continue বাটন */}
      <div className="bottom-controls">
        <p className="status-summary">
          {stage === "wish"
            ? `Candles lit: ${candles.filter((c) => c.lit).length} / ${candles.length} • Gifts opened: ${openedGifts.length}/4`
            : isSliced
            ? `Gifts opened: ${openedGifts.length}/4 • Confetti & snow active!`
            : `Slicing: ${Math.round(sliceProgress)}% • Gifts opened: ${openedGifts.length}/4`}
        </p>

        {isSliced && (onComplete || onNext) && (
          <button
            type="button"
            className="continue-celebrate-btn"
            onClick={(e) => {
              e.stopPropagation();
              onComplete ? onComplete() : onNext();
            }}
          >
            Continue Surprise 💖
          </button>
        )}
      </div>

      {/* ফুল-স্ক্রিন সারপ্রাইজ ওভারলে */}
      {activeGift && (
        <div
          className="surprise-overlay"
          onClick={() => setActiveGift(null)}
        >
          <div
            className="surprise-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="close-modal-x"
              onClick={() => setActiveGift(null)}
              aria-label="Close"
            >
              ✕
            </button>
            <span className="modal-pill">{activeGift.badge}</span>
            <div className="modal-emoji">{activeGift.emoji}</div>
            <h3 className="modal-heading">{activeGift.title}</h3>
            <p className="modal-body-copy">{activeGift.message}</p>
            <p className="modal-footnote">{activeGift.extra}</p>
          </div>
        </div>
      )}
    </div>
  );
}
