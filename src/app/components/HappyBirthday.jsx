
"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "motion/react"
import { ArrowRight, Heart } from "lucide-react"

const balloons = [
  {
    color: "from-pink-300 via-pink-400 to-rose-500",
    message: "Your laugh is my favourite sound.",
    delay: 0,
  },
  {
    color: "from-purple-300 via-purple-400 to-violet-500",
    message: "You make ordinary days feel special.",
    delay: 0.3,
  },
  {
    color: "from-teal-200 via-teal-300 to-emerald-400",
    message: "You believed in me when I didn't.",
    delay: 0.6,
  },
  {
    color: "from-pink-300 via-rose-400 to-pink-500",
    message: "The world is kinder with you in it.",
    delay: 0.2,
  },
  {
    color: "from-fuchsia-300 via-pink-400 to-rose-400",
    message: "You remember the little things I forget.",
    delay: 0.5,
  },
]

const Butterfly = ({ delay, index }) => (
  <motion.div
    className="absolute pointer-events-none text-3xl z-30"
    initial={{
      opacity: 0,
      scale: 0.2,
      x: 0,
      y: 0,
    }}
    animate={{
      opacity: [0, 1, 1, 0],
      scale: [0.3, 1.1, 1, 0.6],
      x: [0, (index % 2 ? 1 : -1) * 65, (index % 2 ? -1 : 1) * 110],
      y: [0, -90, -180],
      rotate: [0, 20, -20, 15],
    }}
    transition={{
      duration: 2.5,
      delay,
      ease: "easeOut",
    }}
  >
    🦋
  </motion.div>
)

export default function HappyBirthday({ onNext }) {
  const [popped, setPopped] = useState([])
  const [activeButterflies, setActiveButterflies] = useState([])

  const popBalloon = (index) => {
    if (popped.includes(index)) return

    setPopped((prev) => [...prev, index])

    setActiveButterflies((prev) => [
      ...prev,
      { id: index, index },
    ])
  }

  const allPopped = popped.length === balloons.length

  return (
    <motion.main
      className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-5 py-12"
      style={{
        background:
          "radial-gradient(ellipse at 20% 10%, #fff0f5 0%, transparent 50%), radial-gradient(ellipse at 85% 80%, #f3e6ff 0%, transparent 50%), #fffaf8",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Background decorations */}

      {Array.from({ length: 16 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none text-pink-200"
          style={{
            left: `${(i * 37) % 100}%`,
            top: `${(i * 23) % 100}%`,
            fontSize: `${12 + (i % 4) * 7}px`,
          }}
          animate={{
            y: [0, -15, 0],
            rotate: [0, 15, -15, 0],
            opacity: [0.2, 0.7, 0.2],
          }}
          transition={{
            duration: 4 + (i % 3),
            repeat: Infinity,
            delay: i * 0.2,
          }}
        >
          {i % 2 === 0 ? "♡" : "♥"}
        </motion.div>
      ))}

      {/* Progress indicator */}

      <div className="relative z-10 flex gap-2 mb-10">
        {balloons.map((balloon, i) => (
          <motion.div
            key={i}
            className="h-1.5 w-10 rounded-full"
            animate={{
              backgroundColor: popped.includes(i)
                ? "#e879a8"
                : "#f2dce6",
            }}
          />
        ))}
      </div>

      {/* Heading */}

      <motion.div
        className="relative z-10 text-center mb-12"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
      >
        <p className="text-[10px] tracking-[0.45em] uppercase text-pink-400 mb-4 font-semibold">
          Five Little Reasons
        </p>

        <h1
          className="text-4xl sm:text-5xl md:text-6xl text-[#704453] italic"
          style={{
            fontFamily: "Georgia, serif",
            fontWeight: 400,
          }}
        >
          You are so loved.
        </h1>

        <p className="text-xs sm:text-sm text-[#a58b95] mt-5 tracking-wide">
          Tap each balloon to discover why you are loved.
        </p>
      </motion.div>

      {/* Balloon section */}

      <div className="relative z-10 w-full max-w-3xl">
        <div className="flex justify-center items-end gap-2 sm:gap-7 md:gap-10 min-h-[190px] sm:min-h-[240px]">
          {balloons.map((balloon, index) => {
            const isPopped = popped.includes(index)

            return (
              <div
                key={index}
                className="relative flex flex-col items-center justify-end flex-1 min-w-0"
              >
                <AnimatePresence>
                  {!isPopped && (
                    <motion.button
                      type="button"
                      aria-label={`Pop balloon ${index + 1}`}
                      onClick={() => popBalloon(index)}
                      className={`relative w-[48px] h-[66px] sm:w-[76px] sm:h-[100px] rounded-[50%_50%_48%_48%] bg-gradient-to-br ${balloon.color} shadow-[inset_-8px_-8px_15px_rgba(0,0,0,0.12),inset_7px_7px_13px_rgba(255,255,255,0.5),0_12px_25px_rgba(180,90,130,0.13)] cursor-pointer focus:outline-none`}
                      style={{
                        transformOrigin: "bottom center",
                      }}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{
                        opacity: 1,
                        scale: [1, 1.04, 1],
                        y: [0, -9, 0, -5, 0],
                        rotate: [0, 3, -3, 2, 0],
                      }}
                      exit={{
                        opacity: 0,
                        scale: [1, 1.25, 0],
                        rotate: 25,
                        transition: { duration: 0.35 },
                      }}
                      transition={{
                        duration: 3.5,
                        repeat: Infinity,
                        repeatType: "loop",
                        delay: balloon.delay,
                        ease: "easeInOut",
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.88 }}
                    >
                      {/* Balloon shine */}

                      <span className="absolute top-[13%] left-[19%] w-2 h-5 sm:w-3 sm:h-7 bg-white/55 rounded-full blur-[1px]" />

                      <span className="absolute top-[20%] right-[20%] w-1.5 h-3 bg-white/25 rounded-full" />

                      <Heart
                        size={19}
                        className="absolute inset-0 m-auto text-white/90"
                        fill="none"
                        strokeWidth={2.5}
                      />

                      {/* Balloon knot */}

                      <span
                        className="absolute left-1/2 -bottom-[6px] -translate-x-1/2 w-3 h-3 bg-inherit"
                        style={{
                          clipPath:
                            "polygon(50% 0, 0 100%, 100% 100%)",
                        }}
                      />

                      {/* Balloon string */}

                      <span className="absolute left-1/2 top-full h-12 sm:h-16 w-px bg-[#d8c6c8]" />
                    </motion.button>
                  )}
                </AnimatePresence>

                {/* Butterfly after popping */}

                {isPopped && (
                  <>
                    <Butterfly
                      key={`butterfly-${index}`}
                      delay={0}
                      index={index}
                    />
                    <motion.div
                      className="text-3xl"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.4, 1], opacity: 1 }}
                    >
                      ✨
                    </motion.div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Revealed messages */}

      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl w-full mt-12">
        {balloons.map((balloon, index) => (
          <AnimatePresence key={index}>
            {popped.includes(index) && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: 30,
                  scale: 0.8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                transition={{
                  duration: 0.65,
                  type: "spring",
                  stiffness: 120,
                }}
                className="min-h-[85px] flex items-center justify-center text-center p-3 sm:p-5 rounded-xl border border-pink-100/80 bg-white/65 shadow-[0_8px_25px_rgba(180,110,140,0.07)]"
              >
                <p
                  className="text-xs sm:text-sm text-[#846575] italic leading-relaxed"
                  style={{ fontFamily: "Georgia, serif" }}
                >
                  {balloon.message}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        ))}
      </div>

      {/* Bottom instruction */}

      <motion.p
        className="relative z-10 mt-10 text-center text-xs tracking-wide text-[#b58c9b]"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      >
        {allPopped
          ? "Every little reason leads back to you. ♥"
          : `${popped.length} of 5 little reasons discovered`}
      </motion.p>

      {/* Continue button */}

      <AnimatePresence>
        {allPopped && (
          <motion.button
            type="button"
            onClick={onNext}
            initial={{ opacity: 0, y: 25, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              duration: 0.6,
              type: "spring",
            }}
            className="relative z-20 mt-8 flex items-center gap-3 px-9 py-4 rounded-full bg-gradient-to-r from-pink-400 to-rose-400 text-white font-semibold text-sm tracking-widest shadow-[0_10px_30px_rgba(225,100,150,0.3)] hover:shadow-[0_12px_35px_rgba(225,100,150,0.45)] hover:scale-105 active:scale-95 transition-all"
          >
            CONTINUE
            <ArrowRight size={19} />
          </motion.button>
        )}
      </AnimatePresence>

      <p className="relative z-10 mt-12 text-[9px] tracking-[0.3em] text-pink-200 uppercase">
        Made with love ♥
      </p>
    </motion.main>
  )
}
