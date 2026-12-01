"use client";
import React, { useState, useRef, useEffect } from "react";

const CANDLE_POSITIONS = [
  { id: 1, left: "24%", top: "14px", color: "#ff7eb3" },
  { id: 2, left: "37%", top: "6px", color: "#7afcff" },
  { id: 3, left: "50%", top: "16px", color: "#feff9c" },
  { id: 4, left: "63%", top: "6px", color: "#ff9a9e" },
  { id: 5, left: "76%", top: "14px", color: "#b5ff7d" },
];

export default function Celebration({ onComplete, onNext }) {
  // 'wish' = মোমবাতি নেভানো, 'cut' = কেক কাটা, 'celebrate' = কেক কাটা শেষ
  const [stage, setStage] = useState("wish");
  const [candles, setCandles] = useState(
    CANDLE_POSITIONS.map((c) => ({ ...c, lit: true, smoking: false }))
  );

  // কেক কাটার স্টেট
  const [sliceProgress, setSliceProgress] = useState(0); // 0 to 100
  const [isDragging, setIsDragging] = useState(false);
  const [dragPoints, setDragPoints] = useState([]);
  const [isSliced, setIsSliced] = useState(false);
  const [confetti, setConfetti] = useState([]);

  const cakeBoxRef = useRef(null);
  const lastPosRef = useRef(null);

  // মোমবাতিতে ট্যাপ করলে আগুন নেভানো ও ধোঁয়া বের করা
  const handleBlowCandle = (id) => {
    if (stage !== "wish") return;

    setCandles((prev) => {
      const updated = prev.map((c) =>
        c.id === id && c.lit ? { ...c, lit: false, smoking: true } : c
      );

      // সব মোমবাতি নিভে গেছে কি না চেক করা
      const allOut = updated.every((c) => !c.lit);
      if (allOut) {
        setTimeout(() => {
          setStage("cut");
        }, 550);
      }
      return updated;
    });

    // ২.৫ সেকেন্ড পর ধোঁয়া মিলিয়ে যাবে
    setTimeout(() => {
      setCandles((prev) =>
        prev.map((c) => (c.id === id ? { ...c, smoking: false } : c))
      );
    }, 2500);
  };

  // কনফেটি তৈরি করা (কেক কাটা শেষ হলে)
  const triggerConfetti = () => {
    const colors = ["#ff4d8d", "#ffbe0b", "#3a86ff", "#8338ec", "#06d6a0"];
    const pieces = Array.from({ length: 42 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.6,
      duration: 1.8 + Math.random() * 1.4,
      color: colors[i % colors.length],
      size: 6 + Math.random() * 6,
    }));
    setConfetti(pieces);
  };

  // বক্সের ভেতর আঙুল/কার্সর টেনে কেক কাটা
  const getRelativeCoords = (e) => {
    if (!cakeBoxRef.current) return null;
    const rect = cakeBoxRef.current.getBoundingClientRect();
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

    if (dist > 3) {
      lastPosRef.current = pos;
      setDragPoints((prev) => [...prev.slice(-18), pos]);

      setSliceProgress((prev) => {
        const next = Math.min(100, prev + dist * 0.65);
        if (next >= 100 && !isSliced) {
          setIsSliced(true);
          setIsDragging(false);
          setStage("celebrate");
          triggerConfetti();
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

  return (
    <div className="celebration-wrapper">
      <style>{`
        .celebration-wrapper {
          width: 100%;
          min-height: 460px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 16px 12px 22px;
          box-sizing: border-box;
          position: relative;
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: 'Comic Sans MS', 'Chalkboard SE', 'Poppins', sans-serif;
        }

        /* উপরের ইন্সট্রাকশন হেডার */
        .wish-header {
          text-align: center;
          z-index: 10;
          min-height: 76px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          transition: all 0.4s ease;
        }

        .wish-title {
          font-size: 1.55rem;
          font-weight: 800;
          color: #e64980;
          text-shadow: 0 2px 0 #ffd6e5;
          margin: 0 0 6px;
          animation: popIn 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .wish-subtitle {
          font-size: 0.88rem;
          color: #5c4b51;
          margin: 0;
          background: rgba(255, 224, 236, 0.65);
          padding: 5px 14px;
          border-radius: 999px;
          border: 1px dashed #f783ac;
        }

        /* কেক কাটার ইন্টারঅ্যাক্টিভ বক্স */
        .cake-stage-box {
          position: relative;
          width: 100%;
          max-width: 340px;
          height: 295px;
          border-radius: 18px;
          background: radial-gradient(circle at 50% 45%, #fff9fb 0%, #fff0f5 100%);
          border: 2px dashed ${stage === "cut" && !isSliced ? "#ff4d8d" : "rgba(230, 73, 128, 0.25)"};
          box-shadow: inset 0 0 24px rgba(255, 182, 193, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          touch-action: none;
          cursor: ${stage === "cut" && !isSliced ? "crosshair" : "default"};
          margin: 10px 0;
          overflow: hidden;
        }

        /* কাটার প্রগ্রেস বার */
        .slice-meter {
          position: absolute;
          top: 10px;
          left: 50%;
          transform: translateX(-50%);
          width: 72%;
          height: 8px;
          background: #ffe3ec;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid #faa2c1;
          z-index: 25;
        }
        .slice-meter-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff758f, #ff1e56);
          transition: width 0.08s linear;
        }

        /* রিয়েলিস্টিক কেক কন্টেইনার */
        .cake-assembly {
          position: relative;
          width: 250px;
          height: 225px;
          margin-top: 28px;
        }

        /* সিরামিক প্লেট */
        .cake-plate {
          position: absolute;
          bottom: 10px;
          left: 50%;
          transform: translateX(-50%);
          width: 248px;
          height: 34px;
          background: linear-gradient(180deg, #ffffff 0%, #e9ecef 70%, #ced4da 100%);
          border-radius: 50%;
          box-shadow: 0 10px 18px rgba(73, 36, 52, 0.18), inset 0 2px 4px #fff;
          z-index: 1;
        }
        .cake-plate::after {
          content: "";
          position: absolute;
          top: 5px;
          left: 18px;
          right: 18px;
          bottom: 7px;
          border-radius: 50%;
          border: 1px solid rgba(173, 181, 189, 0.45);
        }

        /* মূল কেক বডি */
        .cake-body {
          position: absolute;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          width: 196px;
          height: 118px;
          z-index: 3;
        }

        /* কেকের বেস সিলিন্ডার (চকলেট ও স্ট্রবেরি স্পঞ্জ লেয়ার) */
        .cake-cylinder {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 16px 16px 26px 26px;
          background: linear-gradient(
            90deg,
            #4a2511 0%,
            #6f371b 22%,
            #854422 50%,
            #633016 80%,
            #3d1d0c 100%
          );
          box-shadow: 0 8px 14px rgba(45, 18, 6, 0.28);
          overflow: hidden;
        }

        /* মাঝখানের ক্রিম ও বেরি ফিলিং লেয়ার */
        .cake-filling-1 {
          position: absolute;
          top: 46px;
          left: 0;
          width: 100%;
          height: 11px;
          background: linear-gradient(90deg, #f8bbd0, #fff0f5 45%, #f48fb1);
          box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.12);
        }
        .cake-filling-2 {
          position: absolute;
          top: 80px;
          left: 0;
          width: 100%;
          height: 10px;
          background: linear-gradient(90deg, #ffccd5, #fff5f7 50%, #ff8fa3);
        }

        /* উপরের গ্লসি ফ্রস্টিং টপ */
        .cake-top-icing {
          position: absolute;
          top: -14px;
          left: -2px;
          width: 200px;
          height: 36px;
          border-radius: 50%;
          background: radial-gradient(ellipse at 40% 35%, #fff5f8 0%, #ffc2d4 65%, #ff8fab 100%);
          box-shadow: inset 0 -3px 6px rgba(214, 51, 108, 0.25), 0 3px 6px rgba(0, 0, 0, 0.12);
          z-index: 5;
        }

        /* গলে পড়া চকলেট/পিংক ড্রিপস */
        .cake-drips {
          position: absolute;
          top: 8px;
          left: 0;
          width: 100%;
          display: flex;
          justify-content: space-around;
          z-index: 4;
        }
        .drip {
          width: 18px;
          background: linear-gradient(180deg, #ff8fab 0%, #fb6f92 100%);
          border-radius: 0 0 12px 12px;
          box-shadow: inset -2px -2px 4px rgba(164, 19, 60, 0.2);
        }

        /* স্প্রিংকলস */
        .sprinkle {
          position: absolute;
          width: 7px;
          height: 3px;
          border-radius: 2px;
          z-index: 6;
        }

        /* কাটার দাগ (Cut Line) */
        .cake-cut-seam {
          position: absolute;
          top: -12px;
          left: 54%;
          width: 3px;
          background: linear-gradient(180deg, #fff, #4a1c2a);
          transform: rotate(10deg);
          transform-origin: top center;
          z-index: 8;
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
          transition: height 0.1s linear;
        }

        /* আলাদা হয়ে যাওয়া কেকের স্লাইস (Cut Piece) */
        .sliced-wedge {
          position: absolute;
          bottom: 20px;
          right: 16px;
          width: 68px;
          height: 112px;
          z-index: 9;
          animation: sliceSeparate 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          filter: drop-shadow(-6px 10px 10px rgba(60, 20, 35, 0.32));
        }

        @keyframes sliceSeparate {
          0% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.4;
          }
          100% {
            transform: translate(26px, 16px) rotate(8deg);
            opacity: 1;
          }
        }

        /* মোমবাতি ও আগুন */
        .candles-layer {
          position: absolute;
          top: -42px;
          left: 0;
          width: 100%;
          height: 60px;
          z-index: 15;
        }

        .candle-unit {
          position: absolute;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
        }

        /* ফুঁ দেওয়ার জন্য বড় টাচ এরিয়া */
        .flame-hitarea {
          width: 34px;
          height: 40px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          margin-bottom: -2px;
          position: relative;
        }

        /* রিয়েলিস্টিক কাঁপতে থাকা আগুন */
        .realistic-flame {
          width: 14px;
          height: 24px;
          background: radial-gradient(
            ellipse at 50% 75%,
            #ffffff 0%,
            #fff3b0 35%,
            #ff9f1c 72%,
            rgba(255, 84, 0, 0) 100%
          );
          border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
          box-shadow:
            0 0 12px #ffbe0b,
            0 0 24px rgba(255, 159, 28, 0.85),
            0 -6px 18px rgba(255, 84, 0, 0.5);
          transform-origin: bottom center;
          animation: flameFlicker 0.16s infinite alternate ease-in-out;
        }

        .realistic-flame::after {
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

        @keyframes flameFlicker {
          0% {
            transform: scale(0.96, 1.03) rotate(-2.5deg);
          }
          50% {
            transform: scale(1.03, 0.97) rotate(2deg);
          }
          100% {
            transform: scale(0.98, 1.05) rotate(-1.5deg);
          }
        }

        /* মোমবাতি নিভলে ধোঁয়া ওঠার অ্যানিমেশন */
        .smoke-container {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          pointer-events: none;
        }

        .smoke-puff {
          position: absolute;
          bottom: 0;
          left: -4px;
          width: 9px;
          height: 9px;
          background: radial-gradient(circle, rgba(160, 160, 170, 0.75) 0%, rgba(200, 200, 210, 0) 75%);
          border-radius: 50%;
          animation: smokeRise 2.2s ease-out forwards;
        }
        .smoke-puff.delay-1 {
          animation-delay: 0.22s;
          width: 12px;
          height: 12px;
        }
        .smoke-puff.delay-2 {
          animation-delay: 0.45s;
          width: 14px;
          height: 14px;
        }

        @keyframes smokeRise {
          0% {
            transform: translate(0, 0) scale(0.6);
            opacity: 0.85;
          }
          40% {
            transform: translate(-6px, -24px) scale(1.3);
            opacity: 0.55;
          }
          75% {
            transform: translate(7px, -48px) scale(1.8);
            opacity: 0.25;
          }
          100% {
            transform: translate(-3px, -72px) scale(2.3);
            opacity: 0;
          }
        }

        /* মোমবাতির সলতে ও বডি */
        .candle-wick {
          width: 2px;
          height: 6px;
          background: #2b2d42;
          border-radius: 2px;
        }
        .candle-stick {
          width: 10px;
          height: 36px;
          border-radius: 4px;
          background: repeating-linear-gradient(
            -45deg,
            var(--c-color),
            var(--c-color) 4px,
            #ffffff 4px,
            #ffffff 8px
          );
          box-shadow: inset -2px 0 3px rgba(0, 0, 0, 0.18), 0 2px 4px rgba(0, 0, 0, 0.15);
        }

        /* কনফেটি অ্যানিমেশন */
        .confetti-piece {
          position: absolute;
          top: -12px;
          border-radius: 2px;
          z-index: 30;
          animation: confettiFall linear forwards;
        }

        @keyframes confettiFall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(310px) rotate(540deg);
            opacity: 0;
          }
        }

        @keyframes popIn {
          0% {
            transform: scale(0.85);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .bottom-note {
          font-size: 0.85rem;
          color: #7a5c68;
          text-align: center;
          margin-top: 6px;
        }

        .next-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #ff4d8d, #e63973);
          color: #fff;
          border: none;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(230, 57, 115, 0.35);
          animation: popIn 0.4s ease;
        }
      `}</style>

      {/* কনফেটি (কেক কাটা সম্পন্ন হলে) */}
      {confetti.map((item) => (
        <span
          key={item.id}
          className="confetti-piece"
          style={{
            left: `${item.left}%`,
            width: `${item.size}px`,
            height: `${item.size * 0.6}px`,
            backgroundColor: item.color,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        />
      ))}

      {/* উপরের ডাইনামিক লেখা */}
      <div className="wish-header">
        {stage === "wish" ? (
          <div key="wish-text">
            <h2 className="wish-title">Make a Wish! ✨</h2>
            <p className="wish-subtitle">
              Tap the flame on each candle to blow it out.
            </p>
          </div>
        ) : (
          <div key="cut-text">
            <h2 className="wish-title">
              {isSliced ? "Yay! Happy Birthday! 🎉" : "Swipe to Cut the Cake! 🔪"}
            </h2>
            <p className="wish-subtitle">
              {isSliced
                ? "Your wish is on its way to coming true!"
                : "Drag your finger/cursor inside box to slice..."}
            </p>
          </div>
        )}
      </div>

      {/* কেকের ইন্টারঅ্যাক্টিভ বক্স */}
      <div
        ref={cakeBoxRef}
        className="cake-stage-box"
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        {/* কেক কাটার প্রগ্রেস বার */}
        {stage === "cut" && !isSliced && (
          <div className="slice-meter">
            <div
              className="slice-meter-fill"
              style={{ width: `${sliceProgress}%` }}
            />
          </div>
        )}

        {/* রিয়েলিস্টিক কেক */}
        <div className="cake-assembly">
          <div className="cake-plate" />

          <div className="cake-body">
            {/* মোমবাতিগুলো */}
            <div className="candles-layer">
              {candles.map((candle) => (
                <div
                  key={candle.id}
                  className="candle-unit"
                  style={{
                    left: candle.left,
                    top: candle.top,
                    "--c-color": candle.color,
                  }}
                  onClick={() => handleBlowCandle(candle.id)}
                >
                  <div className="flame-hitarea">
                    {candle.lit && <div className="realistic-flame" />}
                    {candle.smoking && (
                      <div className="smoke-container">
                        <span className="smoke-puff" />
                        <span className="smoke-puff delay-1" />
                        <span className="smoke-puff delay-2" />
                      </div>
                    )}
                  </div>
                  <div className="candle-wick" />
                  <div className="candle-stick" />
                </div>
              ))}
            </div>

            {/* উপরের ক্রিম টপ ও স্প্রিংকলস */}
            <div className="cake-top-icing">
              <span className="sprinkle" style={{ top: 10, left: 36, background: "#ffbe0b", transform: "rotate(25deg)" }} />
              <span className="sprinkle" style={{ top: 18, left: 68, background: "#3a86ff", transform: "rotate(-18deg)" }} />
              <span className="sprinkle" style={{ top: 8, left: 105, background: "#ff006e", transform: "rotate(40deg)" }} />
              <span className="sprinkle" style={{ top: 20, left: 138, background: "#06d6a0", transform: "rotate(-32deg)" }} />
              <span className="sprinkle" style={{ top: 11, left: 162, background: "#8338ec", transform: "rotate(15deg)" }} />
            </div>

            {/* গলে পড়া ফ্রস্টিং ড্রিপস */}
            <div className="cake-drips">
              <div className="drip" style={{ height: 22 }} />
              <div className="drip" style={{ height: 34 }} />
              <div className="drip" style={{ height: 20 }} />
              <div className="drip" style={{ height: 38 }} />
              <div className="drip" style={{ height: 25 }} />
              <div className="drip" style={{ height: 32 }} />
              <div className="drip" style={{ height: 19 }} />
            </div>

            {/* মূল কেকের বডি ও লেয়ার */}
            <div
              className="cake-cylinder"
              style={
                isSliced
                  ? {
                      clipPath:
                        "polygon(0 0, 56% 0, 62% 100%, 0% 100%)",
                    }
                  : undefined
              }
            >
              <div className="cake-filling-1" />
              <div className="cake-filling-2" />
            </div>

            {/* কাটার সময় যতটুকু কাটছে তার দৃশ্যমান দাগ */}
            {stage === "cut" && sliceProgress > 0 && !isSliced && (
              <div
                className="cake-cut-seam"
                style={{ height: `${Math.min(130, (sliceProgress / 100) * 130)}px` }}
              />
            )}
          </div>

          {/* কেটে আলাদা হয়ে যাওয়া কেকের স্লাইস (ভেতরের লেয়ারসহ) */}
          {isSliced && (
            <div className="sliced-wedge">
              <svg viewBox="0 0 80 120" width="100%" height="100%">
                {/* স্লাইসের উপরের ক্রিম */}
                <polygon points="8,18 68,6 76,24 14,34" fill="#ffb3c6" />
                {/* স্লাইসের ভেতরের চকলেট স্পঞ্জ ও ক্রিম লেয়ার */}
                <polygon points="14,34 76,24 76,104 14,114" fill="#6f371b" />
                {/* ক্রিম লেয়ার ১ */}
                <polygon points="14,56 76,46 76,55 14,65" fill="#fff0f5" />
                {/* ক্রিম লেয়ার ২ */}
                <polygon points="14,82 76,72 76,81 14,91" fill="#ffccd5" />
                {/* সামনের ডার্ক চকলেট কভার */}
                <polygon points="4,22 14,34 14,114 4,100" fill="#4a2511" />
              </svg>
            </div>
          )}
        </div>

        {/* সোয়াইপ করার সময় ছুরি/স্লাইসের আলোর রেখা */}
        {dragPoints.length > 1 && (
          <svg
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 28,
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

      {/* নিচের অংশ */}
      {isSliced && (onComplete || onNext) ? (
        <button
          className="next-btn"
          onClick={() => (onComplete ? onComplete() : onNext())}
        >
          Continue Surprise 💖
        </button>
      ) : (
        <p className="bottom-note">
          {stage === "wish"
            ? `Candles lit: ${candles.filter((c) => c.lit).length} / ${candles.length}`
            : isSliced
            ? "Make a wish and let the magic begin! 💗"
            : `Slicing progress: ${Math.round(sliceProgress)}%`}
        </p>
      )}
    </div>
  );
}
