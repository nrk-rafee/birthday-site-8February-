
"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";

import Celebration from "./components/Celebration";
import HappyBirthday from "./components/HappyBirthday";
import PhotoGallery from "./components/PhotoGallery";
import Letter from "./components/Letter";

// ==========================================
// INTRO SCREEN
// ==========================================

function IntroScreen({
  isOpening,
  holding,
  startHold,
  endHold,
}) {
  return (
    <main
      className="fixed inset-0 flex items-center justify-center overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 35% 35%, #fff0f5 0%, #fce2e9 48%, #f8d7c9 100%)",
      }}
    >
      {/* Floating Hearts */}

      {[
        { left: "5%", top: "12%", size: 40 },
        { left: "86%", top: "15%", size: 23 },
        { left: "12%", top: "72%", size: 20 },
        { left: "88%", top: "78%", size: 42 },
        { left: "72%", top: "32%", size: 18 },
        { left: "25%", top: "85%", size: 17 },
      ].map((heart, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none text-pink-300/60"
          style={{
            left: heart.left,
            top: heart.top,
            fontSize: heart.size,
          }}
          animate={{
            y: [0, -15, 0],
            opacity: [0.35, 0.8, 0.35],
          }}
          transition={{
            duration: 3 + i * 0.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {i % 2 === 0 ? "♡" : "♥"}
        </motion.div>
      ))}

      {/* Main Window */}

      <motion.div
        className="relative z-10 w-[88%] max-w-[620px]"
        style={{
          height: "min(68vh, 680px)",
          minHeight: "390px",
          perspective: "1200px",
        }}
        animate={{
          opacity: isOpening ? 0 : 1,
          scale: isOpening ? 0.94 : 1,
          y: isOpening ? -20 : 0,
        }}
        transition={{
          duration: 0.8,
          delay: 0.65,
        }}
      >
        {/* Window Frame */}

        <div
          className="absolute inset-0 overflow-hidden rounded-lg"
          style={{
            background: "#8d315f",
            border: "4px solid #42142e",
            boxShadow:
              "8px 10px 0 rgba(65,20,46,.8), 0 25px 65px rgba(104,25,65,.25)",
          }}
        >
          {/* Top Bar */}

          <div
            className="absolute top-0 left-0 right-0 h-[54px] z-30 flex items-center justify-between px-5"
            style={{
              background: "#d47b9f",
              borderBottom: "3px solid #57223e",
            }}
          >
            <div className="flex gap-2">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="w-[18px] h-[18px] border-2 border-[#42142e]"
                  style={{ background: "#f6bfd3" }}
                />
              ))}
            </div>

            <span className="text-[#40142c] text-sm font-bold tracking-[.2em]">
              SEAL.EXE
            </span>
          </div>

          {/* Curtain Area */}

          <div
            className="absolute left-0 right-0 bottom-0 overflow-hidden"
            style={{
              top: "54px",
              background: "#330b24",
            }}
          >
            {/* Left Curtain */}

            <motion.div
              className="absolute left-0 top-0 bottom-0 z-20"
              style={{
                width: "50%",
                background: `
                  repeating-linear-gradient(
                    90deg,
                    #9e3968 0px,
                    #c65e8d 12px,
                    #e58bb1 25px,
                    #a83d70 40px,
                    #74284e 52px
                  )
                `,
                boxShadow: "inset -12px 0 25px rgba(45,5,28,.35)",
                borderRight: "2px solid #d9a13b",
                transformOrigin: "left center",
              }}
              animate={{
                x: isOpening ? "-105%" : "0%",
                rotateY: isOpening ? -12 : 0,
              }}
              transition={{
                duration: 1.5,
                ease: [0.65, 0, 0.35, 1],
              }}
            >
              <div
                className="absolute top-0 right-0 w-full h-[90px]"
                style={{
                  borderBottom: "5px solid #e4b33d",
                  borderRadius: "0 0 70% 0",
                  background:
                    "linear-gradient(180deg,#6e2449,#ad4a77)",
                }}
              />
            </motion.div>

            {/* Right Curtain */}

            <motion.div
              className="absolute right-0 top-0 bottom-0 z-20"
              style={{
                width: "50%",
                background: `
                  repeating-linear-gradient(
                    90deg,
                    #74284e 0px,
                    #a83d70 12px,
                    #e58bb1 28px,
                    #c65e8d 42px,
                    #9e3968 52px
                  )
                `,
                boxShadow: "inset 12px 0 25px rgba(45,5,28,.35)",
                borderLeft: "2px solid #d9a13b",
                transformOrigin: "right center",
              }}
              animate={{
                x: isOpening ? "105%" : "0%",
                rotateY: isOpening ? 12 : 0,
              }}
              transition={{
                duration: 1.5,
                ease: [0.65, 0, 0.35, 1],
              }}
            >
              <div
                className="absolute top-0 left-0 w-full h-[90px]"
                style={{
                  borderBottom: "5px solid #e4b33d",
                  borderRadius: "0 0 0 70%",
                  background:
                    "linear-gradient(180deg,#6e2449,#ad4a77)",
                }}
              />
            </motion.div>

            {/* Golden Center Ribbon */}

            <motion.div
              className="absolute top-[15%] bottom-0 left-1/2 -translate-x-1/2 z-[21]"
              animate={{
                opacity: isOpening ? 0 : 1,
              }}
              transition={{ duration: 0.4 }}
              style={{
                width: "11px",
                background:
                  "linear-gradient(90deg,#9c6711,#ffe17a,#bd841c)",
              }}
            />

            {/* Golden Ornament */}

            <motion.div
              className="absolute left-1/2 -translate-x-1/2 top-[22%] z-[25]"
              animate={{
                opacity: isOpening ? 0 : 1,
                scale: isOpening ? 0.5 : 1,
              }}
            >
              <div
                className="w-8 h-8 rounded-full border-2 border-yellow-700"
                style={{
                  background:
                    "radial-gradient(circle at 30% 25%,#fff4a0,#e8ad19,#9c6500)",
                  boxShadow: "0 0 15px #f8c84b",
                }}
              />
              <div className="mx-auto w-[5px] h-9 bg-yellow-500" />
            </motion.div>

            {/* HOLD ME Button */}

            <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center">
              <motion.button
                type="button"
                disabled={isOpening}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  startHold();
                }}
                onPointerUp={endHold}
                onPointerCancel={endHold}
                onContextMenu={(e) => e.preventDefault()}
                whileTap={{ scale: 0.94 }}
                className="relative flex flex-col items-center justify-center rounded-full select-none"
                style={{
                  width: "132px",
                  height: "132px",
                  border: "4px solid #45152f",
                  background:
                    "radial-gradient(circle at 35% 25%,#f9a8cb,#d96f9f 65%,#a63870)",
                  boxShadow:
                    "0 8px 0 #49172f, 0 0 30px rgba(255,150,200,.35)",
                  touchAction: "none",
                  WebkitUserSelect: "none",
                }}
              >
                {/* Loading Ring */}

                <svg
                  className="absolute inset-[-9px] w-[150px] h-[150px] -rotate-90 pointer-events-none"
                  viewBox="0 0 150 150"
                >
                  <circle
                    cx="75"
                    cy="75"
                    r="69"
                    fill="none"
                    stroke="rgba(255,255,255,.25)"
                    strokeWidth="4"
                  />

                  <motion.circle
                    cx="75"
                    cy="75"
                    r="69"
                    fill="none"
                    stroke="#fff3ad"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray="434"
                    initial={{ strokeDashoffset: 434 }}
                    animate={{
                      strokeDashoffset: holding ? 0 : 434,
                    }}
                    transition={{
                      duration: holding ? 1.6 : 0.15,
                      ease: "linear",
                    }}
                  />
                </svg>

                <span className="text-3xl mb-1">♥</span>

                <span className="text-white text-[11px] tracking-[.3em] font-bold">
                  HOLD ME
                </span>
              </motion.button>

              {/* Instruction */}

              <motion.div
                className="mt-12 px-5 py-3 text-center"
                style={{
                  background: "rgba(255,235,241,.9)",
                  border: "2px solid #7b3457",
                  boxShadow: "0 3px 8px rgba(40,0,20,.2)",
                  color: "#54213b",
                  letterSpacing: ".13em",
                  fontSize: "clamp(9px, 2.5vw, 12px)",
                  fontWeight: 700,
                }}
                animate={{
                  opacity: holding ? [1, 0.6, 1] : 1,
                }}
                transition={{
                  duration: 0.5,
                  repeat: holding ? Infinity : 0,
                }}
              >
                DON'T LET GO UNTIL IT OPENS!
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Opening Countdown */}

      <AnimatePresence>
        {isOpening && (
          <motion.div
            className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

// ==========================================
// MAIN BIRTHDAY WEBSITE
// ==========================================

export default function BirthdayApp() {
  const [phase, setPhase] = useState("intro");
  const [holding, setHolding] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [count, setCount] = useState(3);

  const [currentScreen, setCurrentScreen] = useState(0);

  const holdTimer = useRef(null);
  const openingTimer = useRef(null);

  // Hold Button

  const startHold = () => {
    if (phase !== "intro" || isOpening) return;

    clearTimeout(holdTimer.current);
    setHolding(true);

    holdTimer.current = setTimeout(() => {
      setHolding(false);
      setIsOpening(true);

      // Curtains open, then countdown starts

      openingTimer.current = setTimeout(() => {
        setPhase("countdown");
      }, 1650);
    }, 1600);
  };

  const endHold = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }

    if (!isOpening) {
      setHolding(false);
    }
  };

  // Countdown 3, 2, 1

  useEffect(() => {
    if (phase !== "countdown") return;

    setCount(3);

    const timer1 = setTimeout(() => setCount(2), 900);
    const timer2 = setTimeout(() => setCount(1), 1800);
    const timer3 = setTimeout(() => setPhase("main"), 2700);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [phase]);

  // Cleanup

  useEffect(() => {
    return () => {
      clearTimeout(holdTimer.current);
      clearTimeout(openingTimer.current);
    };
  }, []);

  // Existing Website Screens

  const screens = [
    <Celebration
      key="celebration"
      onNext={() => setCurrentScreen(1)}
    />,

    <HappyBirthday
      key="birthday"
      onNext={() => setCurrentScreen(2)}
    />,

    <PhotoGallery
      key="gallery"
      onNext={() => setCurrentScreen(3)}
    />,

    <Letter key="letter" />,
  ];

  return (
    <div className="min-h-screen overflow-hidden relative bg-gradient-to-br from-purple-950/30 via-black to-purple-950/30">

      {/* Background Glow */}

      <div
        className="fixed inset-0 z-0 blur-[120px] opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(255,99,165,.6), transparent 40%)",
        }}
      />

      <div
        className="fixed inset-0 z-0 blur-[120px] opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 80%, rgba(99,102,241,.6), transparent 40%)",
        }}
      />

      {/* Intro / Countdown / Main Website */}

      <AnimatePresence mode="wait">

        {phase === "intro" && (
          <motion.div
            key="intro"
            className="relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <IntroScreen
              isOpening={isOpening}
              holding={holding}
              startHold={startHold}
              endHold={endHold}
            />
          </motion.div>
        )}

        {phase === "countdown" && (
          <motion.div
            key="countdown"
            className="fixed inset-0 z-40 flex items-center justify-center"
            style={{
              background:
                "radial-gradient(circle,#4c1742,#17051e 75%)",
            }}
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              key={count}
              initial={{ scale: 2, opacity: 0, rotate: -15 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ duration: 0.65 }}
              className="font-bold text-white"
              style={{
                fontSize: "clamp(120px, 35vw, 230px)",
                textShadow:
                  "0 0 25px #ff8fc8, 0 0 70px #e94ca6",
              }}
            >
              {count}
            </motion.div>
          </motion.div>
        )}

        {phase === "main" && (
          <motion.div
            key="main"
            className="relative z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <AnimatePresence mode="wait">
              {screens[currentScreen]}
            </AnimatePresence>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
