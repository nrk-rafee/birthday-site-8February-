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
    extra: "Tap ✕ to close and open another gift.",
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

  // কেক কাটার রেঞ্জ (শতাংশে: startPct থেকে currentPct পর্যন্ত যে অংশটুকু কাটছে)
  const [sliceStartPct, setSliceStartPct] = useState(50);
  const [sliceEndPct, setSliceEndPct] = useState(50);
  const [sliceProgress, setSliceProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [knifeLine, setKnifeLine] = useState(null); // { x1, y1, x2, y2 }
  const [isSliced, setIsSliced] = useState(false);

  // গিফট বক্স ও মোডাল
  const [openedGifts, setOpenedGifts] = useState([]);
  const [activeGift, setActiveGift] = useState(null);

  // সেলিব্রেশন ঝরি ও স্নোফল
  const [confetti, setConfetti] = useState([]);
  const [snowflakes, setSnowflakes] = useState([]);

  const cakeBoxRef = useRef(null);
  const screenRef = useRef(null);
  const startScreenPtRef = useRef(null);
  const lastScreenPtRef = useRef(null);

  const launchCelebration = () => {
    const colors = ["#ff4d8d", "#ffd166", "#c9184a", "#a8dadc", "#f783ac", "#ffffff"];
    const pieces = Array.from({ length: 54 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.3,
      duration: 2.3 + Math.random() * 1.7,
      color: colors[i % colors.length],
      size: 7 + Math.random() * 7,
      drift: (Math.random() - 0.5) * 90,
    }));
    setConfetti(pieces);

    const snow = Array.from({ length: 36 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2.2,
      duration: 3.4 + Math.random() * 2.5,
      size: 5 + Math.random() * 7,
      opacity: 0.65 + Math.random() * 0.3,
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

  const getScreenCoords = (e) => {
    if (!screenRef.current) return null;
    const rect = screenRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      clientX,
    };
  };

  const getCakePctFromClientX = (clientX) => {
    if (!cakeBoxRef.current) return 50;
    const rect = cakeBoxRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    return Math.max(12, Math.min(88, pct));
  };

  const handlePointerDown = (e) => {
    if (stage !== "cut" || isSliced) return;
    const pt = getScreenCoords(e);
    if (!pt) return;

    const startPct = getCakePctFromClientX(pt.clientX);
    setSliceStartPct(startPct);
    setSliceEndPct(startPct);
    setIsDragging(true);
    startScreenPtRef.current = { x: pt.x, y: pt.y };
    lastScreenPtRef.current = { x: pt.x, y: pt.y };
    setKnifeLine({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
  };

  const handlePointerMove = (e) => {
    if (!isDragging || stage !== "cut" || isSliced) return;
    const pt = getScreenCoords(e);
    if (!pt || !startScreenPtRef.current || !lastScreenPtRef.current) return;

    const endPct = getCakePctFromClientX(pt.clientX);
    setSliceEndPct(endPct);
    setKnifeLine({
      x1: startScreenPtRef.current.x,
      y1: startScreenPtRef.current.y,
      x2: pt.x,
      y2: pt.y,
    });

    const stepDist = Math.hypot(
      pt.x - lastScreenPtRef.current.x,
      pt.y - lastScreenPtRef.current.y
    );

    if (stepDist > 2) {
      lastScreenPtRef.current = { x: pt.x, y: pt.y };
      setSliceProgress((prev) => {
        const next = Math.min(100, prev + stepDist * 0.72);
        if (next >= 100 && !isSliced) {
          setIsSliced(true);
          setIsDragging(false);
          setKnifeLine(null);
          setStage("celebrate");
          launchCelebration();
        }
        return next;
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setKnifeLine(null);
    startScreenPtRef.current = null;
    lastScreenPtRef.current = null;
  };

  const handleOpenGift = (gift) => {
    setActiveGift(gift);
    if (!openedGifts.includes(gift.id)) {
      setOpenedGifts((prev) => [...prev, gift.id]);
    }
  };

  // কাটা অংশের সীমা: যেখানে শুরু করে যেখানে শেষ করেছে তার মাঝখানের অংশটাই স্লাইস হবে
  const minCutPct = Math.max(12, Math.min(sliceStartPct, sliceEndPct));
  const maxCutPct = Math.min(88, Math.max(sliceStartPct, sliceEndPct));
  // খুব কম টানলেও যেন একটি পরিষ্কার স্লাইস পিস বোঝা যায়
  const effectiveRightPct = Math.max(maxCutPct, Math.min(88, minCutPct + 14));
  const sliceWidthPct = Math.max(10, effectiveRightPct - minCutPct);
  const sliceDirectionSign = sliceEndPct >= sliceStartPct ? 1 : -1;

  return (
    <div
      ref={screenRef}
      className="bday-full-canvas"
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    >
      <style>{`
        .bday-full-canvas {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          padding: 12px 12px 18px;
          background:
            radial-gradient(circle at 78% 14%, rgba(255, 246, 224, 0.75), transparent 38%),
            linear-gradient(180deg, #ede0d4 0%, #e1c9b7 50%, #d4b49e 100%);
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: 'Georgia', 'Poppins', sans-serif;
        }

        /* ওপরের বেলুন ডেকোরেশন */
        .decor-balloons-row {
          position: relative;
          width: 100%;
          max-width: 780px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          pointer-events: none;
          z-index: 6;
        }

        .balloon-pair {
          display: flex;
          gap: 10px;
        }

        .decor-balloon {
          position: relative;
          width: 32px;
          height: 40px;
          border-radius: 50% 50% 46% 46%;
          background: radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.8), var(--b-c));
          box-shadow: 0 6px 12px rgba(60, 30, 20, 0.14);
          animation: balloonFloat 3.5s ease-in-out infinite;
        }

        .decor-balloon::after {
          content: "";
          position: absolute;
          bottom: -14px;
          left: 50%;
          width: 1px;
          height: 14px;
          background: rgba(90, 55, 45, 0.35);
        }

        .decor-balloon:nth-child(2) {
          margin-top: 8px;
          animation-delay: 1s;
        }

        @keyframes balloonFloat {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-6px) rotate(2deg); }
        }

        /* উপরের টেক্সট */
        .top-instruction-header {
          position: relative;
          z-index: 15;
          text-align: center;
          max-width: 540px;
          margin: 2px auto 6px;
        }

        .instruction-title {
          margin: 0 0 5px;
          font-size: clamp(1.4rem, 4vw, 2.05rem);
          font-weight: 700;
          color: #6d1a24;
        }

        .instruction-sub {
          margin: 0 auto;
          display: inline-block;
          font-size: clamp(0.82rem, 2.3vw, 0.96rem);
          color: #4a2c24;
          background: rgba(255, 252, 248, 0.88);
          padding: 5px 14px;
          border-radius: 999px;
          border: 1px solid rgba(155, 27, 48, 0.24);
        }

        .progress-track {
          width: 210px;
          height: 8px;
          margin: 7px auto 0;
          background: rgba(255, 255, 255, 0.7);
          border-radius: 99px;
          overflow: hidden;
          border: 1px solid rgba(155, 27, 48, 0.3);
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #e56b8a, #9b2226);
          transition: width 0.08s linear;
        }

        /* সেন্টার স্টেজ: মাঝখানে কেক, বামে ২ গিফট, ডানে ২ গিফট */
        .center-table-stage {
          position: relative;
          width: 100%;
          max-width: 860px;
          flex: 1;
          min-height: 410px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
          z-index: 8;
        }

        /* কেক একদম মাঝখানে */
        .centered-cake-holder {
          position: relative;
          width: 250px;
          height: 205px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          margin-bottom: -26px;
          z-index: 14;
          cursor: ${stage === "cut" && !isSliced ? "crosshair" : "default"};
        }

        .cake-base-plate {
          position: absolute;
          bottom: 2px;
          left: 50%;
          transform: translateX(-50%);
          width: 246px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(180deg, #ffffff 0%, #eae4df 75%, #d2c7c0 100%);
          box-shadow: 0 8px 16px rgba(55, 28, 20, 0.22);
          z-index: 1;
        }

        .cake-main-frame {
          position: relative;
          width: 210px;
          height: 142px;
          margin-bottom: 10px;
          z-index: 4;
        }

        .cake-part-wrapper {
          position: absolute;
          inset: 0;
          transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
        }

        .cake-body-shell {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 14px 14px 22px 22px;
          background: linear-gradient(
            90deg,
            #e8cfa9 0%,
            #faebd7 25%,
            #fff8ed 52%,
            #f0d8b5 80%,
            #dfc29b 100%
          );
          box-shadow: inset 0 -5px 10px rgba(155, 110, 80, 0.16);
          overflow: hidden;
        }

        .cake-crown-icing {
          position: absolute;
          top: -10px;
          left: 50%;
          transform: translateX(-50%);
          width: 218px;
          height: 24px;
          border-radius: 50%;
          background: radial-gradient(ellipse at 50% 50%, #fff6f8 0%, #ffc2d4 65%, #ff8fab 100%);
          box-shadow: 0 3px 6px rgba(130, 45, 65, 0.18);
          z-index: 5;
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 0 6px;
          box-sizing: border-box;
        }

        .swirl-puff {
          width: 16px;
          height: 14px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 35%, #ffe5ec, #ff8fab 70%, #e56b8a 100%);
        }

        .cake-skirt-icing {
          position: absolute;
          bottom: -4px;
          left: 50%;
          transform: translateX(-50%);
          width: 216px;
          height: 18px;
          display: flex;
          justify-content: space-around;
          z-index: 6;
        }

        .berry-top {
          position: absolute;
          width: 16px;
          height: 14px;
          border-radius: 45% 45% 55% 55%;
          background: radial-gradient(circle at 35% 30%, #ff4d6d, #c9184a 75%, #800f2f 100%);
          z-index: 7;
        }
        .berry-top::before {
          content: "🌿";
          position: absolute;
          top: -6px;
          left: 1px;
          font-size: 8px;
        }

        .cake-front-label {
          position: absolute;
          top: 46px;
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
          color: #9b1b30;
          font-style: italic;
          font-weight: 700;
          font-size: 0.98rem;
          line-height: 1.12;
          pointer-events: none;
          z-index: 4;
          white-space: nowrap;
        }

        .tiny-heart {
          position: absolute;
          color: #d62839;
          font-size: 8px;
          line-height: 1;
          pointer-events: none;
          z-index: 4;
        }

        /* কাটার সময় ঠিক যেখানে কাটছে সেই হাইলাইট */
        .live-cut-zone {
          position: absolute;
          top: -10px;
          height: 156px;
          background: rgba(255, 255, 255, 0.35);
          border-left: 2px dashed #9b1b30;
          border-right: 2px dashed #9b1b30;
          pointer-events: none;
          z-index: 12;
        }

        /* আলাদা হয়ে যাওয়া কেকের স্লাইস (ঠিক কাটা অংশটাই সামনে/পাশে সরে আসবে) */
        .extracted-slice-piece {
          position: absolute;
          bottom: 6px;
          height: 144px;
          border-radius: 8px 8px 14px 14px;
          background: linear-gradient(
            90deg,
            #ffccd5 0%,
            #fff5f7 35%,
            #f5d5b8 75%,
            #d9b392 100%
          );
          border: 1.5px solid #e5989b;
          box-shadow: 0 10px 18px rgba(55, 20, 28, 0.28);
          z-index: 16;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 8px 4px;
          box-sizing: border-box;
          animation: popOutSlice 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes popOutSlice {
          0% {
            transform: translate(0, 0) scale(0.98);
          }
          100% {
            transform: translate(calc(var(--slice-dir) * 26px), 18px) scale(1);
          }
        }

        .slice-cream-strip {
          height: 11px;
          border-radius: 6px;
          background: #ff8fab;
        }
        .slice-sponge-strip {
          flex: 1;
          margin: 5px 0;
          border-radius: 4px;
          background: repeating-linear-gradient(
            180deg,
            #faebd7 0px,
            #faebd7 22px,
            #ffc2d4 22px,
            #ffc2d4 28px
          );
        }

        /* মোমবাতি ও আগুন */
        .candles-row-top {
          position: absolute;
          top: -38px;
          left: 0;
          width: 100%;
          height: 50px;
          z-index: 20;
        }

        .candle-node {
          position: absolute;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        .flame-hit-box {
          width: 32px;
          height: 36px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          position: relative;
        }

        .flame-glow {
          width: 12px;
          height: 21px;
          background: radial-gradient(
            ellipse at 50% 76%,
            #ffffff 0%,
            #fff3b0 36%,
            #ff9f1c 74%,
            rgba(255, 84, 0, 0) 100%
          );
          border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
          box-shadow: 0 0 10px #ffbe0b, 0 0 20px rgba(255, 159, 28, 0.85);
          animation: flickerFlame 0.16s infinite alternate ease-in-out;
        }

        @keyframes flickerFlame {
          0% { transform: scale(0.95, 1.04) rotate(-2deg); }
          100% { transform: scale(1.04, 0.96) rotate(2deg); }
        }

        .smoke-trail {
          position: absolute;
          bottom: 3px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }

        .smoke-puff-item {
          position: absolute;
          bottom: 0;
          left: -4px;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(145, 145, 155, 0.75) 0%, rgba(210, 210, 215, 0) 75%);
          animation: puffAscend 2.1s ease-out forwards;
        }
        .smoke-puff-item.d2 { animation-delay: 0.22s; width: 12px; height: 12px; }
        .smoke-puff-item.d3 { animation-delay: 0.44s; width: 14px; height: 14px; }

        @keyframes puffAscend {
          0% { transform: translate(0, 0) scale(0.6); opacity: 0.85; }
          50% { transform: translate(-6px, -26px) scale(1.35); opacity: 0.5; }
          100% { transform: translate(4px, -68px) scale(2.1); opacity: 0; }
        }

        .wick-tip {
          width: 2px;
          height: 5px;
          background: #2b2d42;
        }

        .candle-cylinder {
          width: 8.5px;
          height: 31px;
          border-radius: 3px;
          background: repeating-linear-gradient(
            -45deg,
            var(--c-tone),
            var(--c-tone) 3.5px,
            #ffffff 3.5px,
            #ffffff 7px
          );
          box-shadow: inset -1.5px 0 2px rgba(0, 0, 0, 0.15), 0 2px 3px rgba(0, 0, 0, 0.14);
        }

        /* টেবিল ও বামে ২টা + ডানে ২টা গিফট বক্স */
        .marble-table-surface {
          position: relative;
          width: 100%;
          height: 195px;
          border-radius: 26px 26px 0 0;
          background:
            radial-gradient(ellipse at 50% 15%, rgba(255, 255, 255, 0.8), transparent 65%),
            repeating-linear-gradient(
              118deg,
              rgba(175, 152, 138, 0.14) 0px,
              rgba(175, 152, 138, 0.14) 3px,
              transparent 3px,
              transparent 24px
            ),
            linear-gradient(180deg, #f6f0ea 0%, #e8ded4 55%, #d7c9bd 100%);
          box-shadow:
            inset 0 3px 8px rgba(255, 255, 255, 0.85),
            0 -6px 22px rgba(65, 38, 28, 0.14);
          border-top: 2px solid rgba(255, 255, 255, 0.85);
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 36px 14px 12px;
          box-sizing: border-box;
        }

        .side-gifts-group {
          display: flex;
          gap: 10px;
          align-items: center;
          z-index: 12;
        }

        .gift-box-trigger {
          background: none;
          border: none;
          padding: 2px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.2s ease;
        }
        .gift-box-trigger:hover,
        .gift-box-trigger:active {
          transform: translateY(-5px) scale(1.05);
        }

        .mini-gift-cube {
          position: relative;
          width: 54px;
          height: 46px;
          border-radius: 7px;
          background: var(--g-bg);
          box-shadow: 0 8px 14px rgba(45, 22, 16, 0.22), inset 0 2px 3px rgba(255, 255, 255, 0.5);
        }

        .mini-gift-lid {
          position: absolute;
          top: -7px;
          left: -2.5px;
          width: 59px;
          height: 12px;
          border-radius: 5px;
          background: var(--g-bg);
          filter: brightness(1.06);
        }

        .mini-rib-v {
          position: absolute;
          top: -7px;
          left: 50%;
          transform: translateX(-50%);
          width: 9px;
          height: 53px;
          background: var(--g-rib);
          z-index: 2;
        }

        .mini-rib-h {
          position: absolute;
          top: 18px;
          left: 0;
          width: 100%;
          height: 8px;
          background: var(--g-rib);
          z-index: 1;
        }

        .mini-bow {
          position: absolute;
          top: -16px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.9rem;
          z-index: 3;
        }

        .mini-gift-caption {
          margin-top: 5px;
          font-size: 0.68rem;
          font-weight: 700;
          color: #4a2c24;
          background: rgba(255, 252, 248, 0.92);
          padding: 2px 8px;
          border-radius: 999px;
          border: 1px solid rgba(155, 27, 48, 0.2);
          white-space: nowrap;
        }

        /* নিচের স্ট্যাটাস ও Continue বাটন */
        .footer-bar-area {
          position: relative;
          z-index: 18;
          text-align: center;
          margin-top: 8px;
        }

        .footer-status-text {
          margin: 0;
          font-size: 0.84rem;
          font-weight: 600;
          color: #4a2c24;
        }

        .next-step-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #c9184a, #9b1b30);
          color: #fff;
          border: none;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(155, 27, 48, 0.35);
        }

        /* গিফট ওভারলে মোডাল */
        .modal-backdrop-dim {
          position: fixed;
          inset: 0;
          background: rgba(30, 12, 18, 0.68);
          backdrop-filter: blur(5px);
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }

        .modal-card-panel {
          position: relative;
          width: 100%;
          max-width: 390px;
          background: linear-gradient(180deg, #fffdfb 0%, #fdf0f3 100%);
          border-radius: 22px;
          padding: 28px 20px 22px;
          text-align: center;
          box-shadow: 0 20px 44px rgba(20, 6, 10, 0.36);
          border: 2px solid #f4acb7;
        }

        .modal-x-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: #ffe5ec;
          color: #9b1b30;
          font-size: 1.1rem;
          font-weight: 800;
          cursor: pointer;
        }

        .modal-tag {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #9b1b30;
          background: #ffe5ec;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 8px;
        }

        .modal-icon {
          font-size: 2.8rem;
          margin-bottom: 8px;
        }

        .modal-title {
          margin: 0 0 8px;
          font-size: 1.32rem;
          color: #3d1620;
        }

        .modal-desc {
          margin: 0 0 12px;
          font-size: 0.95rem;
          line-height: 1.55;
          color: #56323b;
        }

        .modal-note {
          margin: 0;
          font-size: 0.8rem;
          color: #9b1b30;
          font-style: italic;
        }

        /* ঝরি ও স্নোফল */
        .celebration-confetti {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 70;
          border-radius: 2px;
          animation: fallConfettiAnim linear infinite;
        }

        @keyframes fallConfettiAnim {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--drift), 106vh, 0) rotate(620deg); opacity: 0.85; }
        }

        .celebration-snow {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 65;
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 40%, rgba(255, 255, 255, 0.15) 100%);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
          animation: fallSnowAnim linear infinite;
        }

        @keyframes fallSnowAnim {
          0% { transform: translate3d(0, -10px, 0); }
          50% { transform: translate3d(14px, 52vh, 0); }
          100% { transform: translate3d(-10px, 106vh, 0); }
        }
      `}</style>

      {/* ঝরি ও স্নোফল */}
      {confetti.map((c) => (
        <span
          key={`cf-${c.id}`}
          className="celebration-confetti"
          style={{
            left: `${c.left}%`,
            width: `${c.size}px`,
            height: `${c.size * 0.6}px`,
            backgroundColor: c.color,
            "--drift": `${c.drift}px`,
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.duration}s`,
          }}
        />
      ))}

      {snowflakes.map((s) => (
        <span
          key={`sn-${s.id}`}
          className="celebration-snow"
          style={{
            left: `${s.left}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}

      {/* ওপরের বেলুন ডেকোরেশন */}
      <div className="decor-balloons-row">
        <div className="balloon-pair">
          <div className="decor-balloon" style={{ "--b-c": "#ff8fab" }} />
          <div className="decor-balloon" style={{ "--b-c": "#ffd166" }} />
        </div>
        <div className="balloon-pair">
          <div className="decor-balloon" style={{ "--b-c": "#c9184a" }} />
          <div className="decor-balloon" style={{ "--b-c": "#f4acb7" }} />
        </div>
      </div>

      {/* উপরের ইন্সট্রাকশন */}
      <div className="top-instruction-header">
        {stage === "wish" ? (
          <div key="wish-head">
            <h2 className="instruction-title">Make a Wish! ✨</h2>
            <p className="instruction-sub">
              Tap the flame on each candle to blow it out.
            </p>
          </div>
        ) : (
          <div key="cut-head">
            <h2 className="instruction-title">
              {isSliced
                ? "Happy Birthday Celebration! 🎉❄️"
                : "Swipe to Cut the Cake! 🔪"}
            </h2>
            <p className="instruction-sub">
              {isSliced
                ? "Tap any gift box on the table to open your surprise!"
                : "Drag your finger/cursor inside box to slice..."}
            </p>
          </div>
        )}

        {stage === "cut" && !isSliced && (
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${sliceProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* মাঝখানে কেক + টেবিলের বামে ২টা ও ডানে ২টা গিফট বক্স */}
      <div className="center-table-stage">
        <div ref={cakeBoxRef} className="centered-cake-holder">
          <div className="cake-base-plate" />

          <div className="cake-main-frame">
            {/* ৫টি মোমবাতি */}
            <div className="candles-row-top">
              {candles.map((candle) => (
                <div
                  key={candle.id}
                  className="candle-node"
                  style={{
                    left: candle.left,
                    top: candle.top,
                    "--c-tone": candle.color,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBlowCandle(candle.id);
                  }}
                >
                  <div className="flame-hit-box">
                    {candle.lit && <div className="flame-glow" />}
                    {candle.smoking && (
                      <div className="smoke-trail">
                        <span className="smoke-puff-item" />
                        <span className="smoke-puff-item d2" />
                        <span className="smoke-puff-item d3" />
                      </div>
                    )}
                  </div>
                  <div className="wick-tip" />
                  <div className="candle-cylinder" />
                </div>
              ))}
            </div>

            {/* কাটার সময় হাইলাইট করা অংশ */}
            {stage === "cut" && sliceProgress > 0 && !isSliced && (
              <div
                className="live-cut-zone"
                style={{
                  left: `${minCutPct}%`,
                  width: `${sliceWidthPct}%`,
                }}
              />
            )}

            {/* মূল কেক: কাটা অংশটুকু বাদ দিয়ে বাকি কেক অক্ষত থাকবে */}
            <div
              className="cake-part-wrapper"
              style={
                isSliced
                  ? {
                      clipPath: `polygon(0% 0%, ${minCutPct}% 0%, ${minCutPct}% 100%, 0% 100%, 0% 0%, ${effectiveRightPct}% 0%, 100% 0%, 100% 100%, ${effectiveRightPct}% 100%)`,
                    }
                  : undefined
              }
            >
              <div className="cake-crown-icing">
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
              </div>

              <div className="cake-body-shell">
                <div className="cake-front-label">
                  Happy
                  <br />
                  Birthday
                  <br />♡
                </div>
                <span className="tiny-heart" style={{ top: 40, left: 22 }}>♥</span>
                <span className="tiny-heart" style={{ top: 68, left: 36 }}>♥</span>
                <span className="tiny-heart" style={{ top: 92, left: 20 }}>♥</span>
                <span className="tiny-heart" style={{ top: 44, left: 152 }}>♥</span>
                <span className="tiny-heart" style={{ top: 72, left: 166 }}>♥</span>
                <span className="tiny-heart" style={{ top: 94, left: 148 }}>♥</span>
              </div>

              <div className="cake-skirt-icing">
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
                <span className="swirl-puff" />
              </div>

              <span className="berry-top" style={{ top: -8, left: 42 }} />
              <span className="berry-top" style={{ top: -13, left: 96 }} />
              <span className="berry-top" style={{ top: -9, left: 148 }} />
            </div>

            {/* ঠিক যেখানে কেটেছো সেই অংশটুকুই আলাদা হয়ে স্লাইস হিসেবে বের হবে */}
            {isSliced && (
              <div
                className="extracted-slice-piece"
                style={{
                  left: `${minCutPct}%`,
                  width: `${sliceWidthPct}%`,
                  "--slice-dir": sliceDirectionSign,
                }}
              >
                <div className="slice-cream-strip" />
                <div className="slice-sponge-strip" />
                <div className="slice-cream-strip" />
              </div>
            )}
          </div>
        </div>

        {/* মার্বেল টেবিল: বামে ২টা গিফট, ডানে ২টা গিফট */}
        <div className="marble-table-surface">
          <div className="side-gifts-group">
            {SURPRISE_GIFTS.slice(0, 2).map((gift, i) => {
              const opened = openedGifts.includes(gift.id);
              return (
                <button
                  key={gift.id}
                  type="button"
                  className="gift-box-trigger"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenGift(gift);
                  }}
                >
                  <div
                    className="mini-gift-cube"
                    style={{ "--g-bg": gift.boxBg, "--g-rib": gift.ribbon }}
                  >
                    <span className="mini-bow">🎀</span>
                    <div className="mini-gift-lid" />
                    <div className="mini-rib-v" />
                    <div className="mini-rib-h" />
                  </div>
                  <span className="mini-gift-caption">
                    {opened ? "Opened ✓" : `Gift ${i + 1}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="side-gifts-group">
            {SURPRISE_GIFTS.slice(2, 4).map((gift, i) => {
              const opened = openedGifts.includes(gift.id);
              return (
                <button
                  key={gift.id}
                  type="button"
                  className="gift-box-trigger"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenGift(gift);
                  }}
                >
                  <div
                    className="mini-gift-cube"
                    style={{ "--g-bg": gift.boxBg, "--g-rib": gift.ribbon }}
                  >
                    <span className="mini-bow">🎀</span>
                    <div className="mini-gift-lid" />
                    <div className="mini-rib-v" />
                    <div className="mini-rib-h" />
                  </div>
                  <span className="mini-gift-caption">
                    {opened ? "Opened ✓" : `Gift ${i + 3}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* সোজা কাটার রেখা */}
      {knifeLine && (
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
          <line
            x1={knifeLine.x1}
            y1={knifeLine.y1}
            x2={knifeLine.x2}
            y2={knifeLine.y2}
            stroke="#9b1b30"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 5px #fff)" }}
          />
        </svg>
      )}

      {/* নিচের স্ট্যাটাস ও Continue বাটন */}
      <div className="footer-bar-area">
        <p className="footer-status-text">
          {stage === "wish"
            ? `Candles lit: ${candles.filter((c) => c.lit).length} / ${candles.length} • Gifts opened: ${openedGifts.length}/4`
            : isSliced
            ? `Gifts opened: ${openedGifts.length}/4 • Celebration started!`
            : `Slicing: ${Math.round(sliceProgress)}% • Gifts opened: ${openedGifts.length}/4`}
        </p>

        {isSliced && (onComplete || onNext) && (
          <button
            type="button"
            className="next-step-btn"
            onClick={(e) => {
              e.stopPropagation();
              onComplete ? onComplete() : onNext();
            }}
          >
            Continue Surprise 💖
          </button>
        )}
      </div>

      {/* সারপ্রাইজ ওভারলে মোডাল */}
      {activeGift && (
        <div
          className="modal-backdrop-dim"
          onClick={() => setActiveGift(null)}
        >
          <div
            className="modal-card-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-x-btn"
              onClick={() => setActiveGift(null)}
              aria-label="Close"
            >
              ✕
            </button>
            <span className="modal-tag">{activeGift.badge}</span>
            <div className="modal-icon">{activeGift.emoji}</div>
            <h3 className="modal-title">{activeGift.title}</h3>
            <p className="modal-desc">{activeGift.message}</p>
            <p className="modal-note">{activeGift.extra}</p>
          </div>
        </div>
      )}
    </div>
  );
}
