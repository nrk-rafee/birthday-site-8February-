"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const PAGE_1_LINES = [
  "Today is a beautiful reminder of how lucky I am to have someone as amazing as you in my life.",
  "You bring so much happiness, warmth, and positivity just by being yourself.",
  "Over time, so many wonderful memories and little moments have found a special place in my heart.",
  "No matter where life takes us, I will always cherish those moments and be grateful for",
];

const PAGE_2_LINES = [
  "I hope your day is filled with love, laughter, happiness, and everything that makes you smile.",
  "Happy Birthday, Cutiepie. You are truly special to me. ❤️",
];

function TypewriterParagraphs({ lines, speed = 24, startDelay = 120 }) {
  const [typedCount, setTypedCount] = useState(0);
  const fullText = lines.join("\n");

  useEffect(() => {
    setTypedCount(0);
    let intervalId = null;

    const timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        setTypedCount((prev) => {
          if (prev >= fullText.length) {
            clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [fullText, speed, startDelay]);

  const visibleSlice = fullText.slice(0, typedCount);
  const visibleLines = visibleSlice.split("\n");
  const isTyping = typedCount < fullText.length;

  return (
    <div className="ltr-typewriter-body">
      {lines.map((originalLine, idx) => {
        const currentText = visibleLines[idx] ?? "";
        const isActiveLine =
          isTyping &&
          (idx === visibleLines.length - 1 ||
            (idx < lines.length - 1 &&
              visibleLines[idx + 1] === undefined &&
              currentText.length > 0));

        if (!currentText && idx > visibleLines.length - 1) {
          return <p key={idx} className="ltr-line-placeholder" aria-hidden="true" />;
        }

        return (
          <p key={idx}>
            {currentText}
            {isActiveLine && <span className="ltr-caret">|</span>}
          </p>
        );
      })}
    </div>
  );
}

export default function Letter({ onContinue, onNext, onComplete }) {
  // "archery" -> "mail" -> "letter"
  const [stage, setStage] = useState("archery");
  const [letterPage, setLetterPage] = useState(1);

  // Bow pull & true aimed arrow flight state
  const [pullRatio, setPullRatio] = useState(0); // 0..1
  const [aimAngleDeg, setAimAngleDeg] = useState(-34);
  const [isPulling, setIsPulling] = useState(false);
  const [arrowFlight, setArrowFlight] = useState(null);
  const [balloonPopped, setBalloonPopped] = useState(false);
  const [attemptMsg, setAttemptMsg] = useState(
    "Pull & release to aim at the balloon ♡"
  );

  const stageRef = useRef(null);
  const flightRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (flightRafRef.current) cancelAnimationFrame(flightRafRef.current);
    };
  }, []);

  const launchAimedArrow = useCallback(
    (power, angleDeg) => {
      if (arrowFlight || balloonPopped) return;

      const box = stageRef.current?.getBoundingClientRect();
      const w = box?.width || 390;
      const h = box?.height || 680;

      // Anchor matches the lower-left marked bow position
      const startX = w * 0.21;
      const startY = h * 0.77;

      // True direction from aimAngleDeg (negative angle points upward-right)
      const rad = (angleDeg * Math.PI) / 180;
      const speed = Math.min(w, h) * (1.05 + power * 0.68);
      const vx = Math.cos(rad) * speed;
      const vy = Math.sin(rad) * speed;
      const gravity = h * 0.42;

      // Balloon target box (matches rendered position at left: 72%, top: 43%)
      const bx = w * 0.72;
      const by = h * 0.43;
      const hitRadius = Math.min(w, h) * 0.085;

      const tStart = performance.now();

      const tick = (now) => {
        const dt = (now - tStart) / 1000;
        const x = startX + vx * dt;
        const y = startY + vy * dt + 0.5 * gravity * dt * dt;
        const curVx = vx;
        const curVy = vy + gravity * dt;
        const currentAngle = (Math.atan2(curVy, curVx) * 180) / Math.PI;

        // Check actual collision with the balloon center
        const dist = Math.hypot(x - bx, y - by);
        if (dist <= hitRadius) {
          setBalloonPopped(true);
          setAttemptMsg("Direct hit! ♡");
          setArrowFlight(null);
          setTimeout(() => {
            setStage("mail");
          }, 520);
          return;
        }

        // Missed or left screen bounds -> reset arrow for another try
        if (x > w + 70 || x < -70 || y > h + 70 || y < -90 || dt > 1.8) {
          setArrowFlight(null);
          setPullRatio(0);
          setAttemptMsg("Missed! Aim at the balloon and try again ♡");
          return;
        }

        setArrowFlight({ x, y, angleDeg: currentAngle });
        flightRafRef.current = requestAnimationFrame(tick);
      };

      setPullRatio(0);
      setArrowFlight({ x: startX, y: startY, angleDeg });
      flightRafRef.current = requestAnimationFrame(tick);
    },
    [arrowFlight, balloonPopped]
  );

  const updateAimFromPointer = (clientX, clientY) => {
    const box = stageRef.current?.getBoundingClientRect();
    if (!box) return;
    const anchorX = box.left + box.width * 0.21;
    const anchorY = box.top + box.height * 0.77;

    // Pulling back from anchor gives forward aim vector (anchor - pointer)
    const dx = anchorX - clientX;
    const dy = anchorY - clientY;
    const pullDist = Math.hypot(dx, dy);

    if (pullDist > 6) {
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      setAimAngleDeg(deg);
    }

    const ratio = Math.max(0.2, Math.min(1, pullDist / 120));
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
    updateAimFromPointer(e.clientX, e.clientY);
  };

  const handleBowPointerUp = () => {
    if (!isPulling) return;
    setIsPulling(false);
    const power = Math.max(0.42, pullRatio);
    launchAimedArrow(power, aimAngleDeg);
  };

  const handleContinueAction = () => {
    if (typeof onContinue === "function") return onContinue();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  const pullBackPx = pullRatio * 28;
  const bowBendPx = pullRatio * 9;

  return (
    <section className="ltr-stage-root" ref={stageRef}>
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Patrick+Hand&display=swap");

        .ltr-stage-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 20px 16px 36px;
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

        /* Top-left bunting flags */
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

        /* Bottom soft cloud floor */
        .ltr-cloud-floor {
          position: fixed;
          left: -10%;
          right: -10%;
          bottom: -18px;
          height: 76px;
          background:
            radial-gradient(circle at 12% 65%, rgba(255, 255, 255, 0.92) 28px, transparent 30px),
            radial-gradient(circle at 30% 55%, rgba(255, 224, 236, 0.92) 34px, transparent 36px),
            radial-gradient(circle at 52% 68%, rgba(255, 255, 255, 0.92) 32px, transparent 34px),
            radial-gradient(circle at 74% 58%, rgba(255, 224, 236, 0.92) 36px, transparent 38px),
            radial-gradient(circle at 90% 66%, rgba(255, 255, 255, 0.92) 28px, transparent 30px);
          pointer-events: none;
          z-index: 1;
        }

        .ltr-archery-wrap {
          position: relative;
          z-index: 4;
          width: 100%;
          max-width: 460px;
          height: min(78dvh, 680px);
          min-height: 460px;
        }

        .ltr-top-note {
          position: relative;
          z-index: 5;
          text-align: center;
          padding-top: 6px;
        }

        .ltr-small-tag {
          margin: 0 0 6px;
          font-family: "Georgia", serif;
          font-size: 0.76rem;
          letter-spacing: 0.08em;
          color: #b44672;
        }

        .ltr-attempt-banner {
          display: inline-block;
          padding: 6px 16px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid rgba(226, 78, 134, 0.25);
          color: #5a2238;
          font-family: "Georgia", serif;
          font-size: 0.85rem;
          box-shadow: 0 6px 18px rgba(176, 56, 102, 0.1);
        }

        /* Balloon target on right side */
        .ltr-balloon-target {
          position: absolute;
          left: 72%;
          top: 43%;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 6;
          animation: ltrBalloonFloat 2.8s ease-in-out infinite;
        }

        .ltr-balloon-orb {
          width: 76px;
          height: 76px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 28%, #ff9ec4 0%, #ff3d85 58%, #c9185b 100%);
          box-shadow:
            0 14px 28px rgba(214, 34, 102, 0.28),
            inset -6px -8px 14px rgba(110, 8, 46, 0.22),
            inset 5px 5px 10px rgba(255, 255, 255, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 1.55rem;
        }

        .ltr-balloon-tail {
          width: 1.5px;
          height: 82px;
          background: rgba(168, 56, 98, 0.4);
          margin-top: 2px;
        }

        .ltr-pop-flash {
          position: absolute;
          left: 72%;
          top: 43%;
          width: 120px;
          height: 120px;
          margin-left: -60px;
          margin-top: -60px;
          border-radius: 50%;
          border: 4px solid #ff3d85;
          animation: ltrPopBurst 0.52s ease-out forwards;
          pointer-events: none;
          z-index: 8;
        }

        @keyframes ltrBalloonFloat {
          0%, 100% { transform: translate(-50%, -50%) translateY(0px) rotate(-2deg); }
          50% { transform: translate(-50%, -50%) translateY(-9px) rotate(2deg); }
        }

        @keyframes ltrPopBurst {
          0% { transform: scale(0.35); opacity: 1; }
          100% { transform: scale(1.65); opacity: 0; }
        }

        /* Bow positioned in the lower-left marked area */
        .ltr-bow-launcher {
          position: absolute;
          left: 21%;
          top: 77%;
          transform: translate(-50%, -50%);
          width: 124px;
          height: 124px;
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
          background: rgba(255, 255, 255, 0.95);
          border: 1.5px solid rgba(255, 194, 218, 0.75);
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

        /* Open Letter Card with English Handwriting & Typewriter Effect */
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
          font-family: "Patrick Hand", "Caveat", cursive;
          font-size: 0.95rem;
        }

        .ltr-for-cutie {
          font-family: "Caveat", cursive;
          font-size: 1.45rem;
          font-weight: 700;
          color: #ff2a78;
        }

        .ltr-handwriting-title {
          margin: 0 0 16px;
          font-family: "Caveat", cursive;
          font-size: 2.15rem;
          font-weight: 700;
          color: #261e22;
          line-height: 1.2;
        }

        .ltr-typewriter-body {
          font-family: "Patrick Hand", "Caveat", cursive;
          font-size: 1.24rem;
          line-height: 1.52;
          color: #463c41;
        }

        .ltr-typewriter-body p {
          margin: 0 0 12px;
          min-height: 1.5em;
        }

        .ltr-line-placeholder {
          opacity: 0;
        }

        .ltr-caret {
          display: inline-block;
          margin-left: 2px;
          color: #ff2a78;
          font-weight: 700;
          animation: ltrBlink 0.75s step-end infinite;
        }

        @keyframes ltrBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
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
          font-family: "Caveat", cursive;
          font-weight: 700;
          font-size: 2rem;
          color: #ff2474;
        }

        .ltr-sign-sub {
          margin: 0;
          font-family: "Caveat", cursive;
          font-size: 1.38rem;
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
          font-family: "Patrick Hand", "Caveat", cursive;
          font-size: 1.15rem;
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
          font-family: "Patrick Hand", "Caveat", cursive;
          font-size: 1.15rem;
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
            <p className="ltr-small-tag">A LITTLE SOMETHING, FOR YOU</p>
            <span className="ltr-attempt-banner">{attemptMsg}</span>
          </div>

          {!balloonPopped && (
            <div className="ltr-balloon-target" aria-hidden="true">
              <div className="ltr-balloon-orb">♥</div>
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
            aria-label="Pull and release arrow to aim at the balloon"
          >
            <svg viewBox="0 0 140 140" width="124" height="124">
              <g transform={`rotate(${aimAngleDeg} 52 70)`}>
                {/* Wooden Bow */}
                <path
                  d={`M 26 24 Q ${56 + bowBendPx} 70 26 116`}
                  fill="none"
                  stroke="#6d3524"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                {/* Pulled Bowstring */}
                <line
                  x1="26"
                  y1="24"
                  x2={26 - pullBackPx}
                  y2="70"
                  stroke="#d66c96"
                  strokeWidth="1.8"
                />
                <line
                  x1="26"
                  y1="116"
                  x2={26 - pullBackPx}
                  y2="70"
                  stroke="#d66c96"
                  strokeWidth="1.8"
                />
                {/* Aimed Arrow */}
                {!arrowFlight && !balloonPopped && (
                  <g transform={`translate(${-pullBackPx}, 0)`}>
                    <line
                      x1="18"
                      y1="70"
                      x2="92"
                      y2="70"
                      stroke="#59291c"
                      strokeWidth="2.8"
                    />
                    <polygon points="92,65 105,70 92,75" fill="#e63973" />
                    <polygon points="18,70 27,65 24,70 27,75" fill="#ff9ebb" />
                  </g>
                )}
              </g>
            </svg>
          </button>

          {arrowFlight && (
            <div
              className="ltr-flying-arrow"
              style={{
                transform: `translate3d(${arrowFlight.x - 58}px, ${arrowFlight.y - 9}px, 0) rotate(${arrowFlight.angleDeg}deg)`,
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

      {/* Stage 3: Open Letter in English Handwriting with Typewriter Animation */}
      {stage === "letter" && (
        <article className="ltr-paper-card">
          <div className="ltr-top-meta">
            <span className="ltr-page-pill">Page {letterPage} of 2</span>
            <span className="ltr-for-cutie">For My Cutie</span>
          </div>

          {letterPage === 1 ? (
            <>
              <h3 className="ltr-handwriting-title">
                Happy Birthday, Cutie 🎂
              </h3>
              <TypewriterParagraphs key="page-1" lines={PAGE_1_LINES} speed={22} />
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
              <TypewriterParagraphs key="page-2" lines={PAGE_2_LINES} speed={24} />

              <div className="ltr-sign-box">
                <p className="ltr-sign-main">Many Many Happy Returns of the Day, Cutie! 💗</p>
                <p className="ltr-sign-sub">Forever My Favourite, No Matter What. ♡ </p>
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
