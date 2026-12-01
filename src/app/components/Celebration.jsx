
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import confetti from "canvas-confetti";

function Candle({ index, blownOut }) {
  return (
    <div className="candle">
      <div className="candle-flame-wrap">
        <AnimatePresence>
          {!blownOut && (
            <motion.div
              className="flame"
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [1, 0.8, 1],
                scale: [1, 1.12, 0.95, 1],
                rotate: [-5, 5, -4, 0],
              }}
              exit={{ opacity: 0, scale: 0.2, y: -12 }}
              transition={{
                duration: 0.45 + index * 0.1,
                repeat: Infinity,
              }}
            />
          )}
        </AnimatePresence>
      </div>

      <div
        className="candle-stick"
        style={{
          background:
            index % 2 === 0
              ? "repeating-linear-gradient(135deg,#fff4ce 0px,#fff4ce 5px,#f4a4be 5px,#f4a4be 9px)"
              : "repeating-linear-gradient(135deg,#fff4ce 0px,#fff4ce 5px,#a9c8ff 5px,#a9c8ff 9px)",
        }}
      />
    </div>
  );
}

function CakeArtwork({ blownOut }) {
  return (
    <div className="cake-artwork">
      {/* CANDLES */}
      <div className="candles">
        {[0, 1, 2, 3, 4].map((i) => (
          <Candle key={i} index={i} blownOut={blownOut} />
        ))}
      </div>

      {/* CAKE TOP */}
      <div className="cake-top">
        <div className="cake-top-shine" />

        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="cake-berry"
            style={{
              left: `${9 + i * 10}%`,
              top: i % 2 === 0 ? "30%" : "43%",
            }}
          />
        ))}

        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="cake-decoration"
            style={{
              left: `${15 + i * 14}%`,
              top: i % 2 === 0 ? "15%" : "53%",
            }}
          >
            ✿
          </div>
        ))}
      </div>

      {/* TOP FROSTING */}
      <div className="cake-frosting">
        <div className="drip drip-one" />
        <div className="drip drip-two" />
        <div className="drip drip-three" />
        <div className="drip drip-four" />
        <div className="drip drip-five" />
      </div>

      {/* CAKE BODY */}
      <div className="cake-body">
        <div className="cake-layer-line" />
        <div className="cake-cream-line" />
        <div className="cake-layer-line second" />

        <div className="cake-sprinkles">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              style={{
                left: `${5 + i * 8}%`,
                top: `${20 + (i % 3) * 24}%`,
                transform: `rotate(${i * 35}deg)`,
              }}
            />
          ))}
        </div>
      </div>

      {/* BOTTOM CAKE */}
      <div className="cake-bottom">
        <div className="cake-bottom-cream" />
      </div>

      {/* CAKE PLATE */}
      <div className="cake-plate">
        <div />
      </div>
    </div>
  );
}

function BirthdayFan({ active }) {
  return (
    <div className="fan-visual">
      <div className="fan-neck" />

      <div className="fan-head">
        <motion.div
          className="fan-blades"
          animate={{
            rotate: active ? 1440 : 0,
          }}
          transition={{
            duration: active ? 0.9 : 0,
            ease: "linear",
            repeat: active ? Infinity : 0,
          }}
        >
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="fan-blade"
              style={{ transform: `rotate(${i * 90}deg)` }}
            />
          ))}
        </motion.div>

        <div className="fan-center" />
      </div>

      <div className="fan-base" />
    </div>
  );
}

export default function Celebration({ onNext }) {
  const [stage, setStage] = useState("candles");
  const [fanActive, setFanActive] = useState(false);
  const [blownOut, setBlownOut] = useState(false);
  const [cutProgress, setCutProgress] = useState(0);
  const [cut, setCut] = useState(false);
  const [slicePath, setSlicePath] = useState("");

  const cakeRef = useRef(null);
  const pointsRef = useRef([]);
  const blowingTimer = useRef(null);

  useEffect(() => {
    return () => clearTimeout(blowingTimer.current);
  }, []);

  // FAN BUTTON
  const useFan = () => {
    if (stage !== "candles" || fanActive) return;

    setFanActive(true);

    blowingTimer.current = setTimeout(() => {
      setBlownOut(true);

      setTimeout(() => {
        setFanActive(false);
        setStage("cutting");
      }, 900);
    }, 1800);
  };

  // POINTER POSITION
  const getPoint = (event) => {
    const rect = cakeRef.current.getBoundingClientRect();

    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
  };

  const makePath = (points) => {
    if (!points.length) return "";

    return points
      .map((point, i) =>
        `${i === 0 ? "M" : "L"} ${point.x} ${point.y}`
      )
      .join(" ");
  };

  // START CUTTING
  const handlePointerDown = (event) => {
    if (stage !== "cutting" || cut) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const point = getPoint(event);

    pointsRef.current = [point];
    setSlicePath(makePath([point]));
    setCutProgress(0);
  };

  // DRAG KNIFE
  const handlePointerMove = (event) => {
    if (!pointsRef.current.length || cut) return;

    const point = getPoint(event);
    const points = [...pointsRef.current, point];

    pointsRef.current = points;

    setSlicePath(makePath(points));

    const first = points[0];
    const last = points[points.length - 1];

    const distance = Math.hypot(
      last.x - first.x,
      last.y - first.y
    );

    setCutProgress(
      Math.min(100, Math.round((distance / 65) * 100))
    );
  };

  // FINISH CUT
  const handlePointerUp = () => {
    if (!pointsRef.current.length || cut) return;

    const points = pointsRef.current;
    const first = points[0];
    const last = points[points.length - 1];

    const distance = Math.hypot(
      last.x - first.x,
      last.y - first.y
    );

    pointsRef.current = [];

    if (distance > 25) {
      setCutProgress(100);
      setCut(true);

      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 90,
          origin: { y: 0.6 },
          colors: ["#ff69a9", "#ffc1d9", "#fff0a8", "#ffffff"],
        });
      }, 300);
    } else {
      setSlicePath("");
      setCutProgress(0);
    }
  };

  return (
    <motion.main
      className="birthday-cake-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7 }}
    >
      {/* BACKGROUND HEARTS */}
      <div className="cake-heart heart-a">♡</div>
      <div className="cake-heart heart-b">♡</div>
      <div className="cake-heart heart-c">♥</div>
      <div className="cake-heart heart-d">♡</div>

      {/* MAIN WINDOW */}
      <div className="cake-window">

        {/* HEADER */}
        <div className="cake-header">
          <div className="window-squares">
            <span />
            <span />
            <span />
          </div>

          <span className="header-name">
            CAKE.EXE
          </span>
        </div>

        {/* WINDOW BODY */}
        <div className="cake-content">

          {/* CORNER SCREWS */}
          <div className="corner-screw top-left" />
          <div className="corner-screw top-right" />
          <div className="corner-screw bottom-left" />
          <div className="corner-screw bottom-right" />

          <AnimatePresence mode="wait">

            {/* CANDLE STAGE */}
            {stage === "candles" && (
              <motion.div
                key="candles"
                className="cake-stage"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
              >
                <h2 className="cake-title">
                  Make a Birthday Wish! ✨
                </h2>

                <div className="fan-section">
                  <BirthdayFan active={fanActive} />

                  <motion.button
                    type="button"
                    className="fan-button"
                    onClick={useFan}
                    disabled={fanActive}
                    whileTap={{ scale: 0.92 }}
                    animate={{
                      opacity: blownOut ? 0 : 1,
                    }}
                  >
                    <span>❄</span>
                    {fanActive ? "BLOWING..." : "USE THE FAN"}
                  </motion.button>

                  <p className="fan-instruction">
                    Press the button to use the fan
                  </p>
                </div>

                {/* WIND */}
                <AnimatePresence>
                  {fanActive && (
                    <motion.div
                      className="wind-effect"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {[0, 1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          className="wind-line"
                          animate={{
                            x: [-60, 150],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 0.65,
                            repeat: Infinity,
                            delay: i * 0.14,
                          }}
                          style={{ top: `${i * 20 + 10}%` }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="cake-display">
                  <CakeArtwork blownOut={blownOut} />
                </div>

                <p className="cake-bottom-text">
                  {fanActive
                    ? "Blowing out your birthday candles... 💨"
                    : "Make a wish and let the magic begin! 💗"}
                </p>
              </motion.div>
            )}

            {/* CAKE CUTTING STAGE */}
            {stage === "cutting" && (
              <motion.div
                key="cutting"
                className="cake-stage cutting-stage"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.55 }}
              >
                <h2 className="cake-title">
                  {cut
                    ? "Happy Birthday, My Girl! 💗"
                    : "Swipe to Cut the Cake! 🎂"}
                </h2>

                <p className="cut-instruction">
                  {cut
                    ? "Your birthday cake is ready! ✨"
                    : "Drag your finger/cursor inside box to slice"}
                </p>

                {/* INTERACTIVE CAKE */}
                <div
                  ref={cakeRef}
                  className={`cutting-canvas ${cut ? "is-cut" : ""}`}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                >
                  {/* CAKE BEFORE CUT */}
                  {!cut && (
                    <div className="single-cake">
                      <CakeArtwork blownOut={true} />
                    </div>
                  )}

                  {/* TWO CAKE PIECES AFTER CUT */}
                  {cut && (
                    <>
                      <motion.div
                        className="cake-piece cake-piece-left"
                        initial={{
                          x: 0,
                          y: 0,
                          rotate: 0,
                        }}
                        animate={{
                          x: -32,
                          y: 55,
                          rotate: -12,
                        }}
                        transition={{
                          duration: 1.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <CakeArtwork blownOut={true} />
                      </motion.div>

                      <motion.div
                        className="cake-piece cake-piece-right"
                        initial={{
                          x: 0,
                          y: 0,
                          rotate: 0,
                        }}
                        animate={{
                          x: 32,
                          y: 25,
                          rotate: 9,
                        }}
                        transition={{
                          duration: 1.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <CakeArtwork blownOut={true} />
                      </motion.div>
                    </>
                  )}

                  {/* SLICE TRAIL */}
                  {!cut && slicePath && (
                    <svg
                      className="slice-svg"
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                    >
                      <path
                        d={slicePath}
                        fill="none"
                        stroke="rgba(255,255,255,.9)"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={slicePath}
                        fill="none"
                        stroke="#f05c9c"
                        strokeWidth=".65"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </div>

                {/* CUT PROGRESS */}
                {!cut && (
                  <div className="cut-progress-section">
                    <div className="cut-progress-track">
                      <motion.div
                        className="cut-progress-fill"
                        animate={{ width: `${cutProgress}%` }}
                      />
                    </div>

                    <p className="cut-progress-text">
                      {cutProgress > 0
                        ? `CUTTING... ${cutProgress}%`
                        : "READY TO SLICE ✨"}
                    </p>
                  </div>
                )}

                {cut && (
                  <motion.button
                    type="button"
                    className="next-cake-button"
                    onClick={onNext}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1 }}
                    whileTap={{ scale: 0.94 }}
                  >
                    NEXT <span>➜</span>
                  </motion.button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style jsx>{`
        .birthday-cake-page {
          min-height: 100dvh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px 12px;
          overflow: hidden;
          position: relative;
          background:
            radial-gradient(circle at 15% 20%, #fff0f5, transparent 48%),
            linear-gradient(135deg, #fce2eb, #f9d8c9 55%, #f3d9ed);
          font-family: monospace;
        }

        .cake-heart {
          position: absolute;
          color: #f3a6c5;
          opacity: .5;
          pointer-events: none;
          animation: heartFloat 4s ease-in-out infinite;
        }

        .heart-a { top: 8%; left: 5%; font-size: 43px; }
        .heart-b { top: 17%; right: 10%; font-size: 25px; animation-delay: 1s; }
        .heart-c { bottom: 20%; left: 12%; font-size: 22px; animation-delay: 2s; }
        .heart-d { bottom: 8%; right: 5%; font-size: 48px; animation-delay: .5s; }

        @keyframes heartFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-13px); }
        }

        .cake-window {
          position: relative;
          z-index: 2;
          width: min(100%, 560px);
          height: min(78dvh, 760px);
          min-height: 480px;
          display: flex;
          flex-direction: column;
          border: 4px solid #42142e;
          border-radius: 9px;
          background: #fffaf1;
          box-shadow: 8px 10px 0 #42142e, 0 25px 60px rgba(80,20,50,.15);
          overflow: hidden;
        }

        .cake-header {
          height: 60px;
          min-height: 60px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 19px;
          background: #f451a0;
          border-bottom: 4px solid #42142e;
        }

        .window-squares {
          display: flex;
          gap: 9px;
        }

        .window-squares span {
          width: 19px;
          height: 19px;
          border: 2px solid #42142e;
          background: #ffd6e7;
        }

        .header-name {
          color: #42142e;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .cake-content {
          position: relative;
          flex: 1;
          min-height: 0;
          overflow: hidden;
          background: #fffaf1;
        }

        .corner-screw {
          position: absolute;
          z-index: 10;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 1px solid #777;
          background: #e5e5e5;
        }

        .top-left { top: 12px; left: 12px; }
        .top-right { top: 12px; right: 12px; }
        .bottom-left { bottom: 12px; left: 12px; }
        .bottom-right { bottom: 12px; right: 12px; }

        .cake-stage {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          flex-direction: column;
          justify-content: center;
          padding: 24px 12px;
          overflow: hidden;
        }

        .cake-title {
          position: relative;
          z-index: 5;
          color: #e75a9b;
          font-size: clamp(19px, 4.5vw, 29px);
          font-weight: 900;
          text-align: center;
          line-height: 1.3;
          text-shadow: 1px 2px 0 rgba(100,30,60,.12);
          margin-bottom: 12px;
        }

        .fan-section {
          height: 130px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 6;
        }

        .fan-visual {
          position: relative;
          height: 73px;
          width: 76px;
          display: flex;
          justify-content: center;
        }

        .fan-head {
          position: absolute;
          top: 0;
          width: 62px;
          height: 62px;
          border: 4px solid #8c4971;
          border-radius: 50%;
          background: #ffe4ef;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          box-shadow: 0 3px 8px #dca1bd;
        }

        .fan-blades {
          position: absolute;
          width: 42px;
          height: 42px;
        }

        .fan-blade {
          position: absolute;
          top: 0;
          left: 15px;
          width: 12px;
          height: 21px;
          background: linear-gradient(180deg,#ed6ba7,#a94e91);
          border-radius: 80% 80% 25% 25%;
          transform-origin: center 21px;
        }

        .fan-center {
          z-index: 2;
          width: 13px;
          height: 13px;
          background: #fff0f5;
          border: 3px solid #a94e91;
          border-radius: 50%;
        }

        .fan-neck {
          position: absolute;
          top: 58px;
          width: 9px;
          height: 15px;
          background: #a94e91;
        }

        .fan-base {
          position: absolute;
          bottom: 0;
          width: 42px;
          height: 8px;
          background: #a94e91;
          border-radius: 50%;
        }

        .fan-button {
          margin-top: 5px;
          padding: 9px 22px;
          color: white;
          background: #f451a0;
          border: 2px solid #42142e;
          border-radius: 8px;
          box-shadow: 3px 4px 0 #42142e;
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 1px;
        }

        .fan-button:disabled {
          opacity: .8;
        }

        .fan-button span {
          margin-right: 8px;
          font-size: 15px;
        }

        .fan-instruction {
          color: #725263;
          font-size: 10px;
          margin-top: 7px;
          text-align: center;
        }

        .wind-effect {
          position: absolute;
          z-index: 7;
          top: 23%;
          left: 0;
          width: 100%;
          height: 130px;
          overflow: hidden;
          pointer-events: none;
        }

        .wind-line {
          position: absolute;
          left: 0;
          width: 55px;
          height: 3px;
          border-radius: 50%;
          background: #a9d9f5;
          box-shadow: 0 0 8px #8acff6;
        }

        .cake-display {
          width: 100%;
          height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 4;
          animation: cakeFloat 3s ease-in-out infinite;
        }

        @keyframes cakeFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }

        .cake-artwork {
          width: 260px;
          height: 205px;
          position: relative;
          flex-shrink: 0;
          filter: drop-shadow(0 10px 7px rgba(105,45,75,.18));
        }

        .candles {
          position: absolute;
          top: -47px;
          left: 50%;
          transform: translateX(-50%);
          width: 160px;
          display: flex;
          justify-content: space-between;
          z-index: 5;
        }

        .candle {
          position: relative;
          height: 75px;
          width: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .candle:nth-child(1), .candle:nth-child(5) {
          transform: translateY(13px);
        }

        .candle:nth-child(2), .candle:nth-child(4) {
          transform: translateY(5px);
        }

        .candle-stick {
          width: 10px;
          height: 51px;
          border-radius: 3px;
          border: 1px solid rgba(150,70,100,.3);
          box-shadow: 1px 2px 3px rgba(0,0,0,.1);
        }

        .candle-flame-wrap {
          height: 23px;
          display: flex;
          justify-content: center;
          align-items: flex-end;
        }

        .flame {
          width: 14px;
          height: 21px;
          background: radial-gradient(ellipse at 50% 70%,#fff9a5 0%,#ffbd38 40%,#ff7536 75%,transparent 100%);
          border-radius: 50% 50% 50% 50% / 65% 65% 35% 35%;
          filter: drop-shadow(0 0 7px #ffb52e);
          transform-origin: center bottom;
        }

        .cake-top {
          position: absolute;
          top: 22px;
          left: 50%;
          transform: translateX(-50%);
          width: 224px;
          height: 65px;
          border: 3px solid #a55d83;
          border-radius: 50%;
          background: radial-gradient(ellipse at 40% 30%,#fff1fa,#eaa4d1 60%,#c879b0);
          z-index: 4;
          overflow: hidden;
        }

        .cake-top-shine {
          position: absolute;
          left: 12%;
          top: 12%;
          width: 70%;
          height: 22%;
          border-radius: 50%;
          background: rgba(255,255,255,.4);
          filter: blur(4px);
        }

        .cake-berry {
          position: absolute;
          width: 13px;
          height: 13px;
          background: radial-gradient(circle at 35% 30%,#ffedf4,#ff7fae 65%,#c83d79);
          border-radius: 50%;
          border: 1px solid #ce6694;
          box-shadow: 0 2px 2px rgba(90,30,60,.2);
        }

        .cake-decoration {
          position: absolute;
          font-size: 16px;
          color: #fff9dc;
          text-shadow: 0 1px 3px #c66c9b;
        }

        .cake-frosting {
          position: absolute;
          z-index: 3;
          top: 49px;
          left: 50%;
          transform: translateX(-50%);
          width: 222px;
          height: 44px;
          background: linear-gradient(180deg,#f9c0e0,#e78abd);
          border: 2px solid #ad6486;
          border-radius: 0 0 12px 12px;
        }

        .drip {
          position: absolute;
          top: 20px;
          width: 25px;
          height: 22px;
          background: #f3afd4;
          border: 2px solid #ad6486;
          border-top: 0;
          border-radius: 0 0 50% 50%;
        }

        .drip-one { left: 9%; height: 31px; }
        .drip-two { left: 29%; height: 23px; }
        .drip-three { left: 49%; height: 32px; }
        .drip-four { left: 69%; height: 24px; }
        .drip-five { left: 88%; height: 30px; }

        .cake-body {
          position: absolute;
          top: 79px;
          left: 50%;
          transform: translateX(-50%);
          width: 220px;
          height: 93px;
          background: linear-gradient(90deg,#c75e96,#f7b1d4 20%,#d76b9f 50%,#f9b4d6 80%,#ba528b);
          border: 3px solid #995071;
          border-radius: 4px 4px 18px 18px;
          overflow: hidden;
          box-shadow: inset 0 -10px 12px rgba(110,30,70,.12);
        }

        .cake-layer-line {
          position: absolute;
          top: 31px;
          width: 100%;
          height: 8px;
          background: #fff1f8;
          box-shadow: 0 2px 4px rgba(130,40,80,.1);
        }

        .cake-layer-line.second {
          top: 60px;
          height: 6px;
          background: #ffe4f1;
        }

        .cake-cream-line {
          position: absolute;
          top: 44px;
          width: 100%;
          height: 8px;
          background: #f8c6df;
        }

        .cake-sprinkles span {
          position: absolute;
          width: 5px;
          height: 9px;
          border-radius: 3px;
          background: #fff0a5;
        }

        .cake-bottom {
          position: absolute;
          top: 164px;
          left: 50%;
          transform: translateX(-50%);
          width: 228px;
          height: 17px;
          border-radius: 50%;
          background: linear-gradient(180deg,#f3c1df,#d67cae);
          border: 2px solid #a65d85;
          z-index: 2;
        }

        .cake-bottom-cream {
          position: absolute;
          top: 3px;
          left: 10px;
          width: 90%;
          height: 5px;
          background: #fff5fa;
          border-radius: 50%;
        }

        .cake-plate {
          position: absolute;
          bottom: 4px;
          left: 50%;
          transform: translateX(-50%);
          width: 250px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(180deg,#fff,#e7d6e2);
          border: 2px solid #ad829c;
          box-shadow: 0 5px 5px rgba(80,30,60,.15);
        }

        .cake-plate div {
          position: absolute;
          top: 3px;
          left: 10%;
          width: 80%;
          height: 3px;
          background: #fff;
          border-radius: 50%;
        }

        .cake-bottom-text {
          color: #8a526c;
          font-size: 11px;
          font-style: italic;
          text-align: center;
          margin-top: 4px;
        }

        /* CUTTING */

        .cutting-stage {
          justify-content: flex-start;
          padding-top: 45px;
        }

        .cutting-stage .cake-title {
          margin-bottom: 9px;
        }

        .cut-instruction {
          color: #675361;
          font-size: clamp(10px, 2.7vw, 14px);
          text-align: center;
          margin-bottom: 15px;
        }

        .cutting-canvas {
          width: min(100%, 350px);
          height: 290px;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          overflow: hidden;
          touch-action: none;
          user-select: none;
          cursor: crosshair;
        }

        .single-cake {
          position: absolute;
          width: 260px;
          height: 205px;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
        }

        .cake-piece {
          position: absolute;
          width: 260px;
          height: 205px;
          top: 50%;
          left: 50%;
          margin-left: -130px;
          margin-top: -102px;
        }

        .cake-piece-left {
          clip-path: polygon(0 0, 50% 0, 50% 100%, 0 100%);
        }

        .cake-piece-right {
          clip-path: polygon(50% 0, 100% 0, 100% 100%, 50% 100%);
        }

        .slice-svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          filter: drop-shadow(0 0 4px #ff7db3);
        }

        .cut-progress-section {
          width: min(85%, 300px);
          margin-top: 9px;
        }

        .cut-progress-track {
          height: 6px;
          width: 100%;
          background: #f1d3e0;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid #e2aac4;
        }

        .cut-progress-fill {
          height: 100%;
          background: linear-gradient(90deg,#ec68a5,#ffb4d4);
          border-radius: 20px;
        }

        .cut-progress-text {
          color: #bc6690;
          font-size: 10px;
          text-align: center;
          letter-spacing: 2px;
          margin-top: 8px;
        }

        .next-cake-button {
          margin-top: 15px;
          padding: 12px 34px;
          background: #f451a0;
          color: white;
          border: 3px solid #42142e;
          border-radius: 9px;
          box-shadow: 4px 5px 0 #42142e;
          font-size: 15px;
          font-weight: bold;
          letter-spacing: 2px;
        }

        .next-cake-button span {
          margin-left: 8px;
        }

        @media (max-height: 650px) {
          .cake-window {
            height: 84dvh;
            min-height: 420px;
          }

          .cutting-stage {
            padding-top: 20px;
          }

          .cutting-canvas {
            height: 230px;
          }

          .cake-display {
            height: 205px;
          }
        }

        @media (max-width: 380px) {
          .cake-artwork {
            transform: scale(.85);
          }

          .single-cake .cake-artwork,
          .cake-piece .cake-artwork {
            transform-origin: center;
          }

          .cake-header {
            height: 52px;
            min-height: 52px;
          }
        }
      `}</style>
    </motion.main>
  );
}
