
"use client";

import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";

import Celebration from "./components/Celebration";
import HappyBirthday from "./components/HappyBirthday";
import PhotoGallery from "./components/PhotoGallery";
import Letter from "./components/Letter";

const PLANE_IMAGE =
  "/images/Screenshot_20261201-154231~2.jpg";

const BIRTHDAY_GIF =
  "/images/Birthday%20.gif";

// =====================================
// FLOATING HEARTS
// =====================================

function FloatingHearts() {
  const hearts = [
    ["5%", "12%", "40px"],
    ["86%", "15%", "23px"],
    ["12%", "72%", "20px"],
    ["88%", "78%", "42px"],
    ["72%", "32%", "18px"],
    ["25%", "85%", "17px"],
  ];

  return (
    <>
      {hearts.map(([left, top, size], i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none text-pink-300/60"
          style={{ left, top, fontSize: size }}
          animate={{
            y: [0, -15, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 3 + i * 0.4,
            repeat: Infinity,
          }}
        >
          {i % 2 === 0 ? "♡" : "♥"}
        </motion.div>
      ))}
    </>
  );
}

// =====================================
// WINDOW HEADER
// =====================================

function WindowHeader({ title = "SEAL.EXE" }) {
  return (
    <div
      className="h-[54px] shrink-0 flex items-center justify-between px-5"
      style={{
        background: "#d47b9f",
        borderBottom: "4px solid #42142e",
      }}
    >
      <div className="flex gap-2">
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            className="w-[18px] h-[18px] border-2 border-[#42142e]"
            style={{ background: "#ffd8e8" }}
          />
        ))}
      </div>

      <span className="text-[#40142c] text-sm font-bold tracking-[.15em]">
        {title}
      </span>
    </div>
  );
}

// =====================================
// INTRO - HOLD ME
// =====================================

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
          "radial-gradient(ellipse at 35% 35%,#fff0f5 0%,#fce2e9 48%,#f8d7c9 100%)",
      }}
    >
      <FloatingHearts />

      <motion.div
        className="relative z-10 w-[88%] max-w-[620px]"
        style={{
          height: "min(68vh,680px)",
          minHeight: "390px",
          perspective: "1200px",
        }}
        animate={{
          opacity: isOpening ? 0 : 1,
          scale: isOpening ? 0.94 : 1,
          y: isOpening ? -20 : 0,
        }}
        transition={{ duration: 0.8, delay: 0.65 }}
      >
        <div
          className="absolute inset-0 overflow-hidden rounded-lg"
          style={{
            background: "#8d315f",
            border: "4px solid #42142e",
            boxShadow:
              "8px 10px 0 rgba(65,20,46,.8),0 25px 65px rgba(104,25,65,.25)",
          }}
        >
          <WindowHeader />

          <div
            className="absolute left-0 right-0 bottom-0 overflow-hidden"
            style={{
              top: "54px",
              background: "#330b24",
            }}
          >
            {/* LEFT CURTAIN */}

            <motion.div
              className="absolute left-0 top-0 bottom-0 z-20"
              style={{
                width: "50%",
                background:
                  "repeating-linear-gradient(90deg,#9e3968 0px,#c65e8d 12px,#e58bb1 25px,#a83d70 40px,#74284e 52px)",
                boxShadow:
                  "inset -12px 0 25px rgba(45,5,28,.35)",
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

            {/* RIGHT CURTAIN */}

            <motion.div
              className="absolute right-0 top-0 bottom-0 z-20"
              style={{
                width: "50%",
                background:
                  "repeating-linear-gradient(90deg,#74284e 0px,#a83d70 12px,#e58bb1 28px,#c65e8d 42px,#9e3968 52px)",
                boxShadow:
                  "inset 12px 0 25px rgba(45,5,28,.35)",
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

            {/* GOLDEN RIBBON */}

            <motion.div
              className="absolute top-[15%] bottom-0 left-1/2 -translate-x-1/2 z-[21]"
              animate={{ opacity: isOpening ? 0 : 1 }}
              style={{
                width: "11px",
                background:
                  "linear-gradient(90deg,#9c6711,#ffe17a,#bd841c)",
              }}
            />

            {/* HOLD BUTTON */}

            <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center">
              <motion.button
                type="button"
                disabled={isOpening}
                onPointerDown={(e) => {
                  e.preventDefault();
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
                    "0 8px 0 #49172f,0 0 30px rgba(255,150,200,.35)",
                  touchAction: "none",
                }}
              >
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

              <motion.div
                className="mt-12 px-5 py-3 text-center"
                style={{
                  background: "rgba(255,235,241,.9)",
                  border: "2px solid #7b3457",
                  boxShadow: "0 3px 8px rgba(40,0,20,.2)",
                  color: "#54213b",
                  letterSpacing: ".13em",
                  fontSize: "clamp(9px,2.5vw,12px)",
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
    </main>
  );
}

// =====================================
// COUNTDOWN - DEMO STYLE
// =====================================

function CountdownScreen({ count }) {
  return (
    <main
      className="fixed inset-0 z-40 flex items-center justify-center overflow-hidden p-4"
      style={{
        background:
          "radial-gradient(ellipse at 35% 35%,#fff0f5 0%,#fce2e9 48%,#f8d7c9 100%)",
      }}
    >
      <FloatingHearts />

      <motion.div
        className="relative z-10 w-[90%] max-w-[560px] overflow-hidden rounded-lg"
        style={{
          height: "min(68vh,680px)",
          minHeight: "390px",
          background: "#fffaf5",
          border: "4px solid #42142e",
          boxShadow:
            "9px 10px 0 #42142e,0 25px 60px rgba(100,20,60,.2)",
        }}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <WindowHeader />

        <div className="absolute inset-0 top-[54px] flex flex-col items-center justify-center">
          <div className="absolute top-3 left-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />
          <div className="absolute top-3 right-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />
          <div className="absolute bottom-3 left-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />
          <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />

          <AnimatePresence mode="wait">
            <motion.div
              key={count}
              initial={{ scale: 1.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="font-bold"
              style={{
                color: "#d47b9f",
                fontSize: "clamp(130px,35vw,220px)",
                lineHeight: 1,
                textShadow: "5px 6px 0 rgba(90,40,60,.12)",
              }}
            >
              {count}
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-3 mt-8">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-4 h-4 rounded-full bg-pink-300"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </main>
  );
}

// =====================================
// LOADING - YOUR KITTEN PLANE IMAGE
// =====================================

function LoadingScreen() {
  return (
    <main
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden p-4"
      style={{
        background:
          "radial-gradient(ellipse at 35% 35%,#fff0f5 0%,#fce2e9 48%,#f8d7c9 100%)",
      }}
    >
      <FloatingHearts />

      <motion.div
        className="relative z-10 w-[90%] max-w-[560px] overflow-hidden rounded-lg"
        style={{
          height: "min(68vh,680px)",
          minHeight: "390px",
          background: "#fffaf5",
          border: "4px solid #42142e",
          boxShadow:
            "9px 10px 0 #42142e,0 25px 60px rgba(100,20,60,.2)",
        }}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <WindowHeader />

        <div className="absolute inset-0 top-[54px] flex flex-col items-center justify-center px-5">
          <div className="absolute top-3 left-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />
          <div className="absolute top-3 right-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />
          <div className="absolute bottom-3 left-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />
          <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full border border-gray-500 bg-gray-200" />

          {/* YOUR KITTEN PLANE */}

          <div className="relative w-full h-[160px] flex items-center justify-center overflow-hidden">
            <motion.img
              src={PLANE_IMAGE}
              alt="Kitty birthday airplane"
              className="w-[190px] h-[145px] object-contain"
              initial={{ x: "-120vw", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{
                duration: 1.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          {/* LOADING TEXT */}

          <motion.h2
            className="mt-5 text-center text-2xl sm:text-3xl font-bold"
            style={{
              color: "#d66c9c",
              textShadow: "0 3px 5px rgba(255,255,255,.8)",
            }}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            Loading your birthday
            <br />
            surprise...
          </motion.h2>

          {/* LOADING DOTS */}

          <div className="flex items-center gap-3 mt-8">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-4 h-4 rounded-full bg-pink-400"
                animate={{
                  scale: [0.75, 1.3, 0.75],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.18,
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </main>
  );
}

// =====================================
// BIRTHDAY WELCOME
// =====================================

function BirthdayWelcome({ onStart }) {
  return (
    <main
      className="fixed inset-0 flex items-center justify-center overflow-hidden p-4"
      style={{
        background:
          "radial-gradient(ellipse at 35% 35%,#fff0f5 0%,#fce2e9 48%,#f8d7c9 100%)",
      }}
    >
      <FloatingHearts />

      <motion.div
        className="relative z-10 w-full max-w-[560px] rounded-lg overflow-hidden"
        style={{
          background: "#fffaf5",
          border: "4px solid #42142e",
          boxShadow:
            "9px 10px 0 #42142e,0 25px 60px rgba(100,20,60,.2)",
        }}
        initial={{ opacity: 0, scale: 0.8, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        {/* HEADER */}

        <div
          className="h-[54px] flex items-center justify-between px-5"
          style={{
            background: "#f65aa6",
            borderBottom: "4px solid #42142e",
          }}
        >
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="w-[18px] h-[18px] border-2 border-[#42142e]"
                style={{ background: "#ffd8e8" }}
              />
            ))}
          </div>

          <span className="text-[#40142c] text-sm font-bold tracking-[.15em]">
            rafee.edits
          </span>
        </div>

        {/* BIRTHDAY CONTENT */}

        <div className="min-h-[460px] flex flex-col items-center justify-center text-center px-5 py-8">
          {/* YOUR BIRTHDAY GIF */}

          <motion.img
            src={BIRTHDAY_GIF}
            alt="Birthday sticker"
            className="w-[140px] h-[140px] object-contain mb-6"
            animate={{
              y: [0, -10, 0],
              rotate: [0, 4, -4, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <motion.h1
            className="text-3xl sm:text-4xl font-bold leading-tight mb-5"
            style={{
              color: "#e75a9b",
              textShadow: "2px 3px 0 rgba(160,80,110,.15)",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            My girl was born 24
            <br />
            years ago today!
          </motion.h1>

          <motion.p
            className="text-base sm:text-lg text-[#493443] mb-9"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            ✨ Yes, it's YOU! A little surprise awaits... ✨
          </motion.p>

          <motion.button
            type="button"
            onClick={onStart}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            className="px-7 py-4 rounded-lg text-white font-bold tracking-wider text-sm sm:text-base"
            style={{
              background: "#f451a0",
              border: "3px solid #42142e",
              boxShadow: "4px 5px 0 #42142e",
            }}
          >
            🎁 START THE SURPRISE
          </motion.button>
        </div>

        {/* WINDOW CORNERS */}

        {[
          "top-16 left-3",
          "top-16 right-3",
          "bottom-3 left-3",
          "bottom-3 right-3",
        ].map((position, i) => (
          <div
            key={i}
            className={`absolute ${position} w-3 h-3 rounded-full border border-gray-500 bg-gray-200`}
          />
        ))}
      </motion.div>
    </main>
  );
}

// =====================================
// MAIN WEBSITE
// =====================================

export default function BirthdayApp() {
  const [phase, setPhase] = useState("intro");
  const [holding, setHolding] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [count, setCount] = useState(3);
  const [currentScreen, setCurrentScreen] = useState(0);

  const holdTimer = useRef(null);
  const openingTimer = useRef(null);

  // HOLD ME

  const startHold = () => {
    if (phase !== "intro" || isOpening) return;

    clearTimeout(holdTimer.current);
    setHolding(true);

    holdTimer.current = setTimeout(() => {
      holdTimer.current = null;
      setHolding(false);
      setIsOpening(true);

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

  // COUNTDOWN 3, 2, 1, 0

  useEffect(() => {
    if (phase !== "countdown") return;

    setCount(3);

    const timers = [
      setTimeout(() => setCount(2), 900),
      setTimeout(() => setCount(1), 1800),
      setTimeout(() => setCount(0), 2700),
      setTimeout(() => setPhase("loading"), 3600),
    ];

    return () => timers.forEach(clearTimeout);
  }, [phase]);

  // LOADING FOR 2 SECONDS

  useEffect(() => {
    if (phase !== "loading") return;

    const timer = setTimeout(() => {
      setPhase("welcome");
    }, 2000);

    return () => clearTimeout(timer);
  }, [phase]);

  // CLEANUP

  useEffect(() => {
    return () => {
      clearTimeout(holdTimer.current);
      clearTimeout(openingTimer.current);
    };
  }, []);

  // EXISTING WEBSITE PAGES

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
      <div
        className="fixed inset-0 z-0 blur-[120px] opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%,rgba(255,99,165,.6),transparent 40%)",
        }}
      />

      <div
        className="fixed inset-0 z-0 blur-[120px] opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 80%,rgba(99,102,241,.6),transparent 40%)",
        }}
      />

      <AnimatePresence mode="wait">

        {/* INTRO */}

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

        {/* COUNTDOWN */}

        {phase === "countdown" && (
          <motion.div
            key="countdown"
            className="fixed inset-0 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <CountdownScreen count={count} />
          </motion.div>
        )}

        {/* LOADING */}

        {phase === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoadingScreen />
          </motion.div>
        )}

        {/* BIRTHDAY WELCOME */}

        {phase === "welcome" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <BirthdayWelcome
              onStart={() => {
                setCurrentScreen(0);
                setPhase("main");
              }}
            />
          </motion.div>
        )}

        {/* EXISTING WEBSITE PAGES */}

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
