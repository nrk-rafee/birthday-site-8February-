"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";

const DEFAULT_CONFIG = {
  recipientName: "Nasima",
  senderName: "Rafee",
  handle: "rafee_69",
  birthdayDate: "08/02/2027",
  introTitle: "Someone made a whole galaxy for you",
  introSubtitle: "Tap to enter your birthday universe ✨",
  planets: [
    {
      id: "lucky-orbit",
      name: "Lucky Orbit",
      icon: "🎡",
      accent: "#ff7aa8",
      badge: "ORBIT 01 • SPIN & WISH",
      headline: "Your Birthday Luck",
      subtitle: "Spin the wheel to unlock today’s cosmic blessing.",
      rewards: [
        "Endless soft smiles & zero bad days",
        "Every wish you made by the candles comes true",
        "A year full of warm coffee, music & peace",
        "The prettiest chapter of your story starts now",
      ],
    },
    {
      id: "note-nebula",
      name: "Note Nebula",
      icon: "☄️",
      accent: "#ffd166",
      badge: "NEBULA 02 • SHOOTING NOTES",
      headline: "Meteors Carrying Notes",
      subtitle: "Tap any meteor to catch a hidden birthday message.",
      meteors: [
        { title: "Star 01", text: "Even from lightyears away, your smile is still my favorite view." },
        { title: "Star 02", text: "You turn ordinary moments into memories worth keeping." },
        { title: "Star 03", text: "Keep shining quietly and brightly—just the way you are." },
        { title: "Star 04", text: "Happy 08/02/2027—may this orbit treat you gently." },
      ],
    },
    {
      id: "memory-moon",
      name: "Memory Moon",
      icon: "🌙",
      accent: "#90e0ef",
      badge: "MOON 03 • CONSTELLATION",
      headline: "Constellation of Moments",
      subtitle: "Connect each moonlit card to light up the sky.",
      memories: [
        { tag: "Chapter I", caption: "The laughter that stayed long after the day ended." },
        { tag: "Chapter II", caption: "Small messages that somehow made everything lighter." },
        { tag: "Chapter III", caption: "Every photo, every song, every quiet inside joke." },
      ],
    },
    {
      id: "cake-planet",
      name: "Cake Planet",
      icon: "🎂",
      accent: "#c77dff",
      badge: "FINALE 04 • LETTER & FLAME",
      headline: "A Letter Across the Stars",
      subtitle: "Blow out the final starlight candle for your finale.",
      letter: [
        "Happy Birthday,",
        "If I could build a quiet corner of the universe just to keep your peace safe, I would name every star after the days you smiled.",
        "Here is to new horizons, gentle mornings, and everything good finding its way to you.",
      ],
    },
  ],
};

export default function GalaxyBirthday({
  config = DEFAULT_CONFIG,
  onComplete,
  onNext,
}) {
  const data = useMemo(
    () => ({
      ...DEFAULT_CONFIG,
      ...config,
      planets: config?.planets?.length ? config.planets : DEFAULT_CONFIG.planets,
    }),
    [config]
  );

  const [stage, setStage] = useState("intro"); // "intro" | "hub" | "planet" | "finale"
  const [activePlanetId, setActivePlanetId] = useState(null);
  const [completedIds, setCompletedIds] = useState([]);

  // Planet 1: Lucky Orbit
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [rewardIdx, setRewardIdx] = useState(0);

  // Planet 2: Note Nebula
  const [caughtMeteors, setCaughtMeteors] = useState([]);
  const [activeMeteor, setActiveMeteor] = useState(0);

  // Planet 3: Memory Moon
  const [litMemories, setLitMemories] = useState([0]);

  // Planet 4: Cake Planet
  const [candleLit, setCandleLit] = useState(true);
  const [smokeVisible, setSmokeVisible] = useState(false);

  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 130 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.9,
      speed: 0.00015 + Math.random() * 0.00035,
      twinkle: Math.random() * Math.PI * 2,
      hue: i % 5 === 0 ? "#ffd6e7" : i % 7 === 0 ? "#ffe8a3" : "#ffffff",
    }));

    const draw = (now) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bg.addColorStop(0, "#1c1033");
      bg.addColorStop(0.55, "#0c081b");
      bg.addColorStop(1, "#05030d");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        s.y = (s.y + s.speed) % 1;
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 0.002 + s.twinkle));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const markCompleted = (id) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const openPlanet = (id) => {
    setActivePlanetId(id);
    setStage("planet");
  };

  const activePlanet = data.planets.find((p) => p.id === activePlanetId) || data.planets[0];
  const allPlanetsDone = data.planets.every((p) => completedIds.includes(p.id));

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    const nextIdx = (rewardIdx + 1 + Math.floor(Math.random() * 3)) % activePlanet.rewards.length;
    const extra = 720 + nextIdx * 90;
    setWheelAngle((a) => a + extra);
    setTimeout(() => {
      setRewardIdx(nextIdx);
      setSpinning(false);
      markCompleted("lucky-orbit");
    }, 1150);
  };

  const catchMeteor = (idx) => {
    setActiveMeteor(idx);
    setCaughtMeteors((prev) => {
      const next = prev.includes(idx) ? prev : [...prev, idx];
      if (next.length >= 2) markCompleted("note-nebula");
      return next;
    });
  };

  const toggleMemory = (idx) => {
    setLitMemories((prev) => {
      const next = prev.includes(idx) ? prev : [...prev, idx];
      if (next.length === activePlanet.memories.length) markCompleted("memory-moon");
      return next;
    });
  };

  const blowCandle = () => {
    if (!candleLit) return;
    setCandleLit(false);
    setSmokeVisible(true);
    markCompleted("cake-planet");
    setTimeout(() => setSmokeVisible(false), 2600);
  };

  const handleFinish = () => {
    if (typeof onComplete === "function") return onComplete();
    if (typeof onNext === "function") return onNext();
  };

  return (
    <section className="gbx-root">
      <style>{`
        .gbx-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          overflow: hidden;
          color: #f8f5ff;
          font-family: Georgia, "Times New Roman", serif;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          box-sizing: border-box;
        }
        .gbx-stars {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
        }
        .gbx-shell {
          position: relative;
          z-index: 2;
          width: min(100%, 540px);
          background: rgba(18, 12, 36, 0.78);
          border: 1px solid rgba(255, 214, 236, 0.22);
          border-radius: 28px;
          padding: 28px 22px;
          backdrop-filter: blur(14px);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
          text-align: center;
        }
        .gbx-pill {
          display: inline-block;
          padding: 5px 14px;
          border-radius: 999px;
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          background: rgba(255, 122, 168, 0.16);
          color: #ffbfd6;
          border: 1px solid rgba(255, 122, 168, 0.35);
          margin-bottom: 12px;
        }
        .gbx-title {
          margin: 0 0 10px;
          font-size: clamp(1.6rem, 5vw, 2.3rem);
          line-height: 1.18;
          color: #fff8fc;
        }
        .gbx-sub {
          margin: 0 auto 22px;
          max-width: 420px;
          font-size: 0.95rem;
          line-height: 1.55;
          color: rgba(248, 245, 255, 0.78);
        }
        .gbx-sun-bubble {
          width: 96px;
          height: 96px;
          margin: 0 auto 18px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.8rem;
          background: radial-gradient(circle at 30% 30%, #fff3b0, #ff9ebb 58%, #9d4edd 100%);
          box-shadow: 0 0 38px rgba(255, 158, 187, 0.55);
          animation: gbxFloat 3.6s ease-in-out infinite;
        }
        @keyframes gbxFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .gbx-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 26px;
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          color: #160b24;
          background: linear-gradient(135deg, #ffd166, #ff7aa8);
          box-shadow: 0 10px 26px rgba(255, 122, 168, 0.35);
          transition: transform 0.18s ease, opacity 0.18s ease;
        }
        .gbx-btn:hover:not(:disabled) { transform: translateY(-2px); }
        .gbx-btn:disabled { opacity: 0.6; cursor: default; }
        .gbx-ghost {
          background: rgba(255, 255, 255, 0.08);
          color: #f8f5ff;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: none;
        }
        .gbx-planet-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 18px;
        }
        .gbx-planet-card {
          position: relative;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 20px;
          padding: 18px 12px;
          color: #fff;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          transition: transform 0.18s ease, border-color 0.18s ease;
        }
        .gbx-planet-card:hover { transform: translateY(-3px); border-color: rgba(255, 209, 102, 0.6); }
        .gbx-planet-card.done { border-color: rgba(144, 238, 180, 0.65); background: rgba(144, 238, 180, 0.09); }
        .gbx-check {
          position: absolute;
          top: 10px;
          right: 10px;
          font-size: 0.72rem;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(144, 238, 180, 0.22);
          color: #b7f7ce;
        }
        .gbx-wheel {
          width: 148px;
          height: 148px;
          margin: 0 auto 18px;
          border-radius: 50%;
          border: 4px solid #ffd166;
          background: conic-gradient(#ff7aa8 0 90deg, #9d4edd 90deg 180deg, #4cc9f0 180deg 270deg, #f72585 270deg 360deg);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 1.15s cubic-bezier(0.22, 1, 0.36, 1);
          box-shadow: 0 0 30px rgba(255, 122, 168, 0.35);
        }
        .gbx-wheel-core {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          background: #140b26;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
        }
        .gbx-meteor-row, .gbx-memory-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: center;
          margin-bottom: 16px;
        }
        .gbx-chip {
          padding: 9px 14px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.22);
          background: rgba(255, 255, 255, 0.08);
          color: #fff;
          cursor: pointer;
          font-size: 0.85rem;
        }
        .gbx-chip.active { background: linear-gradient(135deg, #ffd166, #ff7aa8); color: #160b24; font-weight: 700; }
        .gbx-note-box {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 18px;
          padding: 16px;
          margin-bottom: 18px;
          line-height: 1.6;
        }
        .gbx-candle-wrap {
          position: relative;
          width: 80px;
          height: 110px;
          margin: 0 auto 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          cursor: pointer;
        }
        .gbx-flame {
          width: 18px;
          height: 28px;
          border-radius: 50% 50% 35% 35%;
          background: radial-gradient(circle at 50% 70%, #ff9f1c, #ffd166 55%, #fff8d6 100%);
          box-shadow: 0 0 22px #ffd166;
          margin-bottom: 4px;
          animation: gbxFlicker 0.35s infinite alternate;
        }
        .gbx-smoke {
          font-size: 1.2rem;
          opacity: 0.7;
          animation: gbxSmoke 1.8s ease-out forwards;
        }
        @keyframes gbxFlicker { from { transform: scale(0.95) rotate(-2deg); } to { transform: scale(1.06) rotate(3deg); } }
        @keyframes gbxSmoke { from { transform: translateY(0); opacity: 0.75; } to { transform: translateY(-28px); opacity: 0; } }
        .gbx-wax {
          width: 22px;
          height: 64px;
          border-radius: 8px;
          background: linear-gradient(180deg, #fff5f8, #ff8fab);
        }
        .gbx-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
        .gbx-meta { margin-top: 16px; font-size: 0.78rem; color: rgba(255, 214, 236, 0.65); }
      `}</style>

      <canvas ref={canvasRef} className="gbx-stars" aria-hidden="true" />

      <div className="gbx-shell">
        {stage === "intro" && (
          <>
            <span className="gbx-pill">BIRTHDAY GALAXY • {data.birthdayDate}</span>
            <div className="gbx-sun-bubble" aria-hidden="true">☀️</div>
            <h2 className="gbx-title">{data.introTitle}</h2>
            <p className="gbx-sub">
              For {data.recipientName} — {data.introSubtitle}
            </p>
            <div className="gbx-actions">
              <button type="button" className="gbx-btn" onClick={() => setStage("hub")}>
                Enter Galaxy ✨
              </button>
            </div>
          </>
        )}

        {stage === "hub" && (
          <>
            <span className="gbx-pill">
              ORBITS EXPLORED: {completedIds.length}/{data.planets.length}
            </span>
            <h2 className="gbx-title">Choose a Planet</h2>
            <p className="gbx-sub">Visit all four stops to unlock the finale.</p>

            <div className="gbx-planet-grid">
              {data.planets.map((planet) => {
                const done = completedIds.includes(planet.id);
                return (
                  <button
                    key={planet.id}
                    type="button"
                    className={`gbx-planet-card ${done ? "done" : ""}`}
                    onClick={() => openPlanet(planet.id)}
                  >
                    {done && <span className="gbx-check">✓ Done</span>}
                    <span style={{ fontSize: "1.9rem" }}>{planet.icon}</span>
                    <strong>{planet.name}</strong>
                  </button>
                );
              })}
            </div>

            <div className="gbx-actions">
              <button
                type="button"
                className="gbx-btn"
                disabled={!allPlanetsDone}
                onClick={() => setStage("finale")}
              >
                {allPlanetsDone ? "Open Finale 🌟" : "Complete All Planets First"}
              </button>
            </div>
          </>
        )}

        {stage === "planet" && activePlanet && (
          <>
            <span className="gbx-pill">{activePlanet.badge}</span>
            <h2 className="gbx-title">{activePlanet.headline}</h2>
            <p className="gbx-sub">{activePlanet.subtitle}</p>

            {activePlanet.id === "lucky-orbit" && (
              <>
                <div className="gbx-wheel" style={{ transform: `rotate(${wheelAngle}deg)` }}>
                  <div className="gbx-wheel-core">✨</div>
                </div>
                <div className="gbx-note-box">
                  {activePlanet.rewards[rewardIdx]}
                </div>
                <div className="gbx-actions" style={{ marginBottom: 14 }}>
                  <button type="button" className="gbx-btn" onClick={spinWheel} disabled={spinning}>
                    {spinning ? "Spinning..." : "Spin Lucky Wheel 🎡"}
                  </button>
                </div>
              </>
            )}

            {activePlanet.id === "note-nebula" && (
              <>
                <div className="gbx-meteor-row">
                  {activePlanet.meteors.map((m, i) => (
                    <button
                      key={m.title}
                      type="button"
                      className={`gbx-chip ${activeMeteor === i ? "active" : ""}`}
                      onClick={() => catchMeteor(i)}
                    >
                      {caughtMeteors.includes(i) ? "✦ " : "☄️ "}
                      {m.title}
                    </button>
                  ))}
                </div>
                <div className="gbx-note-box">
                  {activePlanet.meteors[activeMeteor].text}
                </div>
              </>
            )}

            {activePlanet.id === "memory-moon" && (
              <>
                <div className="gbx-memory-list">
                  {activePlanet.memories.map((mem, i) => (
                    <button
                      key={mem.tag}
                      type="button"
                      className={`gbx-chip ${litMemories.includes(i) ? "active" : ""}`}
                      onClick={() => toggleMemory(i)}
                    >
                      {litMemories.includes(i) ? "🌕 " : "🌙 "}
                      {mem.tag}
                    </button>
                  ))}
                </div>
                <div className="gbx-note-box">
                  {litMemories.map((i) => (
                    <p key={i} style={{ margin: "0 0 8px" }}>
                      <strong>{activePlanet.memories[i].tag}:</strong> {activePlanet.memories[i].caption}
                    </p>
                  ))}
                </div>
              </>
            )}

            {activePlanet.id === "cake-planet" && (
              <>
                <div className="gbx-note-box">
                  {activePlanet.letter.map((line, i) => (
                    <p key={i} style={{ margin: "0 0 8px" }}>{line}</p>
                  ))}
                </div>
                <div className="gbx-candle-wrap" onClick={blowCandle} role="button" tabIndex={0} aria-label="Blow out candle">
                  {candleLit ? <div className="gbx-flame" /> : smokeVisible ? <div className="gbx-smoke">💨</div> : null}
                  <div className="gbx-wax" />
                </div>
                <p className="gbx-sub" style={{ marginBottom: 14 }}>
                  {candleLit ? "Tap the flame to make your wish ✨" : "Wish sent into orbit ♡"}
                </p>
              </>
            )}

            <div className="gbx-actions">
              <button type="button" className="gbx-btn gbx-ghost" onClick={() => setStage("hub")}>
                ← Back to Galaxy
              </button>
            </div>
          </>
        )}

        {stage === "finale" && (
          <>
            <span className="gbx-pill">HAPPY BIRTHDAY • {data.birthdayDate}</span>
            <h2 className="gbx-title">Happy Birthday, {data.recipientName} 🎂✨</h2>
            <p className="gbx-sub">
              Every orbit in this galaxy led back to you. Wishing you a year filled with warmth, light, and everything you hope for.
            </p>
            <div className="gbx-actions">
              <button type="button" className="gbx-btn gbx-ghost" onClick={() => setStage("hub")}>
                Replay Galaxy
              </button>
              {(onComplete || onNext) && (
                <button type="button" className="gbx-btn" onClick={handleFinish}>
                  Continue →
                </button>
              )}
            </div>
          </>
        )}

        <div className="gbx-meta">
          {data.senderName} • @{data.handle}
        </div>
      </div>
    </section>
  );
}
