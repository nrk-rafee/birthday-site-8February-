
"use client";

import React, { useState, useEffect, useRef } from "react";

const CHAT_MESSAGES = [
  "Surprise Nasima, it's me Rafee 💗",
  "I made you a whole galaxy for your birthday ✨",
  "Come on, I will show you around 🌙",
];

const PLANETS = [
  { id: "lucky-orbit", name: "Lucky Orbit", icon: "🎡", top: "25%", left: "21%" },
  { id: "note-nebula", name: "Note Nebula", icon: "💌", top: "23%", left: "79%" },
  { id: "memory-moon", name: "Memory Moon", icon: "🌙", top: "51%", left: "19%" },
  { id: "cake-planet", name: "Cake Planet", icon: "🎂", top: "51%", left: "81%" },
];

const NOTES = [
  "You make ordinary moments feel magical. 💗",
  "May your life always shine brighter than the stars. ✨",
  "You deserve all the happiness in this universe. 🌸",
  "Some people are like sunshine. You are one of them. ☀️",
  "Keep smiling, because your smile is precious. 💕",
];

const MEMORIES = [
  "A beautiful beginning 🌷",
  "Little moments, big memories 💗",
  "Every smile tells a story ✨",
  "A chapter worth remembering 🌙",
  "The best is yet to come 🌸",
];

export default function GalaxyBirthday({
  recipientName = "Nadima",
  senderName = "Rafee",
  handle = "rafee_69",
  onSelectPlanet,
}) {
  const [msgIndex, setMsgIndex] = useState(-1);
  const [docked, setDocked] = useState(false);
  const [activePlanet, setActivePlanet] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState("");
  const [revealedNotes, setRevealedNotes] = useState([]);
  const [revealedMemories, setRevealedMemories] = useState([]);
  const [letterOpen, setLetterOpen] = useState(false);
  const [cakeLit, setCakeLit] = useState(false);

  const canvasRef = useRef(null);
  const spinTimer = useRef(null);

  // MESSAGE FLOW

  useEffect(() => {
    if (msgIndex !== CHAT_MESSAGES.length - 1) return;

    const timer = setTimeout(() => setDocked(true), 900);

    return () => clearTimeout(timer);
  }, [msgIndex]);

  // GALAXY BACKGROUND

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const stars = Array.from({ length: 230 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.8 + 0.3,
      speed: Math.random() * 0.0004 + 0.0001,
      alpha: Math.random() * 0.7 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const shootingStars = Array.from({ length: 5 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.7,
      speed: Math.random() * 0.003 + 0.001,
      active: false,
      timer: Math.random() * 400,
    }));

    const draw = (time) => {
      const cx = width * 0.5;
      const cy = docked ? height * 0.49 : height * 0.44;

      ctx.clearRect(0, 0, width, height);

      // Deep galaxy background

      const sky = ctx.createRadialGradient(
        cx, cy, 10, cx, cy, Math.max(width, height) * 0.85
      );

      sky.addColorStop(0, "#25113d");
      sky.addColorStop(0.35, "#160b2b");
      sky.addColorStop(0.7, "#0b0718");
      sky.addColorStop(1, "#03020a");

      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Nebula clouds

      const clouds = [
        [width * 0.2, height * 0.35, 180, "rgba(119,48,183,0.12)"],
        [width * 0.85, height * 0.48, 200, "rgba(226,72,165,0.09)"],
        [width * 0.5, height * 0.8, 230, "rgba(78,58,190,0.12)"],
      ];

      clouds.forEach(([x, y, radius, color]) => {
        const gradient = ctx.createRadialGradient(
          x, y, 0, x, y, radius
        );
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, "transparent");

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      });

      // Twinkling stars

      stars.forEach((star) => {
        star.y -= star.speed;

        if (star.y < 0) {
          star.y = 1;
          star.x = Math.random();
        }

        const opacity =
          star.alpha * (0.5 + 0.5 * Math.sin(time * 0.002 + star.phase));

        ctx.beginPath();
        ctx.arc(
          star.x * width,
          star.y * height,
          star.size,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(255,240,255,${opacity})`;
        ctx.fill();
      });

      // Shooting stars

      shootingStars.forEach((star) => {
        star.timer--;

        if (star.timer <= 0 && !star.active) {
          star.active = true;
          star.x = Math.random();
          star.y = Math.random() * 0.6;
        }

        if (star.active) {
          const x = star.x * width;
          const y = star.y * height;

          const gradient = ctx.createLinearGradient(
            x, y, x - 65, y + 45
          );

          gradient.addColorStop(0, "rgba(255,255,255,0.9)");
          gradient.addColorStop(1, "rgba(255,255,255,0)");

          ctx.strokeStyle = gradient;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 65, y + 45);
          ctx.stroke();

          star.x += star.speed;
          star.y += star.speed * 0.7;

          if (star.x > 1.2) {
            star.active = false;
            star.timer = 200 + Math.random() * 400;
          }
        }
      });

      // Distant glowing planet horizon

      const horizonY = height * 0.96;
      const radius = Math.max(width * 1.15, 520);

      const planetGradient = ctx.createRadialGradient(
        cx,
        horizonY - radius + 70,
        radius - 140,
        cx,
        horizonY + 120,
        radius + 140
      );

      planetGradient.addColorStop(0, "#ffe0ec");
      planetGradient.addColorStop(0.1, "#9148c4");
      planetGradient.addColorStop(0.45, "#3a205f");
      planetGradient.addColorStop(1, "#090513");

      ctx.save();

      ctx.beginPath();
      ctx.arc(
        cx,
        horizonY + radius - 58,
        radius,
        Math.PI * 1.15,
        Math.PI * 1.85
      );

      ctx.strokeStyle = "rgba(255,190,236,0.6)";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#e8a5ff";
      ctx.shadowBlur = 20;
      ctx.stroke();

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();

      ctx.fillStyle = planetGradient;
      ctx.fill();

      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [docked]);

  // INTRO MESSAGE CONTROLS

  const handleScreenTap = () => {
    if (docked || activePlanet) return;

    setMsgIndex((prev) =>
      prev < CHAT_MESSAGES.length - 1 ? prev + 1 : prev
    );
  };

  const handleEnter = (e) => {
    e.stopPropagation();

    if (msgIndex < CHAT_MESSAGES.length - 1) {
      setMsgIndex((prev) => prev + 1);
    } else {
      setDocked(true);
    }
  };

  // PLANET NAVIGATION

  const openPlanet = (planet) => {
    setActivePlanet(planet.id);

    if (typeof onSelectPlanet === "function") {
      onSelectPlanet(planet.id);
    }
  };

  const closePlanet = () => {
    setActivePlanet(null);
  };

  // LUCKY WHEEL

  const spinWheel = () => {
    if (spinning) return;

    setSpinning(true);
    setWheelResult("");

    const results = [
      "A day full of happiness! 💗",
      "A universe of beautiful dreams! ✨",
      "Endless smiles for you! 🌸",
      "Lots of love and blessings! 💕",
      "Your wishes come true! 🌙",
      "A magical year awaits you! 🎂",
    ];

    const selected = results[
      Math.floor(Math.random() * results.length)
    ];

    spinTimer.current = setTimeout(() => {
      setSpinning(false);
      setWheelResult(selected);
    }, 3500);
  };

  // NOTES

  const revealNote = (index) => {
    setRevealedNotes((prev) =>
      prev.includes(index) ? prev : [...prev, index]
    );
  };

  // MEMORIES

  const revealMemory = (index) => {
    setRevealedMemories((prev) =>
      prev.includes(index) ? prev : [...prev, index]
    );
  };

  useEffect(() => {
    return () => clearTimeout(spinTimer.current);
  }, []);

  const visibleMessages =
    msgIndex >= 0
      ? CHAT_MESSAGES.slice(0, msgIndex + 1)
      : [];

  return (
    <section className="gbi-root" onClick={handleScreenTap}>
      <style>{`

        .gbi-root {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          box-sizing: border-box;
          padding: 35px 18px 24px;
          color: white;
          text-align: center;
          font-family: "Trebuchet MS", system-ui, sans-serif;
          background: #080512;
          -webkit-tap-highlight-color: transparent;
        }

        .gbi-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: 0;
          pointer-events: none;
        }

        .gbi-header {
          position: relative;
          z-index: 3;
          transition: opacity .5s, transform .5s;
        }

        .gbi-header.hidden {
          opacity: 0;
          transform: translateY(-20px);
          pointer-events: none;
        }

        .gbi-title {
          margin: 0;
          font-size: clamp(25px, 6vw, 39px);
          font-weight: 900;
          line-height: 1.2;
          background: linear-gradient(120deg,#fff,#e5b4ff,#ffb8db);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          filter: drop-shadow(0 0 15px rgba(199,120,255,.4));
        }

        .gbi-for {
          color: #e8c7fa;
          font-size: 15px;
          margin-top: 10px;
          letter-spacing: 2px;
        }

        .gbi-chat-stack {
          position: fixed;
          top: 75px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 5;
          width: min(90vw, 390px);
          display: flex;
          flex-direction: column;
          gap: 10px;
          pointer-events: none;
        }

        .gbi-msg {
          align-self: flex-start;
          max-width: 90%;
          background: rgba(35,19,59,.9);
          border: 1px solid rgba(225,168,255,.55);
          color: #fff;
          padding: 12px 16px;
          border-radius: 18px 18px 18px 4px;
          font-size: 14px;
          line-height: 1.5;
          text-align: left;
          box-shadow: 0 0 25px rgba(165,85,220,.2);
          animation: gbiMsgIn .4s ease both;
          backdrop-filter: blur(10px);
        }

        @keyframes gbiMsgIn {
          from { opacity: 0; transform: translateY(15px) scale(.94); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .gbi-sun-dock {
          position: fixed;
          left: 50%;
          top: 46%;
          transform: translate(-50%,-50%);
          z-index: 4;
          transition:
            top 1s cubic-bezier(.22,1,.36,1),
            transform 1s cubic-bezier(.22,1,.36,1);
          pointer-events: none;
        }

        .gbi-sun-dock.docked {
          top: 76%;
          transform: translate(-50%,-50%) scale(.65);
        }

        .gbi-sun-spinner {
          position: relative;
          width: 145px;
          height: 145px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: gbiSpin 25s linear infinite;
        }

        .gbi-corona {
          position: absolute;
          inset: -18px;
          border-radius: 50%;
          background: repeating-conic-gradient(
            from 0deg,
            rgba(255,220,130,.8) 0deg 5deg,
            transparent 5deg 17deg
          );
          -webkit-mask-image: radial-gradient(circle,transparent 53%,#000 70%);
          mask-image: radial-gradient(circle,transparent 53%,#000 70%);
        }

        .gbi-sun-sphere {
          width: 112px;
          height: 112px;
          border-radius: 50%;
          background: radial-gradient(
            circle at 30% 25%,
            #fffce5,
            #ffd166 28%,
            #ff8a35 65%,
            #b5179e 100%
          );
          box-shadow:
            0 0 35px rgba(255,183,77,.85),
            0 0 85px rgba(255,107,180,.55),
            inset -12px -12px 25px rgba(100,15,70,.45);
          animation: gbiPulse 3s ease-in-out infinite;
        }

        @keyframes gbiSpin {
          to { transform: rotate(360deg); }
        }

        @keyframes gbiPulse {
          0%,100% { box-shadow: 0 0 35px rgba(255,183,77,.8),0 0 75px rgba(255,107,180,.4); }
          50% { box-shadow: 0 0 55px rgba(255,183,77,1),0 0 110px rgba(255,107,180,.7); }
        }

        .gbi-planets {
          position: fixed;
          inset: 0;
          z-index: 6;
          opacity: 0;
          pointer-events: none;
          transition: opacity .8s ease;
        }

        .gbi-planets.visible {
          opacity: 1;
          pointer-events: auto;
        }

        .gbi-planet-btn {
          position: absolute;
          transform: translate(-50%,-50%);
          min-width: 105px;
          padding: 13px 12px;
          border-radius: 20px;
          border: 1px solid rgba(255,211,128,.65);
          color: white;
          background: linear-gradient(145deg,rgba(53,30,85,.95),rgba(19,11,36,.92));
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 0 20px rgba(190,110,255,.25);
          backdrop-filter: blur(12px);
          animation: planetFloat 4s ease-in-out infinite;
          transition: box-shadow .3s, border-color .3s;
        }

        .gbi-planet-btn:nth-child(2) { animation-delay: .6s; }
        .gbi-planet-btn:nth-child(3) { animation-delay: 1.1s; }
        .gbi-planet-btn:nth-child(4) { animation-delay: 1.7s; }

        .gbi-planet-btn:active {
          transform: translate(-50%,-50%) scale(.92);
        }

        .gbi-planet-btn:hover {
          border-color: #ffd166;
          box-shadow: 0 0 35px rgba(255,180,220,.65);
        }

        .gbi-planet-icon {
          font-size: 29px;
          filter: drop-shadow(0 0 9px rgba(255,194,230,.8));
        }

        @keyframes planetFloat {
          0%,100% { margin-top: 0; }
          50% { margin-top: -12px; }
        }

        .gbi-footer {
          position: relative;
          z-index: 8;
          margin-top: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .gbi-tap-hint {
          color: #e6d0f5;
          font-size: 13px;
          margin: 0;
        }

        .gbi-btn {
          border: 1px solid #e7c47c;
          border-radius: 14px;
          padding: 13px 32px;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 2px;
          color: #fff2c6;
          background: linear-gradient(135deg,#392b29,#171122);
          box-shadow: 0 0 25px rgba(255,201,120,.18);
          cursor: pointer;
          transition: transform .2s, box-shadow .2s;
        }

        .gbi-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 0 30px rgba(255,201,120,.45);
        }

        .gbi-credit {
          font-size: 11px;
          color: rgba(255,220,240,.65);
          letter-spacing: 2px;
        }

        /* PLANET DETAIL PANEL */

        .gbi-overlay {
          position: fixed;
          inset: 0;
          z-index: 20;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: rgba(3,2,10,.83);
          backdrop-filter: blur(13px);
          animation: overlayIn .3s ease;
        }

        @keyframes overlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .gbi-panel {
          width: min(100%,430px);
          max-height: 86dvh;
          overflow-y: auto;
          position: relative;
          padding: 28px 20px;
          border: 1px solid rgba(224,177,255,.55);
          border-radius: 25px;
          background:
            radial-gradient(ellipse at top,#352052,#130d26 60%,#090613);
          box-shadow:
            0 0 40px rgba(164,95,255,.2),
            inset 0 0 30px rgba(173,95,255,.06);
          color: white;
          scrollbar-width: thin;
          scrollbar-color: #8052a9 transparent;
          animation: panelIn .45s cubic-bezier(.22,1,.36,1);
        }

        @keyframes panelIn {
          from { opacity: 0; transform: translateY(25px) scale(.94); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .gbi-close {
          position: absolute;
          top: 13px;
          right: 15px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,.3);
          background: rgba(255,255,255,.08);
          color: white;
          font-size: 21px;
          cursor: pointer;
        }

        .gbi-panel-title {
          font-size: 25px;
          font-weight: 900;
          margin: 5px 0 8px;
          background: linear-gradient(90deg,#ffe1a4,#f4a9e8);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .gbi-panel-subtitle {
          color: #cbb4e7;
          font-size: 13px;
          line-height: 1.6;
          margin-bottom: 23px;
        }

        .gbi-panel-emoji {
          font-size: 54px;
          margin: 10px 0;
          filter: drop-shadow(0 0 16px rgba(255,210,140,.4));
        }

        /* LUCKY ORBIT */

        .gbi-wheel {
          width: min(245px,70vw);
          height: min(245px,70vw);
          border-radius: 50%;
          margin: 22px auto;
          position: relative;
          border: 7px solid #e7c47c;
          background: conic-gradient(
            #e86aa8 0deg 60deg,
            #7d54c8 60deg 120deg,
            #e9a84c 120deg 180deg,
            #b65bc8 180deg 240deg,
            #5d77bd 240deg 300deg,
            #e86aa8 300deg 360deg
          );
          box-shadow: 0 0 30px rgba(232,174,255,.35);
        }

        .gbi-wheel.spinning {
          animation: wheelSpin 3.5s cubic-bezier(.12,.75,.15,1) forwards;
        }

        @keyframes wheelSpin {
          to { transform: rotate(1800deg); }
        }

        .gbi-wheel-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%,-50%);
          width: 54px;
          height: 54px;
          border-radius: 50%;
          background: #fff0cf;
          color: #4c265d;
          border: 4px solid #d5a85d;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 21px;
        }

        .gbi-result {
          min-height: 50px;
          color: #ffe5a5;
          font-size: 16px;
          font-weight: 800;
          margin: 18px 0;
          line-height: 1.5;
        }

        /* NOTES */

        .gbi-note {
          width: 100%;
          padding: 16px;
          margin: 10px 0;
          border-radius: 13px;
          border: 1px solid rgba(223,177,255,.3);
          background: linear-gradient(120deg,rgba(105,65,142,.4),rgba(32,20,57,.7));
          color: #fff0fa;
          text-align: left;
          font-size: 14px;
          cursor: pointer;
          line-height: 1.5;
          transition: background .3s;
        }

        .gbi-note.revealed {
          border-color: #d6a2ff;
          background: rgba(119,70,160,.38);
        }

        /* MEMORIES */

        .gbi-memory-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 12px;
        }

        .gbi-memory {
          min-height: 115px;
          border-radius: 15px;
          border: 1px solid rgba(255,213,151,.5);
          background: linear-gradient(145deg,#3b2455,#171126);
          color: white;
          padding: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 9px;
          font-size: 12px;
          line-height: 1.5;
          cursor: pointer;
        }

        .gbi-memory.revealed {
          background: linear-gradient(145deg,#8b4b9c,#38204e);
          border-color: #ffcae5;
        }

        /* CAKE */

        .gbi-cake {
          position: relative;
          width: 190px;
          height: 190px;
          margin: 10px auto 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          animation: cakeFloat 3s ease-in-out infinite;
        }

        @keyframes cakeFloat {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .gbi-candle {
          width: 9px;
          height: 40px;
          background: repeating-linear-gradient(45deg,#fff,#fff 5px,#f5a6cf 5px,#f5a6cf 10px);
          border-radius: 3px;
          position: absolute;
          top: 25px;
          z-index: 3;
        }

        .gbi-flame {
          position: absolute;
          top: 5px;
          left: -5px;
          width: 19px;
          height: 27px;
          border-radius: 50% 50% 45% 45%;
          background: radial-gradient(circle at 50% 70%,#fff8b2,#ffba42 55%,#ff6b35);
          filter: drop-shadow(0 0 12px #ffca5b);
          animation: flameFlicker .5s ease-in-out infinite alternate;
        }

        @keyframes flameFlicker {
          from { transform: rotate(-7deg) scale(.9); }
          to { transform: rotate(7deg) scale(1.1); }
        }

        .gbi-cake-top {
          position: absolute;
          bottom: 95px;
          width: 125px;
          height: 35px;
          border-radius: 50%;
          background: #ffb9db;
          border: 3px solid #ffe3f0;
          z-index: 2;
        }

        .gbi-cake-body {
          width: 125px;
          height: 75px;
          border-radius: 8px 8px 22px 22px;
          background: linear-gradient(90deg,#a64a9a,#f7a4d0,#a64a9a);
          position: absolute;
          bottom: 25px;
          box-shadow: 0 9px 0 #6b326e;
        }

        .gbi-cake-body::before {
          content: "♥ ♥ ♥";
          position: absolute;
          top: 25px;
          left: 0;
          width: 100%;
          text-align: center;
          color: white;
          font-size: 14px;
        }

        .gbi-cake-base {
          position: absolute;
          bottom: 14px;
          width: 160px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(90deg,#c6a4ff,#fff1dc,#c6a4ff);
          box-shadow: 0 0 15px rgba(224,184,255,.5);
        }

        .gbi-letter {
          padding: 22px 17px;
          border-radius: 15px;
          background: #fff4e6;
          color: #38213b;
          line-height: 1.8;
          font-size: 14px;
          text-align: left;
          animation: panelIn .4s ease;
        }

        .gbi-letter h3 {
          text-align: center;
          color: #bd438c;
          font-size: 21px;
          margin: 0 0 15px;
        }

        @media(max-width:480px) {
          .gbi-root {
            padding: 32px 12px 23px;
          }

          .gbi-planet-btn {
            min-width: 94px;
            padding: 11px 8px;
            font-size: 11px;
          }

          .gbi-planet-icon {
            font-size: 26px;
          }

          .gbi-sun-spinner {
            width: 125px;
            height: 125px;
          }

          .gbi-sun-sphere {
            width: 95px;
            height: 95px;
          }

          .gbi-panel {
            padding: 26px 16px;
          }
        }

      `}</style>

      <canvas
        ref={canvasRef}
        className="gbi-canvas"
        aria-hidden="true"
      />

      {/* HEADER */}

      <header className={`gbi-header ${docked ? "hidden" : ""}`}>
        <h1 className="gbi-title">
          Someone made a whole galaxy
          <br />
          for you ✨
        </h1>

        <p className="gbi-for">
          A little universe for {recipientName} 💗
        </p>
      </header>

      {/* CHAT MESSAGES */}

      {visibleMessages.length > 0 && !docked && (
        <div className="gbi-chat-stack" aria-live="polite">
          {visibleMessages.map((message, index) => (
            <div key={index} className="gbi-msg">
              {message}
            </div>
          ))}
        </div>
      )}

      {/* GALAXY SUN */}

      <div
        className={`gbi-sun-dock ${docked ? "docked" : ""}`}
        aria-hidden="true"
      >
        <div className="gbi-sun-spinner">
          <div className="gbi-corona" />
          <div className="gbi-sun-sphere" />
        </div>
      </div>

      {/* PLANET MAP */}

      <div className={`gbi-planets ${docked ? "visible" : ""}`}>
        {PLANETS.map((planet) => (
          <button
            key={planet.id}
            type="button"
            className="gbi-planet-btn"
            style={{
              top: planet.top,
              left: planet.left,
            }}
            onClick={(e) => {
              e.stopPropagation();
              openPlanet(planet);
            }}
          >
            <span className="gbi-planet-icon">
              {planet.icon}
            </span>

            <span>{planet.name}</span>
          </button>
        ))}
      </div>

      {/* FOOTER */}

      <footer className="gbi-footer">
        {!docked && (
          <>
            <p className="gbi-tap-hint">
              Tap anywhere to continue your journey
            </p>

            <button
              type="button"
              className="gbi-btn"
              onClick={handleEnter}
            >
              ✦ ENTER GALAXY ✦
            </button>
          </>
        )}

        {docked && (
          <p className="gbi-tap-hint">
            Choose a planet and discover your surprises ✨
          </p>
        )}

        <div className="gbi-credit">
          MADE WITH LOVE BY {senderName} · @{handle}
        </div>
      </footer>

      {/* PLANET EXPERIENCES */}

      {activePlanet && (
        <div
          className="gbi-overlay"
          onClick={closePlanet}
        >
          <div
            className="gbi-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gbi-close"
              onClick={closePlanet}
              aria-label="Close"
            >
              ×
            </button>

            {/* LUCKY ORBIT */}

            {activePlanet === "lucky-orbit" && (
              <>
                <div className="gbi-panel-emoji">🎡</div>

                <h2 className="gbi-panel-title">
                  Lucky Orbit
                </h2>

                <p className="gbi-panel-subtitle">
                  Spin the wheel and discover your birthday wish!
                </p>

                <div
                  className={`gbi-wheel ${spinning ? "spinning" : ""}`}
                >
                  <div className="gbi-wheel-center">
                    ✨
                  </div>
                </div>

                <div className="gbi-result">
                  {wheelResult || "Your little surprise is waiting..."}
                </div>

                <button
                  className="gbi-btn"
                  type="button"
                  disabled={spinning}
                  onClick={spinWheel}
                  style={{ opacity: spinning ? .5 : 1 }}
                >
                  {spinning ? "SPINNING..." : "SPIN YOUR LUCK ✨"}
                </button>
              </>
            )}

            {/* NOTE NEBULA */}

            {activePlanet === "note-nebula" && (
              <>
                <div className="gbi-panel-emoji">💌</div>

                <h2 className="gbi-panel-title">
                  Note Nebula
                </h2>

                <p className="gbi-panel-subtitle">
                  Little messages floating through the galaxy.
                  Tap each star to reveal a note.
                </p>

                {NOTES.map((note, index) => {
                  const revealed = revealedNotes.includes(index);

                  return (
                    <button
                      key={index}
                      type="button"
                      className={`gbi-note ${revealed ? "revealed" : ""}`}
                      onClick={() => revealNote(index)}
                    >
                      {revealed
                        ? note
                        : `✦ Star Message ${index + 1} — Tap to reveal`}
                    </button>
                  );
                })}

                <p className="gbi-panel-subtitle" style={{ marginTop: 18 }}>
                  {revealedNotes.length} of {NOTES.length} messages discovered ✨
                </p>
              </>
            )}

            {/* MEMORY MOON */}

            {activePlanet === "memory-moon" && (
              <>
                <div className="gbi-panel-emoji">🌙</div>

                <h2 className="gbi-panel-title">
                  Memory Moon
                </h2>

                <p className="gbi-panel-subtitle">
                  Every beautiful moment deserves a place in the stars.
                  Open the little memory cards.
                </p>

                <div className="gbi-memory-grid">
                  {MEMORIES.map((memory, index) => {
                    const revealed = revealedMemories.includes(index);

                    return (
                      <button
                        key={index}
                        type="button"
                        className={`gbi-memory ${revealed ? "revealed" : ""}`}
                        onClick={() => revealMemory(index)}
                      >
                        <span style={{ fontSize: 25 }}>
                          {revealed ? "💗" : "✦"}
                        </span>

                        <span>
                          {revealed
                            ? memory
                            : `Memory ${index + 1}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="gbi-panel-subtitle" style={{ marginTop: 18 }}>
                  {revealedMemories.length} beautiful memories unlocked 🌸
                </p>
              </>
            )}

            {/* CAKE PLANET */}

            {activePlanet === "cake-planet" && (
              <>
                <div className="gbi-panel-emoji">🎂</div>

                <h2 className="gbi-panel-title">
                  Cake Planet
                </h2>

                <p className="gbi-panel-subtitle">
                  A little birthday celebration made especially for you!
                </p>

                {!letterOpen ? (
                  <>
                    <div className="gbi-cake">
                      <div className="gbi-candle">
                        {cakeLit && <div className="gbi-flame" />}
                      </div>

                      <div className="gbi-cake-top" />
                      <div className="gbi-cake-body" />
                      <div className="gbi-cake-base" />
                    </div>

                    <p className="gbi-panel-subtitle">
                      {cakeLit
                        ? "Make a wish, birthday girl! 💗"
                        : "Light your birthday candle first!"}
                    </p>

                    <button
                      type="button"
                      className="gbi-btn"
                      onClick={() => setCakeLit(true)}
                    >
                      {cakeLit ? "CANDLE IS LIT ✨" : "LIGHT THE CANDLE 🕯️"}
                    </button>

                    {cakeLit && (
                      <button
                        type="button"
                        className="gbi-btn"
                        style={{ marginTop: 14 }}
                        onClick={() => setLetterOpen(true)}
                      >
                        OPEN YOUR LETTER 💌
                      </button>
                    )}
                  </>
                ) : (
                  <div className="gbi-letter">
                    <h3>Happy Birthday, {recipientName}! 💗</h3>

                    Dear {recipientName},

                    <br /><br />

                    Today is your special day, and I hope this new
                    chapter of your life brings you endless happiness,
                    beautiful memories and countless reasons to smile.

                    <br /><br />

                    May every dream in your heart find its way to
                    reality. Keep shining, keep smiling and never
                    forget how special you are.

                    <br /><br />

                    You deserve a universe full of happiness.

                    <br /><br />

                    With lots of warm wishes,

                    <br />

                    <strong>{senderName} ❤️</strong>

                    <br /><br />

                    <div style={{ textAlign: "center", fontSize: 22 }}>
                      ✨ 🌷 🎂 💗 🌙
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
