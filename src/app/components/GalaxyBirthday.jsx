"use client";
import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";

const DEFAULT_CONFIG = {
  recipientName: "Nasima",
  senderName: "Rafee",
  handle: "rafee_69",
  birthdayDate: "08/02/2027",

  wheelSegments: [
    { label: "Soft Smiles", color: "#ff5c8a", message: "Endless soft smiles and zero bad days this year." },
    { label: "Dream Come True", color: "#9b5de5", message: "Every quiet wish you made tonight finds its way to you." },
    { label: "Peace & Coffee", color: "#00bbf9", message: "Warm mornings, good music, and unshakeable peace." },
    { label: "Golden Era", color: "#f15bb5", message: "Your brightest, prettiest chapter officially begins now." },
    { label: "Lucky Star", color: "#fee440", message: "Unexpected good news and gentle surprises all year long." },
    { label: "Pure Joy", color: "#00f5d4", message: "Laughter that stays long after the night is over." },
  ],

  memories: [
    {
      id: "m1",
      title: "First Spark",
      date: "Memory 01",
      caption: "The moment ordinary days quietly started feeling brighter.",
      x: 22,
      y: 34,
    },
    {
      id: "m2",
      title: "Quiet Laughter",
      date: "Memory 02",
      caption: "Small conversations that somehow made the heaviest days feel light.",
      x: 72,
      y: 28,
    },
    {
      id: "m3",
      title: "Favorite View",
      date: "Memory 03",
      caption: "Every photo, every glance, every smile worth saving forever.",
      x: 34,
      y: 66,
    },
    {
      id: "m4",
      title: "Always You",
      date: "Memory 04",
      caption: "Even across a whole galaxy of stars, I would still find you first.",
      x: 76,
      y: 62,
    },
  ],

  nebulaNotes: [
    {
      id: "n1",
      title: "Rock 01 • Light",
      note: "Even from lightyears away, your smile is still my favorite view.",
    },
    {
      id: "n2",
      title: "Rock 02 • Magic",
      note: "You turn ordinary moments into memories I never want to lose.",
    },
    {
      id: "n3",
      title: "Rock 03 • Peace",
      note: "May 2027 treat your heart gently and bring you everything you deserve.",
    },
    {
      id: "n4",
      title: "Rock 04 • Promise",
      note: "Happy 08/02/2027, Nasima. Keep shining quietly and brightly—just as you are.",
    },
  ],

  finalMessage:
    "If I could build a quiet corner of the universe just to keep your peace safe, I would name every star after the days you smiled. Happy Birthday, Nasima—may this new orbit bring you warmth, wonder, and everything good.",
};

function createPlanetTexture(primary, secondary, accent) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, primary);
  grad.addColorStop(0.5, secondary);
  grad.addColorStop(1, accent);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 18; i++) {
    const y = (i / 18) * size;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(10,5,28,0.14)";
    ctx.fillRect(0, y, size, 12 + (i % 4) * 6);
  }

  for (let i = 0; i < 28; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 10 + Math.random() * 34;
    const spot = ctx.createRadialGradient(x, y, 2, x, y, r);
    spot.addColorStop(0, "rgba(255,220,245,0.16)");
    spot.addColorStop(1, "rgba(255,220,245,0)");
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function SpaceCanvas({ scene = "welcome" }) {
  const mountRef = useRef(null);
  const targetCameraZ = useRef(7.2);
  const targetPlanetY = useRef(-3.35);
  const targetPlanetScale = useRef(1.35);

  useEffect(() => {
    if (scene === "welcome") {
      targetCameraZ.current = 7.2;
      targetPlanetY.current = -3.35;
      targetPlanetScale.current = 1.35;
    } else if (scene === "map") {
      targetCameraZ.current = 9.0;
      targetPlanetY.current = -4.2;
      targetPlanetScale.current = 1.1;
    } else if (scene === "cake" || scene === "finale") {
      targetCameraZ.current = 6.6;
      targetPlanetY.current = -2.8;
      targetPlanetScale.current = 1.25;
    } else {
      targetCameraZ.current = 8.0;
      targetPlanetY.current = -4.6;
      targetPlanetScale.current = 0.95;
    }
  }, [scene]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    container.appendChild(renderer.domElement);

    const threeScene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || window.innerWidth) /
        (container.clientHeight || window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.2, 7.2);

    threeScene.add(new THREE.AmbientLight(0x8866cc, 0.75));

    const keyLight = new THREE.PointLight(0xffb6e1, 2.2, 30);
    keyLight.position.set(4, 5, 6);
    threeScene.add(keyLight);

    const rimLight = new THREE.PointLight(0x4cc9f0, 1.8, 25);
    rimLight.position.set(-5, -2, 3);
    threeScene.add(rimLight);

    const starCount = 1100;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#ffd6e7"),
      new THREE.Color("#c8b6ff"),
      new THREE.Color("#90e0ef"),
    ];

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 34;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      starPositions[i * 3 + 2] = -2 - Math.random() * 24;
      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    threeScene.add(stars);

    const planetTex = createPlanetTexture("#4a1c7c", "#24114f", "#1d4e89");
    const planetGeo = new THREE.SphereGeometry(2.3, 48, 48);
    const planetMat = new THREE.MeshStandardMaterial({
      map: planetTex,
      roughness: 0.65,
      metalness: 0.15,
      emissive: new THREE.Color("#2b1055"),
      emissiveIntensity: 0.55,
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    planet.position.set(0, -3.35, -1.5);
    threeScene.add(planet);

    const ringGeo = new THREE.RingGeometry(2.9, 3.6, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffa6e1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI * 0.42;
    ring.rotation.y = Math.PI * 0.08;
    planet.add(ring);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      stars.rotation.y += 0.00025;
      stars.rotation.x += 0.00008;
      planet.rotation.y += 0.0018;

      camera.position.z += (targetCameraZ.current - camera.position.z) * 0.04;
      planet.position.y += (targetPlanetY.current - planet.position.y) * 0.04;
      const s = planet.scale.x + (targetPlanetScale.current - planet.scale.x) * 0.04;
      planet.scale.set(s, s, s);

      renderer.render(threeScene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      starGeo.dispose();
      starMat.dispose();
      planetGeo.dispose();
      planetMat.dispose();
      planetTex.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        background:
          "radial-gradient(circle at 50% 25%, #231144 0%, #0d0821 55%, #04020b 100%)",
      }}
      aria-hidden="true"
    />
  );
}

export default function GalaxyBirthday({
  config = DEFAULT_CONFIG,
  onComplete,
}) {
  const [scene, setScene] = useState("welcome");
  // Scenes: "welcome" | "map" | "lucky" | "memory" | "nebula" | "cake" | "finale"
  const [visited, setVisited] = useState([]);

  // Lucky Orbit
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState(null);

  // Memory Moon
  const [activeMemory, setActiveMemory] = useState(config.memories[0]);

  // Note Nebula
  const [activeNote, setActiveNote] = useState(config.nebulaNotes[0]);

  // Cake Planet
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const allCandlesOut = candlesLit.every((lit) => !lit);

  // Finale Fireworks Canvas
  const fxCanvasRef = useRef(null);

  const markVisited = (id) => {
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const openScene = (id) => {
    setScene(id);
    if (["lucky", "memory", "nebula", "cake"].includes(id)) {
      markVisited(id);
    }
  };

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    const count = config.wheelSegments.length;
    const idx = Math.floor(Math.random() * count);
    const slice = 360 / count;
    const target = 1440 + idx * slice + slice / 2;
    setWheelAngle((prev) => prev + target);

    setTimeout(() => {
      setWheelResult(config.wheelSegments[idx]);
      setSpinning(false);
    }, 3200);
  };

  const toggleCandle = (i) => {
    setCandlesLit((prev) => {
      const next = [...prev];
      next[i] = false;
      return next;
    });
  };

  useEffect(() => {
    if (scene !== "finale") return;
    const canvas = fxCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = [];
    const spawnBurst = () => {
      const x = Math.random() * window.innerWidth;
      const y = 70 + Math.random() * (window.innerHeight * 0.42);
      const colors = ["#ff5c8a", "#ffd166", "#90e0ef", "#c77dff", "#ffffff"];
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 36; i++) {
        const a = (Math.PI * 2 * i) / 36 + Math.random() * 0.1;
        const speed = 1.4 + Math.random() * 3.8;
        particles.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          alpha: 1,
          color,
        });
      }
    };

    const burstTimer = setInterval(spawnBurst, 850);
    spawnBurst();

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      clearInterval(burstTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [scene]);

  const planets = [
    { id: "lucky", title: "Lucky Orbit", sub: "Spin the wheel", color: "#ff7aa8" },
    { id: "memory", title: "Memory Moon", sub: "Tap glowing stars", color: "#90e0ef" },
    { id: "nebula", title: "Note Nebula", sub: "Hidden rock notes", color: "#ffd166" },
    { id: "cake", title: "Cake Planet", sub: "Make a wish", color: "#c77dff" },
  ];

  return (
    <div className="bgx-container">
      <style>{`
        .bgx-container {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          overflow: hidden;
          color: #f8f5ff;
          font-family: "Trebuchet MS", system-ui, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px 16px 40px;
          box-sizing: border-box;
          text-align: center;
        }
        .bgx-stage {
          position: relative;
          z-index: 2;
          width: min(100%, 620px);
          animation: bgxFadeIn 0.55s ease;
        }
        @keyframes bgxFadeIn {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .bgx-glow-title {
          margin: 0 0 10px;
          font-size: clamp(1.9rem, 6.5vw, 3rem);
          font-weight: 800;
          letter-spacing: -0.02em;
          text-shadow: 0 0 28px rgba(255, 138, 200, 0.65);
        }
        .bgx-sub {
          margin: 0 auto 24px;
          max-width: 440px;
          font-size: 0.98rem;
          line-height: 1.55;
          color: rgba(244, 236, 255, 0.84);
        }
        .bgx-btn {
          border: none;
          border-radius: 999px;
          padding: 13px 30px;
          font-size: 0.96rem;
          font-weight: 800;
          cursor: pointer;
          color: #1a0b2e;
          background: linear-gradient(135deg, #ffe082, #ff7aa8);
          box-shadow: 0 10px 28px rgba(255, 122, 168, 0.4);
          transition: transform 0.18s ease;
        }
        .bgx-btn:hover { transform: translateY(-2px); }
        .bgx-ghost {
          background: rgba(255, 255, 255, 0.08);
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.22);
          box-shadow: none;
        }
        .bgx-char {
          width: 112px;
          height: 112px;
          margin: 0 auto 20px;
          border-radius: 50%;
          background: radial-gradient(circle at 32% 28%, #fffbe0, #ffd166 36%, #ff7b00 76%, #b5179e 100%);
          box-shadow: 0 0 42px rgba(255, 190, 92, 0.85), 0 0 88px rgba(255, 107, 150, 0.45);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          animation: bgxFloat 3.2s ease-in-out infinite;
        }
        .bgx-eyes { display: flex; gap: 18px; color: #361020; font-weight: 900; }
        .bgx-smile { width: 18px; height: 8px; border-bottom: 3px solid #361020; border-radius: 0 0 14px 14px; }
        @keyframes bgxFloat { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-10px);} }

        .bgx-planet-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }
        .bgx-planet-node {
          background: rgba(20, 12, 42, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 22px;
          padding: 18px 12px;
          color: #fff;
          cursor: pointer;
          backdrop-filter: blur(10px);
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .bgx-planet-node:hover { transform: translateY(-4px); border-color: rgba(255, 210, 130, 0.7); }
        .bgx-orb {
          width: 58px;
          height: 58px;
          border-radius: 50%;
          margin: 0 auto 10px;
          box-shadow: 0 0 24px currentColor;
        }
        .bgx-panel {
          background: rgba(18, 11, 38, 0.78);
          border: 1px solid rgba(255, 215, 240, 0.2);
          border-radius: 24px;
          padding: 22px 18px;
          backdrop-filter: blur(12px);
          margin-bottom: 18px;
        }
        .bgx-wheel-wrap { position: relative; width: 210px; height: 210px; margin: 0 auto 18px; }
        .bgx-pointer {
          position: absolute;
          top: -12px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 10px solid transparent;
          border-right: 10px solid transparent;
          border-top: 18px solid #ffe082;
          z-index: 3;
        }
        .bgx-wheel {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 4px solid #ffe082;
          background: conic-gradient(#ff5c8a 0 60deg, #9b5de5 60deg 120deg, #00bbf9 120deg 180deg, #f15bb5 180deg 240deg, #fee440 240deg 300deg, #00f5d4 300deg 360deg);
          transition: transform 3.1s cubic-bezier(0.18, 0.89, 0.22, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 36px rgba(155, 93, 229, 0.45);
        }
        .bgx-wheel-core {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #ffd6e7, #6d28d9);
          box-shadow: 0 0 18px rgba(255, 255, 255, 0.45);
        }
        .bgx-star-field {
          position: relative;
          height: 190px;
          border-radius: 20px;
          background: radial-gradient(circle at 50% 40%, rgba(144,224,239,0.16), rgba(8,4,22,0.5));
          border: 1px solid rgba(144, 224, 239, 0.24);
          margin-bottom: 14px;
        }
        .bgx-star-btn {
          position: absolute;
          transform: translate(-50%, -50%);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 2px solid #90e0ef;
          background: radial-gradient(circle, #ffffff, #4cc9f0);
          box-shadow: 0 0 22px #4cc9f0;
          cursor: pointer;
          transition: transform 0.2s ease;
        }
        .bgx-star-btn:hover { transform: translate(-50%, -50%) scale(1.22); }
        .bgx-rock-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 14px;
        }
        .bgx-rock-btn {
          padding: 14px 10px;
          border-radius: 18px;
          border: 1px solid rgba(255, 209, 102, 0.35);
          background: linear-gradient(145deg, rgba(64, 46, 98, 0.8), rgba(26, 18, 46, 0.9));
          color: #ffe8a3;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 0 18px rgba(255, 209, 102, 0.16);
        }
        .bgx-cake {
          width: 190px;
          margin: 12px auto 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: bgxFloat 3.6s ease-in-out infinite;
        }
        .bgx-candles { display: flex; gap: 22px; margin-bottom: -4px; z-index: 2; }
        .bgx-candle { display: flex; flex-direction: column; align-items: center; cursor: pointer; }
        .bgx-flame {
          width: 14px;
          height: 24px;
          border-radius: 50% 50% 35% 35%;
          background: radial-gradient(circle at 50% 70%, #ff9f1c, #ffd166 55%, #fff 100%);
          box-shadow: 0 0 18px #ffd166;
          animation: bgxFlicker 0.32s infinite alternate;
        }
        @keyframes bgxFlicker { from { transform: scale(0.92); } to { transform: scale(1.08); } }
        .bgx-stick { width: 12px; height: 42px; border-radius: 6px; background: linear-gradient(180deg, #fff, #ff8fab); }
        .bgx-tier-top { width: 128px; height: 36px; border-radius: 14px 14px 6px 6px; background: linear-gradient(180deg, #ffd6e7, #c77dff); box-shadow: inset 0 -4px 0 rgba(0,0,0,0.12); }
        .bgx-tier-bottom { width: 176px; height: 48px; border-radius: 12px 12px 18px 18px; background: linear-gradient(180deg, #9b5de5, #4a1c7c); box-shadow: 0 16px 32px rgba(199, 125, 255, 0.35); }
        .bgx-fx { position: fixed; inset: 0; pointer-events: none; z-index: 1; }
      `}</style>

      <SpaceCanvas scene={scene} />
      {scene === "finale" && <canvas ref={fxCanvasRef} className="bgx-fx" />}

      {scene === "welcome" && (
        <div className="bgx-stage">
          <p style={{ letterSpacing: "0.22em", fontSize: "0.78rem", color: "#ffbfd6", marginBottom: 8 }}>
            HEY, {config.recipientName.toUpperCase()}!
          </p>
          <h1 className="bgx-glow-title">Someone made a whole galaxy for you.</h1>
          <div className="bgx-char" aria-hidden="true">
            <div className="bgx-eyes"><span>•</span><span>•</span></div>
            <div className="bgx-smile" />
          </div>
          <p className="bgx-sub">
            For {config.recipientName} • {config.birthdayDate}
          </p>
          <button type="button" className="bgx-btn" onClick={() => setScene("map")}>
            Start Galaxy
          </button>
        </div>
      )}

      {scene === "map" && (
        <div className="bgx-stage">
          <h1 className="bgx-glow-title">{config.recipientName}&apos;s Galaxy</h1>
          <p className="bgx-sub">Tap each floating planet to explore your birthday universe.</p>

          <div className="bgx-planet-grid">
            {planets.map((p) => (
              <button key={p.id} type="button" className="bgx-planet-node" onClick={() => openScene(p.id)}>
                <div
                  className="bgx-orb"
                  style={{
                    color: p.color,
                    background: `radial-gradient(circle at 32% 30%, #ffffff, ${p.color} 52%, #1a0b2e 100%)`,
                  }}
                />
                <strong>{p.title}</strong>
                <div style={{ fontSize: "0.78rem", opacity: 0.72, marginTop: 4 }}>
                  {visited.includes(p.id) ? "Explored" : p.sub}
                </div>
              </button>
            ))}
          </div>

          <button type="button" className="bgx-btn" onClick={() => setScene("finale")}>
            Open Grand Finale
          </button>
        </div>
      )}

      {scene === "lucky" && (
        <div className="bgx-stage">
          <h1 className="bgx-glow-title">Lucky Orbit</h1>
          <div className="bgx-panel">
            <div className="bgx-wheel-wrap">
              <div className="bgx-pointer" />
              <div className="bgx-wheel" style={{ transform: `rotate(${wheelAngle}deg)` }}>
                <div className="bgx-wheel-core" />
              </div>
            </div>
            <p className="bgx-sub" style={{ marginBottom: 16 }}>
              {wheelResult ? `${wheelResult.label}: ${wheelResult.message}` : "Spin the wheel to reveal your birthday blessing."}
            </p>
            <button type="button" className="bgx-btn" onClick={spinWheel} disabled={spinning}>
              {spinning ? "Spinning..." : "Spin Wheel"}
            </button>
          </div>
          <button type="button" className="bgx-btn bgx-ghost" onClick={() => setScene("map")}>
            Back to Galaxy Map
          </button>
        </div>
      )}

      {scene === "memory" && (
        <div className="bgx-stage">
          <h1 className="bgx-glow-title">Memory Moon</h1>
          <div className="bgx-panel">
            <div className="bgx-star-field">
              {config.memories.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="bgx-star-btn"
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                  onClick={() => setActiveMemory(m)}
                  aria-label={m.title}
                />
              ))}
            </div>
            <strong style={{ color: "#90e0ef" }}>{activeMemory.title}</strong>
            <p className="bgx-sub" style={{ marginTop: 8, marginBottom: 0 }}>{activeMemory.caption}</p>
          </div>
          <button type="button" className="bgx-btn bgx-ghost" onClick={() => setScene("map")}>
            Back to Galaxy Map
          </button>
        </div>
      )}

      {scene === "nebula" && (
        <div className="bgx-stage">
          <h1 className="bgx-glow-title">Note Nebula</h1>
          <div className="bgx-panel">
            <div className="bgx-rock-grid">
              {config.nebulaNotes.map((n) => (
                <button key={n.id} type="button" className="bgx-rock-btn" onClick={() => setActiveNote(n)}>
                  {n.title}
                </button>
              ))}
            </div>
            <p className="bgx-sub" style={{ marginBottom: 0 }}>{activeNote.note}</p>
          </div>
          <button type="button" className="bgx-btn bgx-ghost" onClick={() => setScene("map")}>
            Back to Galaxy Map
          </button>
        </div>
      )}

      {scene === "cake" && (
        <div className="bgx-stage">
          <h1 className="bgx-glow-title">Make a wish, {config.recipientName}!</h1>
          <div className="bgx-panel">
            <div className="bgx-cake">
              <div className="bgx-candles">
                {candlesLit.map((lit, i) => (
                  <div key={i} className="bgx-candle" onClick={() => toggleCandle(i)}>
                    {lit ? <div className="bgx-flame" /> : <div style={{ height: 24, opacity: 0.4 }}>•</div>}
                    <div className="bgx-stick" />
                  </div>
                ))}
              </div>
              <div className="bgx-tier-top" />
              <div className="bgx-tier-bottom" />
            </div>
            <p className="bgx-sub" style={{ marginBottom: 14 }}>
              {allCandlesOut ? "All wishes sent into orbit." : "Tap each candle flame to blow it out."}
            </p>
            <button type="button" className="bgx-btn" onClick={() => setScene("finale")}>
              See Final Celebration
            </button>
          </div>
          <button type="button" className="bgx-btn bgx-ghost" onClick={() => setScene("map")}>
            Back to Galaxy Map
          </button>
        </div>
      )}

      {scene === "finale" && (
        <div className="bgx-stage">
          <h1 className="bgx-glow-title" style={{ letterSpacing: "0.08em" }}>
            HAPPY BIRTHDAY
          </h1>
          <div className="bgx-cake">
            <div className="bgx-tier-top" />
            <div className="bgx-tier-bottom" />
          </div>
          <div className="bgx-panel">
            <p className="bgx-sub" style={{ marginBottom: 10 }}>{config.finalMessage}</p>
            <small style={{ color: "#ffbfd6" }}>
              — {config.senderName} (@{config.handle})
            </small>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="bgx-btn bgx-ghost" onClick={() => setScene("map")}>
              Replay Galaxy
            </button>
            {typeof onComplete === "function" && (
              <button type="button" className="bgx-btn" onClick={onComplete}>
                Finish
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
