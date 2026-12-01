"use client";
import React, { useState, useRef } from "react";

const CANDLE_POSITIONS = [
  { id: 1, left: "22%", top: "10px", color: "#ff7eb3" },
  { id: 2, left: "36%", top: "3px", color: "#7afcff" },
  { id: 3, left: "50%", top: "12px", color: "#ffe66d" },
  { id: 4, left: "64%", top: "3px", color: "#ff9ebb" },
  { id: 5, left: "78%", top: "10px", color: "#b8f2e6" },
];

// ৪টি সারপ্রাইজ গিফট (পরে নিজের মতো টেক্সট/ছবি বদলে নিতে পারবে)
const SURPRISE_GIFTS = [
  {
    id: 1,
    boxColor: "#ff758f",
    ribbonColor: "#fff0f3",
    emoji: "💌",
    badge: "SURPRISE #1",
    title: "A Little Birthday Letter",
    message:
      "Happy Birthday! May your days always be filled with warm smiles, soft laughter, and every sweet thing your heart quietly wishes for.",
    extra: "— Made with extra care just for you 💗",
  },
  {
    id: 2,
    boxColor: "#c77dff",
    ribbonColor: "#f8edeb",
    emoji: "✨",
    badge: "SURPRISE #2",
    title: "Three Wishes For Your Year",
    message:
      "1. Endless peace of mind • 2. Bright little moments every single day • 3. Every dream taking a gentle step closer to you.",
    extra: "Keep shining the way you do ✨",
  },
  {
    id: 3,
    boxColor: "#ff9e00",
    ribbonColor: "#fffdf7",
    emoji: "🌸",
    badge: "SURPRISE #3",
    title: "Why Your Day Feels Special",
    message:
      "The world feels a little softer and brighter on days like this. Here’s to a year full of good vibes, cozy evenings, and happy memories.",
    extra: "Enjoy every moment of today 🌸",
  },
  {
    id: 4,
    boxColor: "#4ea8de",
    ribbonColor: "#ffffff",
    emoji: "📸",
    badge: "SURPRISE #4",
    title: "Your Memory & Treat Pass",
    message:
      "Redeemable anytime for your favorite dessert, a fun photo moment, or another sweet surprise whenever you want it!",
    extra: "Tip: Edit SURPRISE_GIFTS in Celebration.jsx to add your own photo or note.",
  },
];

export default function Celebration({ onComplete, onNext }) {
  const [stage, setStage] = useState("wish"); // 'wish' | 'cut' | 'celebrate'
  const [candles, setCandles] = useState(
    CANDLE_POSITIONS.map((c) => ({ ...c, lit: true, smoking: false }))
  );

  // কেক কাটার স্টেট
  const [sliceProgress, setSliceProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPoints, setDragPoints] = useState([]);
  const [isSliced, setIsSliced] = useState(false);

  // গিফট বক্স ও মোডাল স্টেট
  const [openedGifts, setOpenedGifts] = useState([]);
  const [activeGift, setActiveGift] = useState(null);

  // সেলিব্রেশন পার্টিকেল (ঝরি + স্নোফল)
  const [confetti, setConfetti] = useState([]);
  const [snowflakes, setSnowflakes] = useState([]);

  const cutAreaRef = useRef(null);
  const lastPosRef = useRef(null);

  const startCelebrationParticles = () => {
    const colors = ["#ff4d8d", "#ffbe0b", "#3a86ff", "#9b5de5", "#00bbf9", "#ff758f"];
    const pieces = Array.from({ length: 48 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 1.2,
      duration: 2.2 + Math.random() * 1.8,
      color: colors[i % colors.length],
      size: 7 + Math.random() * 7,
      drift: (Math.random() - 0.5) * 80,
    }));
    setConfetti(pieces);

    const flakes = Array.from({ length: 34 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2.5,
      duration: 3.4 + Math.random() * 2.6,
      size: 5 + Math.random() * 7,
      opacity: 0.55 + Math.random() * 0.4,
    }));
    setSnowflakes(flakes);
  };

  const handleBlowCandle = (id) => {
    if (stage !== "wish") return;

    setCandles((prev) => {
      const updated = prev.map((c) =>
        c.id === id && c.lit ? { ...c, lit: false, smoking: true } : c
      );
      const allOut = updated.every((c) => !c.lit);
      if (allOut) {
        setTimeout(() => {
          setStage("cut");
        }, 550);
      }
      return updated;
    });

    setTimeout(() => {
      setCandles((prev) =>
        prev.map((c) => (c.id === id ? { ...c, smoking: false } : c))
      );
    }, 2400);
  };

  const getRelativeCoords = (e) => {
    if (!cutAreaRef.current) return null;
    const rect = cutAreaRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    if (stage !== "cut" || isSliced) return;
    const pos = getRelativeCoords(e);
    if (!pos) return;
    setIsDragging(true);
    lastPosRef.current = pos;
    setDragPoints([pos]);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || stage !== "cut" || isSliced) return;
    const pos = getRelativeCoords(e);
    if (!pos || !lastPosRef.current) return;

    const dx = pos.x - lastPosRef.current.x;
    const dy = pos.y - lastPosRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 2.5) {
      lastPosRef.current = pos;
      setDragPoints((prev) => [...prev.slice(-20), pos]);

      setSliceProgress((prev) => {
        const next = Math.min(100, prev + dist * 0.65);
        if (next >= 100 && !isSliced) {
          setIsSliced(true);
          setIsDragging(false);
          setStage("celebrate");
          startCelebrationParticles();
        }
        return next;
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setDragPoints([]);
    lastPosRef.current = null;
  };

  const handleOpenGift = (gift) => {
    setActiveGift(gift);
    if (!openedGifts.includes(gift.id)) {
      setOpenedGifts((prev) => [...prev, gift.id]);
    }
  };

  return (
    <div className="bday-scene">
      <style>{`
        .bday-scene {
          position: relative;
          width: 100%;
          min-height: 540px;
          padding: 14px 12px 24px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          background:
            radial-gradient(circle at 20% 15%, rgba(255, 214, 231, 0.75) 0%, transparent 45%),
            radial-gradient(circle at 82% 20%, rgba(224, 195, 252, 0.65) 0%, transparent 45%),
            linear-gradient(180deg, #fff8fb 0%, #fff1f6 55%, #fce4ec 100%);
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: 'Comic Sans MS', 'Chalkboard SE', 'Poppins', sans-serif;
        }

        /* বার্থডে ডেকোরেশন: ব্যানার ও বেলুন */
        .party-decor-top {
          position: relative;
          width: 100%;
          max-width: 440px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          pointer-events: none;
          z-index: 4;
          margin-bottom: -4px;
        }

        .bunting-row {
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%);
          width: 92%;
          display: flex;
          justify-content: space-between;
        }

        .pennant {
          width: 0;
          height: 0;
          border-left: 11px solid transparent;
          border-right: 11px solid transparent;
          border-top: 18px solid var(--p-color);
          filter: drop-shadow(0 2px 2px rgba(0,0,0,0.08));
        }

        .balloon-cluster {
          display: flex;
          gap: 6px;
          margin-top: 10px;
        }

        .balloon {
          width: 24px;
          height: 30px;
          border-radius: 50% 50% 45% 45%;
          background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.7), var(--b-color));
          box-shadow: 0 4px 10px rgba(0,0,0,0.08);
          animation: floatBalloon 3.2s ease-in-out infinite;
          position: relative;
        }
        .balloon::after {
          content: "";
          position: absolute;
          bottom: -10px;
          left: 50%;
          width: 1px;
          height: 11px;
          background: rgba(130, 90, 105, 0.45);
        }
        .balloon:nth-child(2) {
          animation-delay: 0.9s;
          margin-top: 6px;
        }

        @keyframes floatBalloon {
          0%, 100% { transform: translateY(0px) rotate(-2deg); }
          50% { transform: translateY(-6px) rotate(2deg); }
        }

        /* উপরের টেক্সট হেডার */
        .header-box {
          position: relative;
          z-index: 12;
          text-align: center;
          margin-top: 14px;
          max-width: 420px;
        }

        .main-heading {
          margin: 0 0 6px;
          font-size: 1.65rem;
          font-weight: 800;
          color: #e63973;
          text-shadow: 0 2px 0 #ffd6e5;
          animation: popScale 0.4s ease;
        }

        .sub-instruction {
          margin: 0 auto;
          display: inline-block;
          font-size: 0.88rem;
          color: #593b47;
          background: rgba(255, 255, 255, 0.82);
          border: 1.5px dashed #ff8fab;
          padding: 5px 14px;
          border-radius: 999px;
          box-shadow: 0 2px 8px rgba(230, 57, 115, 0.08);
        }

        /* স্লাইস প্রগ্রেস বার */
        .cut-progress-wrap {
          width: 220px;
          height: 8px;
          background: #ffe3ec;
          border-radius: 99px;
          margin: 8px auto 0;
          overflow: hidden;
          border: 1px solid #ff9ebb;
        }
        .cut-progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #ff758f, #ff1e56);
          transition: width 0.08s linear;
        }

        /* মূল ইন্টারঅ্যাক্টিভ সেন্টার এরিয়া (বড় কেক + টেবিল + ৪ গিফট) */
        .stage-center {
          position: relative;
          width: 100%;
          max-width: 440px;
          margin: 12px auto 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 10;
        }

        .cake-touch-zone {
          position: relative;
          width: 310px;
          height: 225px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          touch-action: none;
          cursor: ${stage === "cut" && !isSliced ? "crosshair" : "default"};
          z-index: 8;
        }

        /* বড় রিয়েলিস্টিক কেক */
        .big-cake-wrap {
          position: relative;
          width: 256px;
          height: 155px;
          margin-bottom: 6px;
        }

        .cake-stand-plate {
          position: absolute;
          bottom: -6px;
          left: 50%;
          transform: translateX(-50%);
          width: 282px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(180deg, #ffffff 0%, #f1f3f5 68%, #dee2e6 100%);
          box-shadow: 0 8px 16px rgba(55, 22, 35, 0.22), inset 0 2px 4px #fff;
          z-index: 1;
        }

        .big-cake-body {
          position: relative;
          width: 236px;
          height: 136px;
          margin: 0 auto;
          z-index: 3;
        }

        .big-cake-sponge {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 18px 18px 28px 28px;
          background: linear-gradient(
            90deg,
            #4b2310 0%,
            #73371b 22%,
            #8d4725 50%,
            #683117 80%,
            #411d0c 100%
          );
          box-shadow: 0 8px 16px rgba(45, 18, 6, 0.28);
          overflow: hidden;
        }

        .sponge-cream-band-1 {
          position: absolute;
          top: 48px;
          left: 0;
          width: 100%;
          height: 13px;
          background: linear-gradient(90deg, #f8bbd0, #fff5f8 50%, #f48fb1);
          box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.1);
        }

        .sponge-cream-band-2 {
          position: absolute;
          top: 90px;
          left: 0;
          width: 100%;
          height: 12px;
          background: linear-gradient(90deg, #ffc2d4, #fff9fb 50%, #ff8fab);
        }

        .big-cake-top {
          position: absolute;
          top: -16px;
          left: -2px;
          width: 240px;
          height: 40px;
          border-radius: 50%;
          background: radial-gradient(ellipse at 40% 35%, #fff7fa 0%, #ffc2d4 62%, #ff7597 100%);
          box-shadow: inset 0 -3px 6px rgba(214, 51, 108, 0.25), 0 4px 8px rgba(0, 0, 0, 0.14);
          z-index: 5;
        }

        .icing-drips {
          position: absolute;
          top: 10px;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: space-around;
          z-index: 4;
        }

        .icing-drip {
          width: 20px;
          border-radius: 0 0 12px 12px;
          background: linear-gradient(180deg, #ff8fab 0%, #fb6f92 100%);
          box-shadow: inset -2px -2px 4px rgba(150, 15, 55, 0.2);
        }

        .cake-sprinkle {
          position: absolute;
          width: 8px;
          height: 3.5px;
          border-radius: 2px;
          z-index: 6;
        }

        .cut-line-indicator {
          position: absolute;
          top: -14px;
          left: 56%;
          width: 3px;
          background: linear-gradient(180deg, #ffffff, #4a1525);
          transform: rotate(9deg);
          transform-origin: top center;
          z-index: 9;
          box-shadow: 0 0 8px #ffffff;
        }

        /* কেটে আলাদা হওয়া কেকের স্লাইস */
        .separated-slice {
          position: absolute;
          bottom: 4px;
          right: 12px;
          width: 78px;
          height: 128px;
          z-index: 10;
          animation: sliceMoveOut 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          filter: drop-shadow(-6px 10px 12px rgba(55, 18, 30, 0.35));
        }

        @keyframes sliceMoveOut {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.35;
          }
          100% {
            transform: translate(30px, 14px) rotate(7deg);
            opacity: 1;
          }
        }

        /* মোমবাতি ও আগুন */
        .candles-holder {
          position: absolute;
          top: -48px;
          left: 0;
          width: 100%;
          height: 64px;
          z-index: 16;
        }

        .single-candle {
          position: absolute;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        .flame-touch-box {
          width: 36px;
          height: 42px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          position: relative;
        }

        .candle-flame {
          width: 15px;
          height: 26px;
          background: radial-gradient(
            ellipse at 50% 75%,
            #ffffff 0%,
            #fff3b0 35%,
            #ff9f1c 74%,
            rgba(255, 84, 0, 0) 100%
          );
          border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
          box-shadow:
            0 0 12px #ffbe0b,
            0 0 24px rgba(255, 159, 28, 0.85),
            0 -6px 16px rgba(255, 84, 0, 0.45);
          transform-origin: bottom center;
          animation: flickerAnim 0.15s infinite alternate ease-in-out;
        }

        .candle-flame::after {
          content: "";
          position: absolute;
          bottom: 2px;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 10px;
          background: #4ea8de;
          border-radius: 50%;
          opacity: 0.75;
        }

        @keyframes flickerAnim {
          0% { transform: scale(0.95, 1.04) rotate(-2.5deg); }
          50% { transform: scale(1.04, 0.96) rotate(2.5deg); }
          100% { transform: scale(0.98, 1.05) rotate(-1deg); }
        }

        .smoke-box {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }

        .smoke-cloud {
          position: absolute;
          bottom: 0;
          left: -5px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(155, 155, 165, 0.78) 0%, rgba(210, 210, 220, 0) 75%);
          animation: riseSmoke 2.1s ease-out forwards;
        }
        .smoke-cloud.s2 {
          animation-delay: 0.22s;
          width: 13px;
          height: 13px;
        }
        .smoke-cloud.s3 {
          animation-delay: 0.45s;
          width: 15px;
          height: 15px;
        }

        @keyframes riseSmoke {
          0% { transform: translate(0, 0) scale(0.6); opacity: 0.85; }
          45% { transform: translate(-7px, -26px) scale(1.35); opacity: 0.55; }
          80% { transform: translate(8px, -50px) scale(1.85); opacity: 0.25; }
          100% { transform: translate(-3px, -74px) scale(2.3); opacity: 0; }
        }

        .wick-line {
          width: 2px;
          height: 6px;
          background: #2b2d42;
          border-radius: 2px;
        }

        .wax-tube {
          width: 11px;
          height: 40px;
          border-radius: 4px;
          background: repeating-linear-gradient(
            -45deg,
            var(--c-color),
            var(--c-color) 4px,
            #ffffff 4px,
            #ffffff 8px
          );
          box-shadow: inset -2px 0 3px rgba(0, 0, 0, 0.16), 0 2px 4px rgba(0, 0, 0, 0.14);
        }

        /* টেবিল ও ৪টি গিফট বক্স */
        .party-table-area {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin-top: -12px;
          z-index: 6;
        }

        .gifts-row-on-table {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: flex-end;
          gap: 14px;
          padding: 0 10px 8px;
          z-index: 12;
        }

        .gift-item-btn {
          position: relative;
          background: none;
          border: none;
          padding: 4px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.22s ease;
        }
        .gift-item-btn:hover,
        .gift-item-btn:active {
          transform: translateY(-6px) scale(1.06);
        }

        .gift-box-cube {
          position: relative;
          width: 52px;
          height: 44px;
          border-radius: 8px;
          background: var(--g-color);
          box-shadow: 0 6px 12px rgba(60, 20, 35, 0.22), inset 0 2px 3px rgba(255,255,255,0.45);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .gift-box-lid {
          position: absolute;
          top: -7px;
          left: -3px;
          width: 58px;
          height: 12px;
          border-radius: 6px;
          background: var(--g-color);
          filter: brightness(1.08);
          box-shadow: 0 2px 4px rgba(0,0,0,0.14);
        }

        .gift-ribbon-v {
          position: absolute;
          top: -7px;
          left: 50%;
          transform: translateX(-50%);
          width: 10px;
          height: 51px;
          background: var(--r-color);
          z-index: 2;
        }

        .gift-ribbon-h {
          position: absolute;
          top: 17px;
          left: 0;
          width: 100%;
          height: 8px;
          background: var(--r-color);
          z-index: 1;
        }

        .gift-bow-tag {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.85rem;
          z-index: 3;
        }

        .gift-label-pill {
          margin-top: 5px;
          font-size: 0.68rem;
          font-weight: 700;
          color: #5c3746;
          background: rgba(255, 255, 255, 0.88);
          padding: 2px 7px;
          border-radius: 99px;
          border: 1px solid rgba(255, 143, 171, 0.5);
        }

        .wooden-table-top {
          width: 100%;
          height: 24px;
          border-radius: 14px;
          background: linear-gradient(180deg, #d89b6a 0%, #bc7c4c 65%, #9d6034 100%);
          box-shadow: 0 8px 16px rgba(58, 28, 12, 0.25), inset 0 2px 3px rgba(255, 232, 204, 0.55);
          border: 1px solid #8c5228;
        }

        .wooden-table-apron {
          width: 92%;
          height: 16px;
          margin: -2px auto 0;
          background: linear-gradient(180deg, #9e6135 0%, #7a4620 100%);
          border-radius: 0 0 12px 12px;
          box-shadow: 0 6px 12px rgba(45, 20, 8, 0.2);
        }

        /* ফুল-স্ক্রিন সারপ্রাইজ গিফট মোডাল */
        .gift-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(34, 14, 24, 0.62);
          backdrop-filter: blur(5px);
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          animation: fadeBackdrop 0.25s ease;
        }

        .gift-modal-card {
          position: relative;
          width: 100%;
          max-width: 380px;
          background: linear-gradient(180deg, #fffdfd 0%, #fff0f5 100%);
          border-radius: 24px;
          padding: 28px 22px 24px;
          text-align: center;
          box-shadow: 0 20px 45px rgba(25, 8, 16, 0.35);
          border: 2px solid #ff9ebb;
          animation: modalPop 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28);
        }

        .modal-close-x {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: #ffe3ec;
          color: #c9184a;
          font-size: 1.15rem;
          font-weight: 800;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .modal-close-x:hover {
          background: #ff758f;
          color: #ffffff;
          transform: scale(1.08);
        }

        .gift-badge {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #d6336c;
          background: #ffe3ec;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 10px;
        }

        .gift-big-emoji {
          font-size: 3rem;
          line-height: 1.1;
          margin-bottom: 10px;
        }

        .gift-modal-title {
          margin: 0 0 10px;
          font-size: 1.35rem;
          color: #3d1e2b;
          font-weight: 800;
        }

        .gift-modal-msg {
          margin: 0 0 14px;
          font-size: 0.96rem;
          line-height: 1.55;
          color: #593b47;
        }

        .gift-modal-extra {
          margin: 0;
          font-size: 0.82rem;
          color: #a64d79;
          font-style: italic;
        }

        /* ঝরি ও স্নোফল অ্যানিমেশন */
        .confetti-bit {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 60;
          border-radius: 2px;
          animation: fallConfetti linear infinite;
        }

        @keyframes fallConfetti {
          0% {
            transform: translate3d(0, -10px, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(var(--drift), 105vh, 0) rotate(620deg);
            opacity: 0.85;
          }
        }

        .snow-flake {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 55;
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 35%, rgba(255, 255, 255, 0.2) 100%);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
          animation: fallSnow linear infinite;
        }

        @keyframes fallSnow {
          0% {
            transform: translate3d(0, -10px, 0);
          }
          50% {
            transform: translate3d(14px, 50vh, 0);
          }
          100% {
            transform: translate3d(-10px, 105vh, 0);
          }
        }

        @keyframes popScale {
          0% { transform: scale(0.88); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }

        @keyframes fadeBackdrop {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes modalPop {
          0% { transform: scale(0.75) translateY(16px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }

        .footer-status-row {
          position: relative;
          z-index: 12;
          margin-top: 10px;
          text-align: center;
        }

        .status-chip {
          font-size: 0.82rem;
          color: #6d4656;
          margin: 0;
        }

        .continue-action-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #ff4d8d, #d6336c);
          color: #fff;
          border: none;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(214, 51, 108, 0.35);
        }
      `}</style>

      {/* সেলিব্রেশন ঝরি ও স্নোফল */}
      {confetti.map((c) => (
        <span
          key={`cf-${c.id}`}
          className="confetti-bit"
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
          className="snow-flake"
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

      {/* বার্থডে ডেকোরেশন: ঝুলন্ত পতাকা ও বেলুন */}
      <div className="party-decor-top">
        <div className="balloon-cluster">
          <div className="balloon" style={{ "--b-color": "#ff758f" }} />
          <div className="balloon" style={{ "--b-color": "#c77dff" }} />
        </div>
        <div className="bunting-row">
          <span className="pennant" style={{ "--p-color": "#ff758f" }} />
          <span className="pennant" style={{ "--p-color": "#ffd166" }} />
          <span className="pennant" style={{ "--p-color": "#06d6a0" }} />
          <span className="pennant" style={{ "--p-color": "#8ecae6" }} />
          <span className="pennant" style={{ "--p-color": "#ff9ebb" }} />
          <span className="pennant" style={{ "--p-color": "#c77dff" }} />
        </div>
        <div className="balloon-cluster">
          <div className="balloon" style={{ "--b-color": "#ffd166" }} />
          <div className="balloon" style={{ "--b-color": "#72efdd" }} />
        </div>
      </div>

      {/* উপরের টেক্সট */}
      <div className="header-box">
        {stage === "wish" ? (
          <div key="w-head">
            <h2 className="main-heading">Make a Wish! ✨</h2>
            <p className="sub-instruction">
              Tap the flame on each candle to blow it out.
            </p>
          </div>
        ) : (
          <div key="c-head">
            <h2 className="main-heading">
              {isSliced
                ? "Happy Birthday Celebration! 🎉❄️"
                : "Swipe to Cut the Cake! 🔪"}
            </h2>
            <p className="sub-instruction">
              {isSliced
                ? "Tap any gift on the table to open your surprises!"
                : "Drag your finger/cursor inside box to slice..."}
            </p>
          </div>
        )}

        {stage === "cut" && !isSliced && (
          <div className="cut-progress-wrap">
            <div
              className="cut-progress-bar"
              style={{ width: `${sliceProgress}%` }}
            />
          </div>
        )}
      </div>

      {/* বড় কেক + টেবিল + ৪ গিফট বক্স */}
      <div className="stage-center">
        <div
          ref={cutAreaRef}
          className="cake-touch-zone"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        >
          <div className="big-cake-wrap">
            <div className="cake-stand-plate" />

            <div className="big-cake-body">
              {/* মোমবাতিগুলো */}
              <div className="candles-holder">
                {candles.map((candle) => (
                  <div
                    key={candle.id}
                    className="single-candle"
                    style={{
                      left: candle.left,
                      top: candle.top,
                      "--c-color": candle.color,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBlowCandle(candle.id);
                    }}
                  >
                    <div className="flame-touch-box">
                      {candle.lit && <div className="candle-flame" />}
                      {candle.smoking && (
                        <div className="smoke-box">
                          <span className="smoke-cloud" />
                          <span className="smoke-cloud s2" />
                          <span className="smoke-cloud s3" />
                        </div>
                      )}
                    </div>
                    <div className="wick-line" />
                    <div className="wax-tube" />
                  </div>
                ))}
              </div>

              {/* ফ্রস্টিং টপ ও স্প্রিংকলস */}
              <div className="big-cake-top">
                <span className="cake-sprinkle" style={{ top: 11, left: 42, background: "#ffbe0b", transform: "rotate(24deg)" }} />
                <span className="cake-sprinkle" style={{ top: 20, left: 82, background: "#3a86ff", transform: "rotate(-16deg)" }} />
                <span className="cake-sprinkle" style={{ top: 9, left: 124, background: "#ff006e", transform: "rotate(35deg)" }} />
                <span className="cake-sprinkle" style={{ top: 22, left: 164, background: "#06d6a0", transform: "rotate(-28deg)" }} />
                <span className="cake-sprinkle" style={{ top: 12, left: 196, background: "#8338ec", transform: "rotate(18deg)" }} />
              </div>

              {/* গলে পড়া ক্রিম ড্রিপস */}
              <div className="icing-drips">
                <div className="icing-drip" style={{ height: 24 }} />
                <div className="icing-drip" style={{ height: 38 }} />
                <div className="icing-drip" style={{ height: 22 }} />
                <div className="icing-drip" style={{ height: 42 }} />
                <div className="icing-drip" style={{ height: 26 }} />
                <div className="icing-drip" style={{ height: 36 }} />
                <div className="icing-drip" style={{ height: 21 }} />
              </div>

              {/* কেকের স্পঞ্জ ও ক্রিম লেয়ার */}
              <div
                className="big-cake-sponge"
                style={
                  isSliced
                    ? {
                        clipPath: "polygon(0 0, 58% 0, 64% 100%, 0% 100%)",
                      }
                    : undefined
                }
              >
                <div className="sponge-cream-band-1" />
                <div className="sponge-cream-band-2" />
              </div>

              {/* কাটার দাগ */}
              {stage === "cut" && sliceProgress > 0 && !isSliced && (
                <div
                  className="cut-line-indicator"
                  style={{ height: `${Math.min(148, (sliceProgress / 100) * 148)}px` }}
                />
              )}
            </div>

            {/* আলাদা হয়ে যাওয়া স্লাইস */}
            {isSliced && (
              <div className="separated-slice">
                <svg viewBox="0 0 88 134" width="100%" height="100%">
                  <polygon points="8,18 76,6 84,26 15,38" fill="#ffb3c6" />
                  <polygon points="15,38 84,26 84,116 15,128" fill="#73371b" />
                  <polygon points="15,62 84,50 84,61 15,73" fill="#fff5f8" />
                  <polygon points="15,92 84,80 84,91 15,103" fill="#ffc2d4" />
                  <polygon points="4,22 15,38 15,128 4,112" fill="#4b2310" />
                </svg>
              </div>
            )}
          </div>

          {/* সোয়াইপ করার সময় ছুরির আলোর রেখা */}
          {dragPoints.length > 1 && (
            <svg
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                zIndex: 25,
              }}
            >
              <polyline
                fill="none"
                stroke="#ff1e56"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={dragPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                style={{ filter: "drop-shadow(0 0 6px #ff8fab)" }}
              />
            </svg>
          )}
        </div>

        {/* টেবিল এবং ৪টি গিফট বক্স */}
        <div className="party-table-area">
          <div className="gifts-row-on-table">
            {SURPRISE_GIFTS.map((gift, idx) => {
              const isOpened = openedGifts.includes(gift.id);
              return (
                <button
                  key={gift.id}
                  type="button"
                  className="gift-item-btn"
                  onClick={() => handleOpenGift(gift)}
                  aria-label={`Open gift ${idx + 1}`}
                >
                  <div
                    className="gift-box-cube"
                    style={{
                      "--g-color": gift.boxColor,
                      "--r-color": gift.ribbonColor,
                    }}
                  >
                    <span className="gift-bow-tag">🎀</span>
                    <div className="gift-box-lid" />
                    <div className="gift-ribbon-v" />
                    <div className="gift-ribbon-h" />
                  </div>
                  <span className="gift-label-pill">
                    {isOpened ? "Opened ✓" : `Gift ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="wooden-table-top" />
          <div className="wooden-table-apron" />
        </div>
      </div>

      {/* নিচের স্ট্যাটাস ও পরের বাটন */}
      <div className="footer-status-row">
        <p className="status-chip">
          {stage === "wish"
            ? `Candles lit: ${candles.filter((c) => c.lit).length} / ${candles.length} • Gifts opened: ${openedGifts.length}/4`
            : isSliced
            ? `Gifts opened: ${openedGifts.length} / 4 • Celebration mode active!`
            : `Slicing: ${Math.round(sliceProgress)}% • Gifts opened: ${openedGifts.length}/4`}
        </p>

        {isSliced && (onComplete || onNext) && (
          <button
            type="button"
            className="continue-action-btn"
            onClick={() => (onComplete ? onComplete() : onNext())}
          >
            Continue Surprise 💖
          </button>
        )}
      </div>

      {/* ফুল-স্ক্রিন সারপ্রাইজ গিফট ওভারলে */}
      {activeGift && (
        <div
          className="gift-modal-backdrop"
          onClick={() => setActiveGift(null)}
        >
          <div
            className="gift-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-x"
              onClick={() => setActiveGift(null)}
              aria-label="Close surprise"
            >
              ✕
            </button>
            <span className="gift-badge">{activeGift.badge}</span>
            <div className="gift-big-emoji">{activeGift.emoji}</div>
            <h3 className="gift-modal-title">{activeGift.title}</h3>
            <p className="gift-modal-msg">{activeGift.message}</p>
            <p className="gift-modal-extra">{activeGift.extra}</p>
          </div>
        </div>
      )}
    </div>
  );
}
