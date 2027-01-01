"use client";

import React, { useEffect, useState } from "react";

const STEPS = ["3", "2", "1"];

export default function Countdown({ onComplete, stepMs = 950 }) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (stepIndex >= STEPS.length) {
      const doneTimer = setTimeout(() => {
        if (typeof onComplete === "function") onComplete();
      }, 350);
      return () => clearTimeout(doneTimer);
    }

    const timer = setTimeout(() => {
      setStepIndex((prev) => prev + 1);
    }, stepMs);

    return () => clearTimeout(timer);
  }, [stepIndex, stepMs, onComplete]);

  const currentDigit = STEPS[Math.min(stepIndex, STEPS.length - 1)];
  const activeDot = Math.min(stepIndex, STEPS.length - 1);

  return (
    <div className="cd-card-body">
      <style>{`
        .cd-card-body {
          position: relative;
          width: 100%;
          min-height: 460px;
          background: radial-gradient(circle at 50% 48%, #f8dce7 0%, #fdf7f4 62%, #fbf5f2 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 36px 20px 28px;
          box-sizing: border-box;
          overflow: hidden;
        }
        .cd-corner-dot {
          position: absolute;
          width: 14px;
          height: 14px;
          border-radius: 999px;
          border: 1.5px solid rgba(90, 68, 78, 0.45);
          background: rgba(255, 255, 255, 0.65);
        }
        .cd-corner-dot.tl { top: 16px; left: 16px; }
        .cd-corner-dot.tr { top: 16px; right: 16px; }
        .cd-corner-dot.bl { bottom: 16px; left: 16px; }
        .cd-corner-dot.br { bottom: 16px; right: 16px; }

        .cd-digit-wrap {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cd-digit {
          font-family: "Trebuchet MS", system-ui, sans-serif;
          font-size: clamp(5.5rem, 22vw, 8.5rem);
          font-weight: 800;
          line-height: 1;
          color: #e49ab6;
          filter: blur(2.2px);
          text-shadow: 0 0 28px rgba(228, 154, 182, 0.55);
          animation: cdPulse var(--step-ms, 950ms) ease-in-out both;
        }
        @keyframes cdPulse {
          0% { opacity: 0; transform: scale(0.86); }
          25% { opacity: 1; transform: scale(1); }
          80% { opacity: 1; transform: scale(1.03); }
          100% { opacity: 0.15; transform: scale(1.08); }
        }
        .cd-dots-row {
          display: flex;
          gap: 12px;
          margin-bottom: 42px;
        }
        .cd-dot {
          width: 14px;
          height: 14px;
          border-radius: 999px;
          background: #f4c7d8;
          transition: background 0.25s ease, transform 0.25s ease;
        }
        .cd-dot.is-active {
          background: #e97ba6;
          transform: scale(1.12);
        }
        .cd-sub {
          font-size: 0.72rem;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(185, 130, 152, 0.75);
          text-align: center;
        }
      `}</style>

      <span className="cd-corner-dot tl" aria-hidden="true" />
      <span className="cd-corner-dot tr" aria-hidden="true" />
      <span className="cd-corner-dot bl" aria-hidden="true" />
      <span className="cd-corner-dot br" aria-hidden="true" />

      <div className="cd-digit-wrap">
        <span
          key={currentDigit}
          className="cd-digit"
          style={{ "--step-ms": `${stepMs}ms` }}
        >
          {currentDigit}
        </span>
      </div>

      <div>
        <div className="cd-dots-row" aria-hidden="true">
          {STEPS.map((d, idx) => (
            <span
              key={d}
              className={`cd-dot ${idx === activeDot ? "is-active" : ""}`}
            />
          ))}
        </div>
        <div className="cd-sub">GET READY FOR YOUR SPECIAL DAY</div>
      </div>
    </div>
  );
}
