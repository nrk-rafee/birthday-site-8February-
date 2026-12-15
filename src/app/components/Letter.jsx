"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const PAGE_1_PARAGRAPHS = [
  "আজকের দিনটা একটা সুন্দর মনে করিয়ে দেওয়ার দিন যে তোমাকে আমার জীবনে পেয়ে আমি কতটা ভাগ্যবান।",
  "তুমি শুধু নিজের মতো করে থেকেই চারপাশে এত আনন্দ, উষ্ণতা আর ইতিবাচকতা ছড়িয়ে দাও।",
  "সময়ের সাথে সাথে কত সুন্দর স্মৃতি আর ছোট্ট ছোট্ট মুহূর্ত আমার মনে আলাদা জায়গা করে নিয়েছে।",
  "জীবন আমাদের যেখানেই নিয়ে যাক না কেন, আমি সবসময় সেই মুহূর্তগুলো আগলে রাখব এবং কৃতজ্ঞ থাকব।",
];

const PAGE_2_PARAGRAPHS = [
  "আমি চাই তোমার আজকের দিনটা ভালোবাসা, হাসি, আনন্দ আর তোমাকে হাসায় এমন সবকিছু দিয়ে ভরে উঠুক।",
  "শুভ জন্মদিন, কিউটিপাই। তুমি আমার কাছে সত্যিই ভীষণ স্পেশাল। ❤️",
];

export default function Letter({ onContinue, onNext, onComplete }) {
  // "archery" -> "mail" -> "letter"
  const [stage, setStage] = useState("archery");
  const [letterPage, setLetterPage] = useState(1); // 1 or 2

  // Bow pull & arrow flight state
  const [pullRatio, setPullRatio] = useState(0); // 0..1
  const [isPulling, setIsPulling] = useState(false);
  const [arrowFlight, setArrowFlight] = useState(null);
  const [balloonPopped, setBalloonPopped] = useState(false);
  const [attemptMsg, setAttemptMsg] = useState(
    "তীর টেনে ছেড়ে দিয়ে বেলুনে লাগাও ♡"
  );

  const stageRef = useRef(null);
  const flightRafRef = useRef(null);
  const balloonCenterRef = useRef({ x: 0.72, y: 0.42 });

  useEffect(() => {
    return () => {
      if (flightRafRef.current) cancelAnimationFrame(flightRafRef.current);
    };
  }, []);

  const launchArrow = useCallback(
    (power) => {
      if (arrowFlight || balloonPopped) return;

      const clampedPower = Math.max(0.25, Math.min(1, power));
      const box = stageRef.current?.getBoundingClientRect();
      const w = box?.width || 390;
      const h = box?.height || 680;

      // Aim slightly upward-right toward the balloon
      const aimOffset = (clampedPower - 0.62) * 0.28;
      const startX = w * 0.23;
      const startY = h * 0.73;
      const vx = w * (0.72 + clampedPower * 0.35);
      const vy = -h * (0.48 + clampedPower * 0.34);
      const gravity = h * 0.78;

      const bx = w * balloonCenterRef.current.x;
      const by = h * balloonCenterRef.current.y;
      const hitRadius = Math.min(w, h) * 0.145;

      const tStart = performance.now();
      let didHit = false;

      const tick = (now) => {
        const dt = (now - tStart) / 1000;
        const x = startX + vx * dt;
        const y = startY + vy * dt + 0.5 * gravity * dt * dt + aimOffset * h * dt * 0.4;
        const curVx = vx;
        const curVy = vy + gravity * dt;
        const angleDeg = (Math.atan2(curVy, curVx) * 180) / Math.PI;

        const dist = Math.hypot(x - bx, y - by);
        if (!didHit && dist <= hitRadius) {
          didHit = true;
          setBalloonPopped(true);
          setAttemptMsg("দারুণ! বেলুনে তীর লেগেছে ♡");
          setArrowFlight(null);
          setTimeout(() => {
            setStage("mail");
          }, 520);
          return;
        }

        if (x > w + 60 || y > h + 60 || y < -90 || dt > 1.8) {
          setArrowFlight(null);
          setPullRatio(0);
          setAttemptMsg("আবার চেষ্টা করো! তীর টেনে বেলুনে লাগাও 🎯");
          return;
        }

        setArrowFlight({ x, y, angleDeg });
        flightRafRef.current = requestAnimationFrame(tick);
      };

      setPullRatio(0);
      setArrowFlight({ x: startX, y: startY, angleDeg: -38 });
      flightRafRef.current = requestAnimationFrame(tick);
    },
    [arrowFlight, balloonPopped]
  );

  const updatePullFromPointer = (clientX, clientY) => {
    const box = stageRef.current?.getBoundingClientRect();
    if (!box) return;
    const anchorX = box.left + box.width * 0.22;
    const anchorY = box.top + box.height * 0.74;
    const dist = Math.hypot(anchorX - clientX, clientY - anchorY);
    const ratio = Math.max(0.15, Math.min(1, dist / 130));
    setPullRatio(ratio);
  };

  const handleBowPointerDown = (e) => {
    if (arrowFlight || balloonPopped || stage !== "archery") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsPulling(true);
    setPullRatio(0.45);
  };

  const handleBowPointerMove = (e) => {
    if (!isPulling) return;
    updatePullFromPointer(e.clientX, e.clientY);
  };

  const handleBowPointerUp = () => {
    if (!isPulling) return;
    setIsPulling(false);
    const releasePower = Math.max(0.45, pullRatio);
    launchArrow(releasePower);
  };

  const handleContinueAction = () => {
    if (typeof onContinue === "function") return onContinue();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  const pullBackPx = pullRatio * 34;
  const bowBendPx = pullRatio * 10;

  return (
    <section className="ltr-stage-root" ref={stageRef}>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@400;500;600;700&family=Hind+Siliguri:wght@400;500;600&display=swap");

        .ltr-stage-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 24px 16px 40px;
          background:
            radial-gradient(circle at 22% 14%, rgba(255, 224, 236, 0.85) 0%, transparent 45%),
            radial-gradient(circle at 82% 86%, rgba(252, 212, 228, 0.8) 0%, transparent 48%),
            linear-gradient(165deg, #fff5f8 0%, #fce4ed 52%, #f8d4e3 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          user-select: none;
          -webkit-user-select: none;
        }

        /* Top bunting flags */
        .ltr-bunting {
          position: fixed;
          top: -4px;
          left: -8px;
          display: flex;
          gap: 6px;
          transform: rotate(-16deg);
          transform-origin: top left;
          pointer-events: none;
          z-index: 2;
        }

        .ltr-flag {
          width: 28px;
          height: 36px;
          clip-path: polygon(0 0, 100% 0, 50% 100%);
          opacity: 0.78;
        }

        /* Bottom soft cloud border */
        .ltr-cloud-floor {
          position: fixed;
          left: -10%;
          right: -10%;
          bottom: -18px;
          height: 76px;
          background:
            radial-gradient(circle at 12% 65%, rgba(255, 255, 255, 0.9) 28px, transparent 30px),
            radial-gradient(circle at 30% 55%, rgba(255, 224, 236, 0.92) 34px, transparent 36px),
            radial-gradient(circle at 52% 68%, rgba(255, 255, 255, 0.9) 32px, transparent 34px),
            radial-gradient(circle at 74% 58%, rgba(255, 224, 236, 0.92) 36px, transparent 38px),
            radial-gradient(circle at 90% 66%, rgba(255, 255, 255, 0.9) 28px, transparent 30px);
          pointer-events: none;
          z-index: 1;
        }

        /* Archery & Balloon Stage */
        .ltr-archery-wrap {
          position: relative;
          z-index: 4;
          width: 100%;
          max-width: 460px;
          height: min(76dvh, 660px);
          min-height: 440px;
        }

        .ltr-top-note {
          position: relative;
          z-index: 5;
          text-align: center;
          padding-top: 8px;
        }

        .ltr-small-tag {
          margin: 0 0 6px;
          font-family: "Hind Siliguri", sans-serif;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #b44672;
        }

        .ltr-attempt-banner {
          display: inline-block;
          padding: 7px 16px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.85);
          border: 1px solid rgba(226, 78, 134, 0.28);
          color: #5a2238;
          font-family: "Anek Bangla", "Hind Siliguri", sans-serif;
          font-size: 0.9rem;
          font-weight: 600;
          box-shadow: 0 6px 18px rgba(176, 56, 102, 0.12);
        }

        /* Balloon target on upper-right */
        .ltr-balloon-target {
          position: absolute;
          left: 72%;
          top: 42%;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 6;
          animation: ltrBalloonFloat 2.8s ease-in-out infinite;
        }

        .ltr-balloon-heart-body {
          width: 78px;
          height: 74px;
          border-radius: 50% 50% 46% 46% / 55% 55% 42% 42%;
          background: radial-gradient(circle at 30% 28%, #ff9ec4 0%, #ff3d85 58%, #c9185b 100%);
          box-shadow:
            0 14px 28px rgba(214, 34, 102, 0.32),
            inset -6px -8px 14px rgba(110, 8, 46, 0.25),
            inset 5px 5px 10px rgba(255, 255, 255, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 1.65rem;
        }

        .ltr-balloon-tail {
          width: 1.5px;
          height: 68px;
          background: rgba(168, 56, 98, 0.45);
          margin-top: 2px;
        }

        .ltr-pop-flash {
          position: absolute;
          left: 72%;
          top: 42%;
          width: 120px;
          height: 120px;
          margin-left: -60px;
          margin-top: -60px;
          border-radius: 50%;
          border: 4px solid #ff3d85;
          animation: ltrPopBurst 0.55s ease-out forwards;
          pointer-events: none;
          z-index: 8;
        }

        @keyframes ltrBalloonFloat {
          0%, 100% { transform: translate(-50%, -50%) translateY(0px) rotate(-2.5deg); }
          50% { transform: translate(-50%, -50%) translateY(-10px) rotate(2.5deg); }
        }

        @keyframes ltrPopBurst {
          0% { transform: scale(0.35); opacity: 1; }
          100% { transform: scale(1.65); opacity: 0; }
        }

        /* Interactive Bow & Arrow on lower-left */
        .ltr-bow-launcher {
          position: absolute;
          left: 23%;
          top: 73%;
          transform: translate(-50%, -50%);
          width: 130px;
          height: 130px;
          border: none;
          background: transparent;
          padding: 0;
          cursor: grab;
          touch-action: none;
          z-index: 10;
          -webkit-tap-highlight-color: transparent;
        }

        .ltr-bow-launcher:active {
          cursor: grabbing;
        }

        .ltr-flying-arrow {
          position: fixed;
          left: 0;
          top: 0;
          width: 78px;
          height: 18px;
          pointer-events: none;
          z-index: 25;
          transform-origin: 85% 50%;
        }

        /* "You've Got Mail!" Card matching screenshot 1 */
        .ltr-mail-card {
          position: relative;
          z-index: 5;
          width: min(92vw, 370px);
          border-radius: 28px;
          background: rgba(255, 255, 255, 0.94);
          border: 1.5px solid rgba(255, 194, 218, 0.7);
          box-shadow:
            0 20px 44px rgba(176, 56, 102, 0.14),
            0 4px 14px rgba(176, 56, 102, 0.08);
          padding: 34px 24px 30px;
          text-align: center;
          cursor: pointer;
          animation: ltrCardEnter 0.42s cubic-bezier(0.2, 0.9, 0.3, 1);
        }

        .ltr-mail-badge-circle {
          width: 66px;
          height: 66px;
          margin: 0 auto 18px;
          border-radius: 50%;
          background: #ffe9f1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ff3b82;
          font-size: 1.75rem;
        }

        .ltr-mail-heading {
          margin: 0 0 8px;
          font-family: "Trebuchet MS", system-ui, sans-serif;
          font-size: 1.65rem;
          font-weight: 800;
          color: #241b20;
        }

        .ltr-mail-sub {
          margin: 0 0 24px;
          font-family: "Georgia", serif;
          font-style: italic;
          font-size: 0.94rem;
          color: #8c7a82;
        }

        .ltr-mail-heart-btn {
          width: 48px;
          height: 48px;
          margin: 0 auto;
          border-radius: 50%;
          background: #ff2a78;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          box-shadow: 0 10px 20px rgba(255, 42, 120, 0.32);
          animation: ltrPulseHeart 1.5s ease-in-out infinite;
        }

        @keyframes ltrPulseHeart {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        /* Open Letter Card with Bengali Handwriting Style */
        .ltr-paper-card {
          position: relative;
          z-index: 5;
          width: min(92vw, 390px);
          border-radius: 26px;
          background: rgba(255, 255, 255, 0.95);
          border: 1.5px solid rgba(255, 194, 218, 0.75);
          box-shadow: 0 20px 46px rgba(176, 56, 102, 0.14);
          padding: 24px 22px 24px;
          box-sizing: border-box;
          animation: ltrCardEnter 0.42s cubic-bezier(0.2, 0.9, 0.3, 1);
        }

        .ltr-top-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 18px;
        }

        .ltr-page-pill {
          padding: 4px 12px;
          border-radius: 999px;
          background: #ffeaf2;
          color: #ff3b82;
          font-family: "Anek Bangla", sans-serif;
          font-size: 0.78rem;
          font-weight: 600;
        }

        .ltr-for-cutie {
          font-family: "Anek Bangla", "Hind Siliguri", cursive, sans-serif;
          font-size: 1.05rem;
          font-weight: 700;
          font-style: italic;
          color: #ff2a78;
        }

        .ltr-handwriting-title {
          margin: 0 0 16px;
          font-family: "Anek Bangla", "Hind Siliguri", cursive, sans-serif;
          font-size: 1.65rem;
          font-weight: 700;
          font-style: italic;
          color: #261e22;
          line-height: 1.3;
        }

        .ltr-handwriting-body {
          font-family: "Anek Bangla", "Hind Siliguri", cursive, sans-serif;
          font-style: italic;
          font-weight: 500;
          font-size: 1.04rem;
          line-height: 1.72;
          color: #463c41;
          letter-spacing: 0.01em;
        }

        .ltr-handwriting-body p {
          margin: 0 0 12px;
        }

        .ltr-sign-box {
          margin-top: 16px;
          padding: 18px 14px;
          border-radius: 16px;
          background: #fff7fa;
          text-align: center;
        }

        .ltr-sign-main {
          margin: 0 0 4px;
          font-family: "Anek Bangla", "Hind Siliguri", cursive, sans-serif;
          font-style: italic;
          font-weight: 700;
          font-size: 1.5rem;
          color: #ff2474;
        }

        .ltr-sign-sub {
          margin: 0;
          font-family: "Anek Bangla", "Hind Siliguri", cursive, sans-serif;
          font-style: italic;
          font-size: 1.02rem;
          color: #6b5b63;
        }

        .ltr-nav-row {
          margin-top: 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .ltr-back-link {
          border: none;
          background: transparent;
          padding: 6px 4px;
          font-family: "Anek Bangla", "Hind Siliguri", sans-serif;
          font-size: 0.92rem;
          font-weight: 600;
          color: #8b7b82;
          cursor: pointer;
        }

        .ltr-pink-action-btn {
          margin-left: auto;
          border: none;
          border-radius: 999px;
          padding: 10px 22px;
          background: #ff8fb8;
          color: #ffffff;
          font-family: "Anek Bangla", "Hind Siliguri", sans-serif;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 8px 18px rgba(255, 72, 138, 0.25);
          transition: transform 0.18s ease, background 0.18s ease;
        }

        .ltr-pink-action-btn:hover {
          background: #ff69a1;
          transform: translateY(-1px);
        }

        @keyframes ltrCardEnter {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      {/* Top Bunting Flags */}
      <div className="ltr-bunting" aria-hidden="true">
        {["#f9a8c9", "#fbc2d8", "#f48fb1", "#f8bbd0", "#f48fb1", "#fbc2d8"].map(
          (col, idx) => (
            <span key={idx} className="ltr-flag" style={{ background: col }} />
          )
        )}
      </div>

      {/* Stage 1: Bow & Arrow + Balloon */}
      {stage === "archery" && (
        <div className="ltr-archery-wrap">
          <div className="ltr-top-note">
            <p className="ltr-small-tag">একটি ছোট্ট সারপ্রাইজ</p>
            <span className="ltr-attempt-banner">{attemptMsg}</span>
          </div>

          {!balloonPopped && (
            <div className="ltr-balloon-target" aria-hidden="true">
              <div className="ltr-balloon-heart-body">♥</div>
              <div className="ltr-balloon-tail" />
            </div>
          )}

          {balloonPopped && <div className="ltr-pop-flash" aria-hidden="true" />}

          <button
            type="button"
            className="ltr-bow-launcher"
            onPointerDown={handleBowPointerDown}
            onPointerMove={handleBowPointerMove}
            onPointerUp={handleBowPointerUp}
            onPointerCancel={handleBowPointerUp}
            aria-label="Pull and release arrow to pop the balloon"
          >
            <svg viewBox="0 0 140 140" width="130" height="130">
              {/* Bow limbs */}
              <path
                d={`M 26 26 Q ${58 + bowBendPx} 70 26 114`}
                fill="none"
                stroke="#6d3524"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Bowstring pulled back */}
              <line
                x1="26"
                y1="26"
                x2={26 - pullBackPx}
                y2="70"
                stroke="#d66c96"
                strokeWidth="1.8"
              />
              <line
                x1="26"
                y1="114"
                x2={26 - pullBackPx}
                y2="70"
                stroke="#d66c96"
                strokeWidth="1.8"
              />
              {/* Loaded Arrow */}
              {!arrowFlight && !balloonPopped && (
                <g transform={`translate(${-pullBackPx}, 0) rotate(-36 42 70)`}>
                  <line
                    x1="16"
                    y1="70"
                    x2="86"
                    y2="70"
                    stroke="#59291c"
                    strokeWidth="2.8"
                  />
                  <polygon points="86,65 98,70 86,75" fill="#e63973" />
                  <polygon points="16,70 24,65 21,70 24,75" fill="#ff9ebb" />
                </g>
              )}
            </svg>
          </button>

          {arrowFlight && (
            <div
              className="ltr-flying-arrow"
              style={{
                transform: `translate3d(${arrowFlight.x - 55}px, ${arrowFlight.y - 9}px, 0) rotate(${arrowFlight.angleDeg}deg)`,
              }}
            >
              <svg viewBox="0 0 80 20" width="80" height="20">
                <line x1="6" y1="10" x2="66" y2="10" stroke="#59291c" strokeWidth="3" />
                <polygon points="66,5 78,10 66,15" fill="#e63973" />
                <polygon points="6,10 15,5 12,10 15,15" fill="#ff9ebb" />
              </svg>
            </div>
          )}
        </div>
      )}

      {/* Stage 2: "You've Got Mail!" Card */}
      {stage === "mail" && (
        <div
          className="ltr-mail-card"
          onClick={() => {
            setLetterPage(1);
            setStage("letter");
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setLetterPage(1);
              setStage("letter");
            }
          }}
        >
          <div className="ltr-mail-badge-circle" aria-hidden="true">
            ✉
          </div>
          <h2 className="ltr-mail-heading">You&apos;ve Got Mail! 🎀</h2>
          <p className="ltr-mail-sub">Tap to open your special letter</p>
          <div className="ltr-mail-heart-btn" aria-hidden="true">
            ♥
          </div>
        </div>
      )}

      {/* Stage 3: Open Letter in Bengali Handwriting Style */}
      {stage === "letter" && (
        <article className="ltr-paper-card">
          <div className="ltr-top-meta">
            <span className="ltr-page-pill">Page {letterPage} of 2</span>
            <span className="ltr-for-cutie">আমার কিউটির জন্য</span>
          </div>

          {letterPage === 1 ? (
            <>
              <h3 className="ltr-handwriting-title">
                happy birthday My Dear Cutiepie 🎂
              </h3>
              <div className="ltr-handwriting-body">
                {PAGE_1_PARAGRAPHS.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div className="ltr-nav-row">
                <button
                  type="button"
                  className="ltr-pink-action-btn"
                  onClick={() => setLetterPage(2)}
                >
                  Read More &gt;
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="ltr-handwriting-body">
                {PAGE_2_PARAGRAPHS.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>

              <div className="ltr-sign-box">
                <p className="ltr-sign-main">many many happy returns of the day cuty.।</p>
                <p className="ltr-sign-sub"> Forever My Favourite, No Matter What. ♡ </p>
              </div>

              <div className="ltr-nav-row">
                <button
                  type="button"
                  className="ltr-back-link"
                  onClick={() => setLetterPage(1)}
                >
                  &lt; Back
                </button>
                <button
                  type="button"
                  className="ltr-pink-action-btn"
                  onClick={handleContinueAction}
                >
                  Continue -&gt;
                </button>
              </div>
            </>
          )}
        </article>
      )}

      <div className="ltr-cloud-floor" aria-hidden="true" />
    </section>
  );
}
