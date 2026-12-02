"use client";
import React, { useState, useRef } from "react";

const CANDLES_INIT = [
  { id: 1, left: "26%", top: "14px", lit: true, smoking: false },
  { id: 2, left: "38%", top: "6px", lit: true, smoking: false },
  { id: 3, left: "50%", top: "2px", lit: true, smoking: false },
  { id: 4, left: "62%", top: "6px", lit: true, smoking: false },
  { id: 5, left: "74%", top: "14px", lit: true, smoking: false },
];

const SURPRISE_GIFTS = [
  {
    id: 1,
    styleType: "black-red",
    emoji: "💌",
    badge: "GIFT #1",
    title: "For My Special One",
    message:
      "Happy Birthday! Every little moment with you feels special. May your year ahead bring endless peace, soft smiles, and everything you dream of.",
    extra: "— Always wishing the best for you ♡",
  },
  {
    id: 2,
    styleType: "white-black",
    emoji: "✨",
    badge: "GIFT #2",
    title: "Little Wishes For You",
    message:
      "May your days be warm, your nights calm, and every single wish you made while blowing out those candles find its way to you.",
    extra: "Shine bright always ✨",
  },
  {
    id: 3,
    styleType: "black-red",
    emoji: "🖤",
    badge: "GIFT #3",
    title: "A Sweet Note",
    message:
      "Some people bring a quiet magic just by being themselves. Thank you for making ordinary days feel a little more memorable.",
    extra: "Happy Birthday once again ♡",
  },
  {
    id: 4,
    styleType: "white-black",
    emoji: "🎁",
    badge: "GIFT #4",
    title: "Special Treat Note",
    message:
      "Here’s to cake, wishes, good memories, and celebrating you today. You can customize this card anytime with your own message or photo!",
    extra: "Edit SURPRISE_GIFTS in Celebration.jsx anytime.",
  },
];

export default function Celebration({ onComplete, onNext }) {
  const [stage, setStage] = useState("wish"); // 'wish' | 'cut' | 'celebrate'
  const [candles, setCandles] = useState(CANDLES_INIT);

  // কেক কাটার স্টেট (যেখানে কাটা হবে ঠিক সেটাই আলাদা হবে)
  const [sliceProgress, setSliceProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPoints, setDragPoints] = useState([]);
  const [cutStartRatio, setCutStartRatio] = useState(0.55); // কেকের বাম-ডান পজিশন (0.2 থেকে 0.8)
  const [cutAngleDeg, setCutAngleDeg] = useState(8);
  const [isSliced, setIsSliced] = useState(false);

  // গিফট ও মোডাল স্টেট
  const [openedGifts, setOpenedGifts] = useState([]);
  const [activeGift, setActiveGift] = useState(null);

  // সেলিব্রেশন ঝরি ও স্নোফল
  const [confetti, setConfetti] = useState([]);
  const [snowflakes, setSnowflakes] = useState([]);

  const cutZoneRef = useRef(null);
  const cakeBodyRef = useRef(null);
  const lastPosRef = useRef(null);
  const startPosRef = useRef(null);

  const litCount = candles.filter((c) => c.lit).length;
  const litRatio = litCount / candles.length; // 1 = সব জ্বলছে, 0 = সব নিভে গেছে

  const triggerCelebration = () => {
    const colors = ["#ff4d8d", "#ffd166", "#f4a261", "#e9ecef", "#c77dff", "#ff758f"];
    setConfetti(
      Array.from({ length: 46 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.1,
        duration: 2.3 + Math.random() * 1.6,
        color: colors[i % colors.length],
        size: 7 + Math.random() * 6,
        drift: (Math.random() - 0.5) * 85,
      }))
    );

    setSnowflakes(
      Array.from({ length: 32 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2.2,
        duration: 3.5 + Math.random() * 2.4,
        size: 5 + Math.random() * 6,
        opacity: 0.45 + Math.random() * 0.4,
      }))
    );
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
        }, 600);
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
    if (!cutZoneRef.current) return null;
    const rect = cutZoneRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      clientX,
      clientY,
    };
  };

  const updateCutLocationFromPointer = (clientX) => {
    if (!cakeBodyRef.current) return;
    const cRect = cakeBodyRef.current.getBoundingClientRect();
    const rawRatio = (clientX - cRect.left) / cRect.width;
    const clamped = Math.max(0.22, Math.min(0.78, rawRatio));
    setCutStartRatio(clamped);
  };

  const handlePointerDown = (e) => {
    if (stage !== "cut" || isSliced) return;
    const pos = getRelativeCoords(e);
    if (!pos) return;
    setIsDragging(true);
    lastPosRef.current = pos;
    startPosRef.current = pos;
    setDragPoints([pos]);
    updateCutLocationFromPointer(pos.clientX);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || stage !== "cut" || isSliced) return;
    const pos = getRelativeCoords(e);
    if (!pos || !lastPosRef.current) return;

    const dx = pos.x - lastPosRef.current.x;
    const dy = pos.y - lastPosRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 2) {
      if (startPosRef.current) {
        const totalDx = pos.x - startPosRef.current.x;
        const totalDy = pos.y - startPosRef.current.y;
        if (Math.hypot(totalDx, totalDy) > 12) {
          const angle = (Math.atan2(totalDx, Math.max(1, Math.abs(totalDy))) * 180) / Math.PI;
          setCutAngleDeg(Math.max(-24, Math.min(24, angle)));
        }
      }

      lastPosRef.current = pos;
      setDragPoints((prev) => [...prev.slice(-22), pos]);

      setSliceProgress((prev) => {
        const next = Math.min(100, prev + dist * 0.65);
        if (next >= 100 && !isSliced) {
          setIsSliced(true);
          setIsDragging(false);
          setStage("celebrate");
          triggerCelebration();
        }
        return next;
      });
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setDragPoints([]);
    lastPosRef.current = null;
    startPosRef.current = null;
  };

  const handleOpenGift = (gift) => {
    setActiveGift(gift);
    if (!openedGifts.includes(gift.id)) {
      setOpenedGifts((prev) => [...prev, gift.id]);
    }
  };

  // মোমবাতি নিভে গেলে রুমের আলো কমে, কিন্তু জ্বলন্ত মোমবাতির কাছে ওয়ার্ম গ্লো থাকে
  const roomDimOverlayOpacity = stage === "wish" ? 0.12 + (1 - litRatio) * 0.42 : 0.45;
  const candleLightGlow = 0.25 + litRatio * 0.75;

  // কাটা অংশের পলিগন ক্যালকুলেশন (যেখানে কাটা হচ্ছে ঠিক ওই অংশটুকু আলাদা হবে)
  const cutLeftPct = Math.round(cutStartRatio * 100);
  const sliceRightPct = Math.min(92, cutLeftPct + 18);

  return (
    <div className="ref-scene">
      <style>{`
        .ref-scene {
          position: relative;
          width: 100%;
          min-height: 560px;
          padding: 14px 12px 24px;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          background:
            radial-gradient(circle at 50% 38%, rgba(255, 195, 120, ${0.14 * candleLightGlow}) 0%, transparent 52%),
            linear-gradient(180deg, #1b1918 0%, #262220 48%, #141211 100%);
          color: #f5efe6;
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: 'Georgia', 'Comic Sans MS', serif;
        }

        /* মোমবাতি নিভলে স্ক্রিনের আলো কমে যাওয়ার ডিম লেয়ার */
        .room-dimmer {
          position: fixed;
          inset: 0;
          background: #070606;
          pointer-events: none;
          z-index: 4;
          transition: opacity 0.65s ease;
        }

        /* হালকা ব্যাকগ্রাউন্ড বেলুন ও ঝুলন্ত ডেকোরেশন */
        .bg-party-decor {
          position: relative;
          width: 100%;
          max-width: 440px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          pointer-events: none;
          z-index: 6;
        }

        .bg-bunting {
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 90%;
          display: flex;
          justify-content: space-between;
          opacity: 0.78;
        }

        .bg-flag {
          width: 0;
          height: 0;
          border-left: 9px solid transparent;
          border-right: 9px solid transparent;
          border-top: 15px solid var(--f-col);
        }

        .bg-balloons {
          display: flex;
          gap: 6px;
          margin-top: 8px;
          opacity: 0.72;
        }

        .bg-balloon {
          width: 20px;
          height: 26px;
          border-radius: 50% 50% 45% 45%;
          background: radial-gradient(circle at 30% 28%, rgba(255,255,255,0.45), var(--b-col));
          animation: softFloat 3.6s ease-in-out infinite;
          position: relative;
        }
        .bg-balloon::after {
          content: "";
          position: absolute;
          bottom: -9px;
          left: 50%;
          width: 1px;
          height: 9px;
          background: rgba(255,255,255,0.25);
        }
        .bg-balloon:nth-child(2) {
          animation-delay: 1.1s;
          margin-top: 5px;
        }

        @keyframes softFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        /* উপরের টেক্সট */
        .top-prompt {
          position: relative;
          z-index: 15;
          text-align: center;
          margin-top: 12px;
          max-width: 420px;
        }

        .prompt-title {
          margin: 0 0 6px;
          font-size: 1.5rem;
          font-weight: 700;
          color: #fff3d6;
          text-shadow: 0 2px 12px rgba(255, 180, 90, 0.35);
          animation: fadeUp 0.4s ease;
        }

        .prompt-sub {
          margin: 0 auto;
          display: inline-block;
          font-size: 0.85rem;
          color: #e6d8c8;
          background: rgba(255, 255, 255, 0.08);
          border: 1px dashed rgba(255, 225, 185, 0.35);
          padding: 5px 14px;
          border-radius: 999px;
        }

        .progress-track {
          width: 210px;
          height: 7px;
          background: rgba(255, 255, 255, 0.14);
          border-radius: 99px;
          margin: 8px auto 0;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #e07a5f, #f2cc8f);
          transition: width 0.08s linear;
        }

        /* সেন্টার এরিয়া: রেফারেন্স ছবির মতো ডার্ক কেক ও মার্বেল টেবিল */
        .center-scene {
          position: relative;
          width: 100%;
          max-width: 430px;
          margin: 8px auto 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 12;
        }

        .cake-cut-box {
          position: relative;
          width: 310px;
          height: 215px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          touch-action: none;
          cursor: ${stage === "cut" && !isSliced ? "crosshair" : "default"};
          z-index: 10;
        }

        /* মোমবাতির আলোতে কেকের ওপর পড়া ওয়ার্ম আলো */
        .cake-warm-light {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          width: 270px;
          height: 175px;
          border-radius: 50%;
          background: radial-gradient(
            circle at 50% 35%,
            rgba(255, 196, 112, ${0.34 * candleLightGlow}) 0%,
            rgba(255, 145, 55, ${0.12 * candleLightGlow}) 55%,
            transparent 78%
          );
          pointer-events: none;
          z-index: 2;
          transition: opacity 0.4s ease;
        }

        .ref-cake-holder {
          position: relative;
          width: 246px;
          height: 152px;
          margin-bottom: 12px;
        }

        /* কেকের নিচের স্লেট/প্লেট */
        .ref-cake-plate {
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 266px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(180deg, #4b4d52 0%, #2c2e33 75%, #191a1d 100%);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.65), inset 0 1px 2px rgba(255,255,255,0.2);
          z-index: 1;
        }

        /* ডার্ক চকলেট কেক বডি */
        .ref-cake-body {
          position: relative;
          width: 226px;
          height: 128px;
          margin: 0 auto;
          z-index: 4;
        }

        .ref-cake-side {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 14px 14px 24px 24px;
          background: linear-gradient(
            90deg,
            #120b08 0%,
            #231510 25%,
            #2f1c15 52%,
            #1e120d 80%,
            #0f0907 100%
          );
          box-shadow: 0 8px 18px rgba(0, 0, 0, 0.75);
          overflow: hidden;
        }

        /* কেকের গায়ে মুক্তার মতো ছোট পার্ল ডটস */
        .pearl-dot {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #ffffff, #cbd2d9 75%, #8d99ae 100%);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
          z-index: 6;
        }

        /* গলে পড়া চকলেট ও ক্রিম ড্রিপস */
        .melted-cream-drips {
          position: absolute;
          top: 8px;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: space-around;
          z-index: 5;
          pointer-events: none;
        }

        .melted-drip {
          width: 11px;
          border-radius: 0 0 10px 10px;
          background: linear-gradient(180deg, #3a2218 0%, #24140e 75%, rgba(36, 20, 14, 0.25) 100%);
          box-shadow: inset 1px 0 2px rgba(255, 225, 195, 0.12);
        }

        /* কেকের উপরের ডার্ক ফ্রস্টিং ও লেখা */
        .ref-cake-top {
          position: absolute;
          top: -16px;
          left: -2px;
          width: 230px;
          height: 38px;
          border-radius: 50%;
          background: radial-gradient(ellipse at 50% 45%, #2b1a13 0%, #1d110c 72%, #120a07 100%);
          box-shadow: inset 0 2px 6px rgba(255, 210, 165, 0.12), 0 3px 8px rgba(0, 0, 0, 0.65);
          z-index: 6;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cake-script-text {
          font-family: 'Brush Script MT', 'Segoe Script', cursive;
          font-size: 0.78rem;
          line-height: 1.05;
          color: #f3dfc1;
          text-align: center;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          transform: scaleY(0.72);
          pointer-events: none;
        }

        /* ওপরের পাইপ করা চকলেট রোজেট বর্ডার */
        .rosette-ring {
          position: absolute;
          top: -18px;
          left: 2px;
          width: 222px;
          height: 34px;
          border-radius: 50%;
          border: 5px dotted #24140e;
          box-sizing: border-box;
          pointer-events: none;
          z-index: 7;
        }

        /* কাটার লাইন */
        .active-cut-seam {
          position: absolute;
          top: -14px;
          width: 2.5px;
          background: linear-gradient(180deg, #fff3d6, #d4a373);
          transform-origin: top center;
          z-index: 12;
          box-shadow: 0 0 8px rgba(255, 230, 180, 0.85);
        }

        /* ঠিক যে অংশটা কাটা হচ্ছে, সেটাই আলাদা হয়ে সরে আসবে */
        .dynamic-cut-wedge {
          position: absolute;
          bottom: 0;
          width: 100%;
          height: 100%;
          z-index: 13;
          pointer-events: none;
          animation: wedgeSlideOut 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @keyframes wedgeSlideOut {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.5;
          }
          100% {
            transform: translate(18px, 10px) rotate(4deg);
            opacity: 1;
          }
        }

        /* মোমবাতি ও ধোঁয়া */
        .ref-candles-layer {
          position: absolute;
          top: -48px;
          left: 0;
          width: 100%;
          height: 62px;
          z-index: 18;
        }

        .ref-candle-btn {
          position: absolute;
          transform: translateX(-50%);
          background: none;
          border: none;
          padding: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        .ref-flame-zone {
          width: 34px;
          height: 40px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          position: relative;
        }

        .ref-flame {
          width: 13px;
          height: 25px;
          background: radial-gradient(
            ellipse at 50% 78%,
            #ffffff 0%,
            #fff1b8 32%,
            #ff9f1c 72%,
            rgba(255, 94, 0, 0) 100%
          );
          border-radius: 50% 50% 50% 50% / 68% 68% 32% 32%;
          box-shadow:
            0 0 12px #ffbe0b,
            0 0 26px rgba(255, 165, 30, 0.9),
            0 -6px 18px rgba(255, 90, 0, 0.55);
          transform-origin: bottom center;
          animation: refFlicker 0.15s infinite alternate ease-in-out;
        }

        @keyframes refFlicker {
          0% { transform: scale(0.95, 1.04) rotate(-2deg); }
          50% { transform: scale(1.04, 0.96) rotate(2deg); }
          100% { transform: scale(0.98, 1.05) rotate(-1.5deg); }
        }

        .ref-smoke-wrap {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }

        .ref-smoke {
          position: absolute;
          bottom: 0;
          left: -5px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(220, 220, 230, 0.72) 0%, rgba(220, 220, 230, 0) 75%);
          animation: refSmokeRise 2.2s ease-out forwards;
        }
        .ref-smoke.d1 { animation-delay: 0.2s; width: 13px; height: 13px; }
        .ref-smoke.d2 { animation-delay: 0.45s; width: 16px; height: 16px; }

        @keyframes refSmokeRise {
          0% { transform: translate(0, 0) scale(0.6); opacity: 0.8; }
          45% { transform: translate(-8px, -28px) scale(1.4); opacity: 0.5; }
          80% { transform: translate(8px, -54px) scale(1.9); opacity: 0.22; }
          100% { transform: translate(-4px, -78px) scale(2.4); opacity: 0; }
        }

        .ref-wick {
          width: 2px;
          height: 5px;
          background: #111;
        }

        .ref-candle-stick {
          width: 8px;
          height: 30px;
          border-radius: 3px;
          background: repeating-linear-gradient(
            90deg,
            #f8f9fa 0px,
            #f8f9fa 4px,
            #d62828 4px,
            #d62828 6px,
            #f8f9fa 6px,
            #f8f9fa 8px
          );
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.6);
        }

        /* রেফারেন্স ছবির মতো মার্বেল টেবিল ও ৪টি গিফট বক্স */
        .marble-table-section {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin-top: -16px;
          z-index: 8;
        }

        .marble-gifts-row {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: flex-end;
          gap: 10px;
          padding: 0 8px 10px;
          z-index: 14;
        }

        .marble-gift-btn {
          background: none;
          border: none;
          padding: 3px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.22s ease;
        }
        .marble-gift-btn:hover,
        .marble-gift-btn:active {
          transform: translateY(-6px) scale(1.05);
        }

        .ref-gift-box {
          position: relative;
          width: 58px;
          height: 46px;
          border-radius: 5px;
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.65);
        }

        .ref-gift-box.black-red {
          background: linear-gradient(145deg, #242426 0%, #111113 100%);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .ref-gift-box.black-red .g-lid {
          background: linear-gradient(145deg, #2d2d30 0%, #161618 100%);
        }
        .ref-gift-box.black-red .g-rib-v,
        .ref-gift-box.black-red .g-rib-h {
          background: linear-gradient(180deg, #8b1e24 0%, #590d16 100%);
        }

        .ref-gift-box.white-black {
          background: linear-gradient(145deg, #f4f3ef 0%, #d8d5ce 100%);
          border: 1px solid rgba(255, 255, 255, 0.45);
        }
        .ref-gift-box.white-black .g-lid {
          background: linear-gradient(145deg, #faf9f6 0%, #e2dfd7 100%);
        }
        .ref-gift-box.white-black .g-rib-v,
        .ref-gift-box.white-black .g-rib-h {
          background: linear-gradient(180deg, #1d1c1e 0%, #09090a 100%);
        }

        .g-lid {
          position: absolute;
          top: -6px;
          left: -2px;
          width: 62px;
          height: 11px;
          border-radius: 4px;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.45);
        }

        .g-rib-v {
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%);
          width: 10px;
          height: 52px;
          z-index: 2;
        }

        .g-rib-h {
          position: absolute;
          top: 18px;
          left: 0;
          width: 100%;
          height: 8px;
          z-index: 1;
        }

        .g-bow-top {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.85rem;
          z-index: 3;
        }

        .g-tag-label {
          margin-top: 5px;
          font-size: 0.68rem;
          color: #eadcc9;
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 8px;
          border-radius: 99px;
        }

        /* ডার্ক মার্বেল টেবিল সারফেস */
        .marble-table-surface {
          width: 100%;
          height: 36px;
          border-radius: 18px;
          background:
            radial-gradient(ellipse at 30% 40%, rgba(255, 255, 255, 0.14) 0%, transparent 45%),
            linear-gradient(135deg, #1b1d20 0%, #2c2f34 38%, #141518 72%, #25282c 100%);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.75), inset 0 1px 2px rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        /* ফুল-স্ক্রিন সারপ্রাইজ গিফট মোডাল */
        .gift-overlay-bg {
          position: fixed;
          inset: 0;
          background: rgba(6, 5, 6, 0.78);
          backdrop-filter: blur(6px);
          z-index: 999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }

        .gift-overlay-card {
          position: relative;
          width: 100%;
          max-width: 375px;
          background: linear-gradient(180deg, #252120 0%, #171413 100%);
          color: #f7efe4;
          border-radius: 22px;
          padding: 28px 22px 24px;
          text-align: center;
          border: 1px solid rgba(242, 204, 143, 0.35);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.85);
          animation: popCard 0.32s cubic-bezier(0.18, 0.89, 0.32, 1.25);
        }

        .close-x-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.1);
          color: #fff3d6;
          font-size: 1.1rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .close-x-btn:hover {
          background: #d62828;
          color: #fff;
        }

        .overlay-badge {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: #f2cc8f;
          background: rgba(242, 204, 143, 0.14);
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 10px;
        }

        .overlay-emoji {
          font-size: 2.8rem;
          margin-bottom: 10px;
        }

        .overlay-title {
          margin: 0 0 10px;
          font-size: 1.32rem;
          color: #fff5e1;
        }

        .overlay-msg {
          margin: 0 0 14px;
          font-size: 0.94rem;
          line-height: 1.58;
          color: #e2d5c5;
        }

        .overlay-extra {
          margin: 0;
          font-size: 0.8rem;
          color: #c9b49c;
          font-style: italic;
        }

        /* ঝরি ও স্নোফল */
        .cel-confetti {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 65;
          border-radius: 2px;
          animation: celConfettiFall linear infinite;
        }

        @keyframes celConfettiFall {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--drift), 105vh, 0) rotate(600deg); opacity: 0.85; }
        }

        .cel-snow {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 60;
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 30%, rgba(255, 255, 255, 0.15) 100%);
          animation: celSnowFall linear infinite;
        }

        @keyframes celSnowFall {
          0% { transform: translate3d(0, -10px, 0); }
          50% { transform: translate3d(12px, 50vh, 0); }
          100% { transform: translate3d(-10px, 105vh, 0); }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes popCard {
          0% { opacity: 0; transform: scale(0.8); }
          100% { opacity: 1; transform: scale(1); }
        }

        .bottom-bar {
          position: relative;
          z-index: 15;
          margin-top: 12px;
          text-align: center;
        }

        .bottom-status-txt {
          margin: 0;
          font-size: 0.8rem;
          color: #d6c7b8;
        }

        .next-step-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #e07a5f, #c8553d);
          color: #fff8eb;
          border: none;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.88rem;
          cursor: pointer;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.45);
        }
      `}</style>

      {/* মোমবাতি নিভলে আলো কমে যাওয়ার ডিম ওভারলে */}
      <div
        className="room-dimmer"
        style={{ opacity: roomDimOverlayOpacity }}
      />

      {/* সেলিব্রেশন ঝরি ও স্নোফল */}
      {confetti.map((c) => (
        <span
          key={`cf-${c.id}`}
          className="cel-confetti"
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
          className="cel-snow"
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

      {/* ব্যাকগ্রাউন্ড ডেকোরেশন: বেলুন ও ঝুলন্ত পতাকা */}
      <div className="bg-party-decor">
        <div className="bg-balloons">
          <div className="bg-balloon" style={{ "--b-col": "#9b2226" }} />
          <div className="bg-balloon" style={{ "--b-col": "#ca6702" }} />
        </div>
        <div className="bg-bunting">
          <span className="bg-flag" style={{ "--f-col": "#ae2012" }} />
          <span className="bg-flag" style={{ "--f-col": "#e9d8a6" }} />
          <span className="bg-flag" style={{ "--f-col": "#94d2bd" }} />
          <span className="bg-flag" style={{ "--f-col": "#ee9b00" }} />
          <span className="bg-flag" style={{ "--f-col": "#bb3e03" }} />
        </div>
        <div className="bg-balloons">
          <div className="bg-balloon" style={{ "--b-col": "#ca6702" }} />
          <div className="bg-balloon" style={{ "--b-col": "#9b2226" }} />
        </div>
      </div>

      {/* উপরের নির্দেশনা */}
      <div className="top-prompt">
        {stage === "wish" ? (
          <div key="wish-p">
            <h2 className="prompt-title">Make a Wish! ✨</h2>
            <p className="prompt-sub">
              Tap the flame on each candle to blow it out.
            </p>
          </div>
        ) : (
          <div key="cut-p">
            <h2 className="prompt-title">
              {isSliced ? "Happy Birthday! 🎉❄️" : "Swipe to Cut the Cake! 🔪"}
            </h2>
            <p className="prompt-sub">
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

      {/* রেফারেন্স ছবির মতো কেক ও মার্বেল টেবিল */}
      <div className="center-scene">
        <div
          ref={cutZoneRef}
          className="cake-cut-box"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        >
          <div className="cake-warm-light" />

          <div className="ref-cake-holder">
            <div className="ref-cake-plate" />

            <div ref={cakeBodyRef} className="ref-cake-body">
              {/* মোমবাতিগুলো */}
              <div className="ref-candles-layer">
                {candles.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="ref-candle-btn"
                    style={{ left: c.left, top: c.top }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBlowCandle(c.id);
                    }}
                    aria-label={`Blow out candle ${c.id}`}
                  >
                    <div className="ref-flame-zone">
                      {c.lit && <div className="ref-flame" />}
                      {c.smoking && (
                        <div className="ref-smoke-wrap">
                          <span className="ref-smoke" />
                          <span className="ref-smoke d1" />
                          <span className="ref-smoke d2" />
                        </div>
                      )}
                    </div>
                    <div className="ref-wick" />
                    <div className="ref-candle-stick" />
                  </button>
                ))}
              </div>

              {/* ওপরে পাইপ করা চকলেট বর্ডার */}
              <div className="rosette-ring" />

              {/* কেকের টপ ও "For My Special One ♡" লেখা */}
              <div className="ref-cake-top">
                <span className="cake-script-text">
                  For My
                  <br />
                  Special One
                  <br />♡
                </span>
              </div>

              {/* গলে পড়া ক্রিম/চকলেট ড্রিপস */}
              <div className="melted-cream-drips">
                <div className="melted-drip" style={{ height: 18 }} />
                <div className="melted-drip" style={{ height: 30 }} />
                <div className="melted-drip" style={{ height: 16 }} />
                <div className="melted-drip" style={{ height: 34 }} />
                <div className="melted-drip" style={{ height: 22 }} />
                <div className="melted-drip" style={{ height: 32 }} />
                <div className="melted-drip" style={{ height: 19 }} />
                <div className="melted-drip" style={{ height: 26 }} />
              </div>

              {/* মূল কেকের অংশ (কাটার পর কেটে যাওয়া জায়গাটা আলাদা দেখাবে) */}
              <div
                className="ref-cake-side"
                style={
                  isSliced
                    ? {
                        clipPath: `polygon(0% 0%, ${cutLeftPct}% 0%, ${
                          cutLeftPct + 3
                        }% 100%, 0% 100%)`,
                      }
                    : undefined
                }
              >
                <span className="pearl-dot" style={{ top: 44, left: 26 }} />
                <span className="pearl-dot" style={{ top: 58, left: 68 }} />
                <span className="pearl-dot" style={{ top: 48, left: 112 }} />
                <span className="pearl-dot" style={{ top: 62, left: 156 }} />
                <span className="pearl-dot" style={{ top: 46, left: 194 }} />
                <span className="pearl-dot" style={{ top: 88, left: 42 }} />
                <span className="pearl-dot" style={{ top: 96, left: 92 }} />
                <span className="pearl-dot" style={{ top: 86, left: 138 }} />
                <span className="pearl-dot" style={{ top: 98, left: 180 }} />
              </div>

              {/* যেখানে কাটা হচ্ছে ঠিক ওই অংশটাই আলাদা হয়ে সরে আসবে */}
              {isSliced && (
                <div
                  className="dynamic-cut-wedge"
                  style={{
                    clipPath: `polygon(${cutLeftPct}% 0%, ${sliceRightPct}% 0%, ${
                      sliceRightPct + 4
                    }% 100%, ${cutLeftPct + 3}% 100%)`,
                  }}
                >
                  <div className="ref-cake-side">
                    <div className="melted-cream-drips">
                      <div className="melted-drip" style={{ height: 24 }} />
                      <div className="melted-drip" style={{ height: 32 }} />
                    </div>
                  </div>
                </div>
              )}

              {/* কাটার সময় যে জায়গায় কাটছে সেখানে দাগ */}
              {stage === "cut" && sliceProgress > 0 && !isSliced && (
                <div
                  className="active-cut-seam"
                  style={{
                    left: `${cutLeftPct}%`,
                    height: `${Math.min(142, (sliceProgress / 100) * 142)}px`,
                    transform: `rotate(${cutAngleDeg}deg)`,
                  }}
                />
              )}
            </div>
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
                stroke="#ffbe0b"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={dragPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                style={{ filter: "drop-shadow(0 0 6px #ff9f1c)" }}
              />
            </svg>
          )}
        </div>

        {/* রেফারেন্স ছবির মতো মার্বেল টেবিল ও ৪টি গিফট বক্স */}
        <div className="marble-table-section">
          <div className="marble-gifts-row">
            {SURPRISE_GIFTS.map((gift, idx) => {
              const isOpened = openedGifts.includes(gift.id);
              return (
                <button
                  key={gift.id}
                  type="button"
                  className="marble-gift-btn"
                  onClick={() => handleOpenGift(gift)}
                  aria-label={`Open gift ${idx + 1}`}
                >
                  <div className={`ref-gift-box ${gift.styleType}`}>
                    <span className="g-bow-top">🎀</span>
                    <div className="g-lid" />
                    <div className="g-rib-v" />
                    <div className="g-rib-h" />
                  </div>
                  <span className="g-tag-label">
                    {isOpened ? "Opened ✓" : `Gift ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="marble-table-surface" />
        </div>
      </div>

      {/* নিচের স্ট্যাটাস ও পরের বাটন */}
      <div className="bottom-bar">
        <p className="bottom-status-txt">
          {stage === "wish"
            ? `Candles lit: ${litCount} / ${candles.length} • Gifts opened: ${openedGifts.length}/4`
            : isSliced
            ? `Gifts opened: ${openedGifts.length} / 4 • Celebration started!`
            : `Slicing: ${Math.round(sliceProgress)}% • Gifts opened: ${openedGifts.length}/4`}
        </p>

        {isSliced && (onComplete || onNext) && (
          <button
            type="button"
            className="next-step-btn"
            onClick={() => (onComplete ? onComplete() : onNext())}
          >
            Continue Surprise ♡
          </button>
        )}
      </div>

      {/* ফুল-স্ক্রিন সারপ্রাইজ গিফট মোডাল */}
      {activeGift && (
        <div
          className="gift-overlay-bg"
          onClick={() => setActiveGift(null)}
        >
          <div
            className="gift-overlay-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="close-x-btn"
              onClick={() => setActiveGift(null)}
              aria-label="Close surprise"
            >
              ✕
            </button>
            <span className="overlay-badge">{activeGift.badge}</span>
            <div className="overlay-emoji">{activeGift.emoji}</div>
            <h3 className="overlay-title">{activeGift.title}</h3>
            <p className="overlay-msg">{activeGift.message}</p>
            <p className="overlay-extra">{activeGift.extra}</p>
          </div>
        </div>
      )}
    </div>
  );
}
