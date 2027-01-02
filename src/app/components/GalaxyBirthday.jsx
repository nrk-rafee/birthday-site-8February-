
"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AnimatePresence, motion } from "motion/react";

const PLANETS = [
  { id: "lucky-orbit", name: "Lucky Orbit", subtitle: "A little luck is waiting", color: "#ffb45e", position: [-4, 1.1, 0] },
  { id: "note-nebula", name: "Note Nebula", subtitle: "Messages from the universe", color: "#d18bff", position: [4, 1.2, -1] },
  { id: "memory-moon", name: "Memory Moon", subtitle: "Little moments to remember", color: "#8cbcff", position: [-3, -2, -1] },
  { id: "cake-planet", name: "Cake Planet", subtitle: "Make a birthday wish", color: "#ff80bd", position: [3, -2, 0] },
];

const MESSAGES = [
  "Surprise Nasima, it's me Rafee 💗",
  "I made you a whole galaxy for your birthday ✨",
  "Come on, let me show you around 🌙",
];

const NOTES = [
  "You make ordinary moments feel magical. 💗",
  "May your life always shine brighter than the stars. ✨",
  "You deserve all the happiness in this universe. 🌸",
  "Some people are like sunshine. You are one of them. ☀️",
  "Never stop being the beautiful person you are. 💕",
  "A little reminder: you are special. 🌙",
];

const MEMORIES = [
  "Some moments become beautiful memories without even trying. 🌷",
  "A little smile can make an ordinary day unforgettable. 💗",
  "Every little moment has its own magic. ✨",
  "Some chapters are worth reading again and again. 🌙",
  "May the next chapter be even more beautiful. 🌸",
];

function makePlanet(radius, color, roughness = 0.85) {
  const geometry = new THREE.SphereGeometry(radius, 48, 48);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.12,
  });

  return new THREE.Mesh(geometry, material);
}

function createGalaxyScene(canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#070414");
  scene.fog = new THREE.FogExp2("#09051b", 0.025);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  camera.position.set(0, 0, 13);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  scene.add(new THREE.AmbientLight("#a99bff", 1.6));

  const purpleLight = new THREE.PointLight("#a855f7", 100, 35);
  purpleLight.position.set(-5, 4, 5);
  scene.add(purpleLight);

  const blueLight = new THREE.PointLight("#3b82f6", 90, 35);
  blueLight.position.set(5, -3, 4);
  scene.add(blueLight);

  const pinkLight = new THREE.PointLight("#ff65b5", 75, 25);
  pinkLight.position.set(0, 5, -3);
  scene.add(pinkLight);

  // Star field
  const starCount = 1300;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 65;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 45;
    starPositions[i * 3 + 2] = -Math.random() * 35;
    starSizes[i] = Math.random() * 1.8 + 0.3;
  }

  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(starPositions, 3)
  );

  const starMaterial = new THREE.PointsMaterial({
    color: "#ffffff",
    size: 0.055,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  });

  const stars = new THREE.Points(starGeometry, starMaterial);
  scene.add(stars);

  // Nebula clouds
  const nebulaGroup = new THREE.Group();

  [
    { color: "#7928ca", x: -5, y: 3, scale: 3.5 },
    { color: "#e84393", x: 5, y: -2, scale: 3 },
    { color: "#3155c9", x: 0, y: -5, scale: 4 },
  ].forEach((item) => {
    const cloud = new THREE.Mesh(
      new THREE.SphereGeometry(item.scale, 24, 24),
      new THREE.MeshBasicMaterial({
        color: item.color,
        transparent: true,
        opacity: 0.11,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    cloud.position.set(item.x, item.y, -10);
    nebulaGroup.add(cloud);
  });

  scene.add(nebulaGroup);

  // Central glowing planet
  const centralGroup = new THREE.Group();
  const centralPlanet = makePlanet(1.35, "#a34bd8", 0.55);
  centralGroup.add(centralPlanet);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.48, 48, 48),
    new THREE.MeshBasicMaterial({
      color: "#c77dff",
      transparent: true,
      opacity: 0.13,
      side: THREE.BackSide,
    })
  );

  centralGroup.add(atmosphere);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.035, 12, 120),
    new THREE.MeshBasicMaterial({
      color: "#e7b7ff",
      transparent: true,
      opacity: 0.8,
    })
  );

  ring.rotation.x = Math.PI / 2.7;
  centralGroup.add(ring);
  scene.add(centralGroup);

  // Four individual planets
  const planetGroup = new THREE.Group();
  const planetMeshes = [];

  PLANETS.forEach((planet, index) => {
    const group = new THREE.Group();
    const sphere = makePlanet(
      index % 2 === 0 ? 0.62 : 0.7,
      planet.color
    );

    group.add(sphere);

    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(index % 2 === 0 ? 0.72 : 0.8, 32, 32),
      new THREE.MeshBasicMaterial({
        color: planet.color,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
      })
    );

    group.add(glow);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.018, 8, 80),
      new THREE.MeshBasicMaterial({
        color: planet.color,
        transparent: true,
        opacity: 0.65,
      })
    );

    orbitRing.rotation.x = Math.PI / 2.5;
    group.add(orbitRing);

    group.position.set(...planet.position);
    group.userData.index = index;

    planetGroup.add(group);
    planetMeshes.push(group);
  });

  scene.add(planetGroup);

  // Cake objects
  const cakeGroup = new THREE.Group();

  const cakeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.3, 0.65, 48),
    new THREE.MeshStandardMaterial({
      color: "#ff85bd",
      roughness: 0.45,
    })
  );

  cakeBase.position.y = 0;
  cakeGroup.add(cakeBase);

  const cakeTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.05, 0.48, 48),
    new THREE.MeshStandardMaterial({
      color: "#ffe2f0",
      roughness: 0.4,
    })
  );

  cakeTop.position.y = 0.55;
  cakeGroup.add(cakeTop);

  const icing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.12, 16, 80),
    new THREE.MeshStandardMaterial({ color: "#ffffff" })
  );

  icing.rotation.x = Math.PI / 2;
  icing.position.y = 0.78;
  cakeGroup.add(icing);

  const candles = [];

  for (let i = 0; i < 5; i++) {
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.65, 12),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? "#b68cff" : "#ffdb75",
      })
    );

    candle.position.set((i - 2) * 0.32, 1.22, 0);
    cakeGroup.add(candle);

    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#ffb52e" })
    );

    flame.position.set((i - 2) * 0.32, 1.6, 0);
    flame.scale.y = 1.7;
    cakeGroup.add(flame);
    candles.push(flame);
  }

  cakeGroup.position.set(0, -1.5, 1);
  cakeGroup.visible = false;
  scene.add(cakeGroup);

  const clock = new THREE.Clock();

  let animationFrame = 0;
  let disposed = false;

  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  };

  window.addEventListener("resize", resize);

  const animate = () => {
    if (disposed) return;

    animationFrame = requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    stars.rotation.y = elapsed * 0.008;
    stars.rotation.x = Math.sin(elapsed * 0.1) * 0.04;

    centralGroup.rotation.y = elapsed * 0.16;
    centralGroup.position.y = Math.sin(elapsed * 0.6) * 0.12;

    ring.rotation.z = elapsed * 0.12;

    planetMeshes.forEach((planet, index) => {
      planet.rotation.y = elapsed * (0.2 + index * 0.04);
      planet.position.y =
        PLANETS[index].position[1] +
        Math.sin(elapsed * 0.8 + index) * 0.13;
    });

    nebulaGroup.rotation.z = Math.sin(elapsed * 0.08) * 0.08;

    cakeGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.12;
    cakeGroup.position.y = -1.5 + Math.sin(elapsed * 1.1) * 0.1;

    candles.forEach((flame, index) => {
      flame.scale.y = 1.5 + Math.sin(elapsed * 9 + index) * 0.35;
    });

    renderer.render(scene, camera);
  };

  animate();

  return {
    scene,
    camera,
    renderer,
    centralGroup,
    planetGroup,
    planetMeshes,
    cakeGroup,
    dispose() {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);

      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach((material) => material.dispose());
        }
      });

      renderer.dispose();
    },
  };
}

function GalaxyBackground({ activeScene }) {
  const canvasRef = useRef(null);
  const worldRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const world = createGalaxyScene(canvasRef.current);
    worldRef.current = world;

    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    const isMap = activeScene === "map";
    const isCake = activeScene === "cake" || activeScene === "finale";

    world.centralGroup.visible =
      activeScene === "welcome" || isMap;

    world.planetGroup.visible = isMap;
    world.cakeGroup.visible = isCake;

    if (activeScene === "welcome") {
      world.camera.position.set(0, 0, 13);
    } else if (isMap) {
      world.camera.position.set(0, 0, 13);
    } else if (isCake) {
      world.camera.position.set(0, 0, 8);
    } else {
      world.camera.position.set(0, 0, 13);
    }

    world.camera.lookAt(0, 0, 0);
  }, [activeScene]);

  return <canvas ref={canvasRef} className="gb-canvas" />;
}

function SceneTitle({ eyebrow, title, description }) {
  return (
    <motion.div
      className="gb-scene-title"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      <span className="gb-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </motion.div>
  );
}

function LuckyOrbit({ onBack }) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState("");

  const rewards = [
    "A year full of happiness 💗",
    "Endless beautiful memories ✨",
    "All your dreams come true 🌙",
    "A thousand reasons to smile 🌸",
    "A magical new chapter 💫",
    "Lots of love and laughter 💕",
  ];

  const spin = () => {
    if (spinning) return;

    setSpinning(true);
    setResult("");

    const extra = 1800 + Math.random() * 1200;
    setRotation((old) => old + extra);

    setTimeout(() => {
      setResult(rewards[Math.floor(Math.random() * rewards.length)]);
      setSpinning(false);
    }, 4200);
  };

  return (
    <div className="gb-subscene">
      <SceneTitle
        eyebrow="PLANET 01 · LUCKY ORBIT"
        title="A little spin of happiness"
        description="The universe has a little birthday wish for you."
      />

      <div className="gb-wheel-wrap">
        <motion.div
          className="gb-wheel"
          animate={{ rotate: rotation }}
          transition={{
            duration: 4.2,
            ease: [0.12, 0.75, 0.15, 1],
          }}
        >
          {rewards.map((reward, index) => (
            <div
              key={index}
              className="gb-wheel-slice"
              style={{
                transform: `rotate(${index * 60}deg)`,
                background: index % 2
                  ? "linear-gradient(90deg,#7133a0,#b96ce8)"
                  : "linear-gradient(90deg,#a52f85,#ec72b7)",
              }}
            >
              <span>{["♥", "✦", "☾", "✧", "★", "♡"][index]}</span>
            </div>
          ))}
          <div className="gb-wheel-center">✦</div>
        </motion.div>
        <div className="gb-wheel-pointer">▼</div>
      </div>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            className="gb-result"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {result}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="gb-button"
        onClick={spin}
        disabled={spinning}
      >
        {spinning ? "SPINNING..." : "SPIN YOUR LUCK ✨"}
      </button>

      <button className="gb-back" onClick={onBack}>
        ← Back to Galaxy
      </button>
    </div>
  );
}

function MemoryMoon({ onBack }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="gb-subscene">
      <SceneTitle
        eyebrow="PLANET 02 · MEMORY MOON"
        title="Little moments, forever"
        description="Touch a glowing star to discover a little memory."
      />

      <div className="gb-memory-sky">
        <div className="gb-moon">☾</div>

        {MEMORIES.map((memory, index) => (
          <motion.button
            key={index}
            className={`gb-memory-star star-${index}`}
            onClick={() => setSelected(index)}
            animate={{
              opacity: [0.55, 1, 0.55],
              scale: [0.85, 1.2, 0.85],
            }}
            transition={{
              duration: 1.8 + index * 0.3,
              repeat: Infinity,
            }}
          >
            ✦
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {selected !== null && (
          <motion.div
            className="gb-message-card"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <span>✧ A LITTLE MEMORY ✧</span>
            <p>{MEMORIES[selected]}</p>
            <button onClick={() => setSelected(null)}>Close</button>
          </motion.div>
        )}
      </AnimatePresence>

      <button className="gb-back" onClick={onBack}>
        ← Back to Galaxy
      </button>
    </div>
  );
}

function NoteNebula({ onBack }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="gb-subscene">
      <SceneTitle
        eyebrow="PLANET 03 · NOTE NEBULA"
        title="Letters from the stars"
        description="Open a floating space crystal. Each one has a message."
      />

      <div className="gb-notes">
        {NOTES.map((note, index) => (
          <motion.button
            key={index}
            className="gb-note-rock"
            style={{ "--rock-index": index }}
            animate={{
              y: [0, -12, 0],
              rotate: [-5, 5, -5],
            }}
            transition={{
              duration: 3 + index * 0.3,
              repeat: Infinity,
            }}
            onClick={() => setSelected(index)}
          >
            <span>✧</span>
            <small>MESSAGE {index + 1}</small>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {selected !== null && (
          <motion.div
            className="gb-message-card"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <span>✦ A MESSAGE FOR YOU ✦</span>
            <p>{NOTES[selected]}</p>
            <button onClick={() => setSelected(null)}>Close</button>
          </motion.div>
        )}
      </AnimatePresence>

      <button className="gb-back" onClick={onBack}>
        ← Back to Galaxy
      </button>
    </div>
  );
}

function CakePlanet({ recipientName, onFinish, onBack }) {
  const [wished, setWished] = useState(false);

  return (
    <div className="gb-subscene gb-cake-scene">
      <SceneTitle
        eyebrow="PLANET 04 · CAKE PLANET"
        title={`Make a wish, ${recipientName}!`}
        description="A little birthday magic is waiting for you."
      />

      <div className="gb-cake-stage">
        <div className="gb-cake-glow" />

        <div className="gb-cake-emoji">
          <div className="gb-cake-candles">🕯️ 🕯️ 🕯️</div>
          <div className="gb-cake-top">✦ ✧ ✦</div>
          <div className="gb-cake-body">🎂</div>
          <div className="gb-cake-platform" />
        </div>
      </div>

      <motion.button
        className="gb-button"
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setWished(true);
          setTimeout(onFinish, 1800);
        }}
        disabled={wished}
      >
        {wished ? "YOUR WISH IS ON ITS WAY ✨" : "MAKE A WISH"}
      </motion.button>

      <button className="gb-back" onClick={onBack}>
        ← Back to Galaxy
      </button>

      <AnimatePresence>
        {wished && (
          <motion.div
            className="gb-wish-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              initial={{ scale: 0.3 }}
              animate={{ scale: 1 }}
            >
              ✨
              <h2>Wish sent to the universe!</h2>
              <p>May something beautiful find its way to you.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Finale({ recipientName, senderName, onRestart }) {
  return (
    <motion.div
      className="gb-finale"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="gb-fireworks">
        {Array.from({ length: 30 }).map((_, index) => (
          <motion.span
            key={index}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 85}%`,
            }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 2.5, 0],
              y: [0, -35, 0],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          >
            ✦
          </motion.span>
        ))}
      </div>

      <motion.div
        className="gb-final-cake"
        animate={{ y: [0, -12, 0], rotate: [-3, 3, -3] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        🎂
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
      >
        HAPPY
        <br />
        BIRTHDAY!
      </motion.h1>

      <h2>{recipientName} ✨</h2>

      <p>
        May your days be filled with beautiful surprises,
        endless laughter and dreams that come true.
        You deserve all the happiness in this universe.
      </p>

      <p className="gb-final-sign">With love, {senderName} 💗</p>

      <button className="gb-button" onClick={onRestart}>
        EXPLORE AGAIN ↗
      </button>
    </motion.div>
  );
}

export default function GalaxyBirthday({
  recipientName = "Nasima",
  senderName = "Rafee",
  handle = "rafee.edits",
  onSelectPlanet,
}) {
  const [scene, setScene] = useState("welcome");
  const [messageIndex, setMessageIndex] = useState(-1);
  const [showStart, setShowStart] = useState(false);

  useEffect(() => {
    if (messageIndex >= MESSAGES.length - 1) {
      const timer = setTimeout(() => setShowStart(true), 700);
      return () => clearTimeout(timer);
    }
  }, [messageIndex]);

  const startGalaxy = () => {
    setScene("map");
  };

  const openPlanet = (id) => {
    if (typeof onSelectPlanet === "function") {
      onSelectPlanet(id);
    }
    setScene(id);
  };

  const backToMap = () => setScene("map");

  const restart = () => {
    setScene("welcome");
    setMessageIndex(-1);
    setShowStart(false);
  };

  const nextMessage = () => {
    setMessageIndex((current) =>
      Math.min(current + 1, MESSAGES.length - 1)
    );
  };

  return (
    <section className="gb-root">
      <GalaxyBackground activeScene={scene} />

      <div className="gb-vignette" />

      <div className="gb-topbar">
        <span className="gb-logo">✦ {handle}</span>
        <span className="gb-status">
          <i /> GALAXY ONLINE
        </span>
      </div>

      <AnimatePresence mode="wait">
        {scene === "welcome" && (
          <motion.div
            key="welcome"
            className="gb-welcome"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="gb-welcome-character">
              <motion.div
                animate={{
                  y: [0, -14, 0],
                  rotate: [-5, 5, -5],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <span>✦</span>
                <div className="gb-character">✧</div>
                <span>♡</span>
              </motion.div>
            </div>

            <p className="gb-eyebrow">A LITTLE UNIVERSE FOR YOU</p>

            <h1>
              HEY, <span>{recipientName.toUpperCase()}!</span>
            </h1>

            <p className="gb-welcome-description">
              Someone made a whole galaxy
              <br />
              just for you.
            </p>

            <div className="gb-chat">
              {messageIndex >= 0 ? (
                <motion.div
                  key={messageIndex}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {MESSAGES[messageIndex]}
                </motion.div>
              ) : (
                <span>A special message is waiting...</span>
              )}
            </div>

            {!showStart ? (
              <button
                className="gb-button"
                onClick={nextMessage}
              >
                {messageIndex < 0 ? "OPEN MESSAGE ✦" : "NEXT MESSAGE →"}
              </button>
            ) : (
              <motion.button
                className="gb-button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={startGalaxy}
              >
                START YOUR GALAXY ✨
              </motion.button>
            )}

            <p className="gb-hint">A little magic is about to begin</p>
          </motion.div>
        )}

        {scene === "map" && (
          <motion.div
            key="map"
            className="gb-map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SceneTitle
              eyebrow="WELCOME TO YOUR UNIVERSE"
              title={`${recipientName}'s Galaxy`}
              description="Four little worlds. Four beautiful surprises."
            />

            <div className="gb-planet-map">
              {PLANETS.map((planet, index) => (
                <motion.button
                  key={planet.id}
                  className={`gb-map-planet planet-${index}`}
                  onClick={() => openPlanet(planet.id)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.94 }}
                  animate={{
                    y: [0, -12, 0],
                  }}
                  transition={{
                    duration: 3 + index * 0.5,
                    repeat: Infinity,
                  }}
                >
                  <span
                    className="gb-map-sphere"
                    style={{
                      "--planet-color": planet.color,
                    }}
                  />
                  <strong>{planet.name}</strong>
                  <small>{planet.subtitle}</small>
                  <span className="gb-explore">EXPLORE ↗</span>
                </motion.button>
              ))}
            </div>

            <p className="gb-map-hint">
              ✦ Choose a planet to discover its surprise ✦
            </p>
          </motion.div>
        )}

        {scene === "lucky-orbit" && (
          <motion.div key="lucky" className="gb-scene">
            <LuckyOrbit onBack={backToMap} />
          </motion.div>
        )}

        {scene === "memory-moon" && (
          <motion.div key="memory" className="gb-scene">
            <MemoryMoon onBack={backToMap} />
          </motion.div>
        )}

        {scene === "note-nebula" && (
          <motion.div key="notes" className="gb-scene">
            <NoteNebula onBack={backToMap} />
          </motion.div>
        )}

        {scene === "cake-planet" && (
          <motion.div key="cake" className="gb-scene">
            <CakePlanet
              recipientName={recipientName}
              onBack={backToMap}
              onFinish={() => setScene("finale")}
            />
          </motion.div>
        )}

        {scene === "finale" && (
          <motion.div key="finale" className="gb-scene">
            <Finale
              recipientName={recipientName}
              senderName={senderName}
              onRestart={restart}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="gb-footer">
        MADE WITH ✦ BY {senderName}
      </div>

      <style jsx global>{`
        .gb-root {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          overflow: hidden;
          isolation: isolate;
          background: #070414;
          color: #fff;
          font-family: "Trebuchet MS", system-ui, sans-serif;
        }

        .gb-canvas {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          z-index: -2;
          display: block;
        }

        .gb-vignette {
          position: fixed;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          background:
            radial-gradient(ellipse at center, transparent 25%, rgba(3,2,12,.48) 100%),
            linear-gradient(180deg,rgba(5,3,15,.1),rgba(5,3,15,.35));
        }

        .gb-topbar {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          z-index: 20;
          pointer-events: none;
        }

        .gb-logo {
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 3px;
          color: #f4c5ff;
          text-shadow: 0 0 15px #a855f7;
        }

        .gb-status {
          font-size: 9px;
          letter-spacing: 2px;
          color: #bba6d8;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .gb-status i {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #75ffbb;
          box-shadow: 0 0 10px #75ffbb;
        }

        .gb-welcome,
        .gb-map,
        .gb-scene,
        .gb-finale {
          position: relative;
          z-index: 2;
          min-height: 100dvh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 100px 22px 70px;
          text-align: center;
        }

        .gb-welcome-character {
          width: 140px;
          height: 140px;
          display: grid;
          place-items: center;
          margin-bottom: 24px;
          border-radius: 50%;
          background: radial-gradient(circle,rgba(202,139,255,.22),transparent 70%);
          filter: drop-shadow(0 0 25px rgba(184,105,255,.45));
        }

        .gb-character {
          font-size: 85px;
          line-height: 1;
          color: #f6d5ff;
          text-shadow: 0 0 20px #ba6bff,0 0 50px #8134d9;
        }

        .gb-welcome-character span {
          color: #ffe2a1;
          font-size: 23px;
          text-shadow: 0 0 15px #ffb74d;
        }

        .gb-eyebrow {
          font-size: 10px;
          letter-spacing: 4px;
          color: #d4a8ff;
          font-weight: 800;
        }

        .gb-welcome h1 {
          font-size: clamp(35px,9vw,66px);
          line-height: 1.12;
          font-weight: 900;
          margin: 16px 0;
          letter-spacing: -1px;
          text-shadow: 0 0 30px rgba(185,115,255,.5);
        }

        .gb-welcome h1 span {
          color: #f2b3e5;
          text-shadow: 0 0 24px #e15db9;
        }

        .gb-welcome-description {
          font-size: clamp(16px,4vw,21px);
          color: #e1d3f6;
          line-height: 1.8;
        }

        .gb-chat {
          min-height: 60px;
          width: min(100%,360px);
          margin: 24px auto;
          display: grid;
          place-items: center;
          color: #fff0ff;
          font-size: 14px;
          line-height: 1.6;
          padding: 13px 18px;
          border: 1px solid rgba(215,168,255,.3);
          border-radius: 14px;
          background: rgba(25,13,48,.65);
          box-shadow: 0 10px 35px rgba(0,0,0,.2);
          backdrop-filter: blur(12px);
        }

        .gb-chat span {
          color: #a99abb;
        }

        .gb-button {
          border: 1px solid rgba(255,220,255,.55);
          border-radius: 999px;
          padding: 15px 27px;
          color: #180d2b;
          background: linear-gradient(135deg,#f7d2ff,#bb85ff 55%,#f4a7d5);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
          box-shadow: 0 0 28px rgba(185,115,255,.35),0 8px 25px rgba(0,0,0,.3);
          cursor: pointer;
          transition: filter .2s, transform .2s;
        }

        .gb-button:hover {
          filter: brightness(1.13);
          transform: translateY(-2px);
        }

        .gb-button:disabled {
          opacity: .6;
          cursor: wait;
        }

        .gb-hint {
          margin-top: 25px;
          font-size: 11px;
          letter-spacing: 1px;
          color: #9e8bb7;
        }

        .gb-footer {
          position: absolute;
          z-index: 10;
          bottom: 15px;
          left: 0;
          width: 100%;
          text-align: center;
          font-size: 8px;
          letter-spacing: 3px;
          color: rgba(215,190,239,.55);
          pointer-events: none;
        }

        .gb-scene-title {
          position: relative;
          z-index: 4;
          margin: 0 auto 25px;
          text-align: center;
        }

        .gb-scene-title h2 {
          font-size: clamp(27px,7vw,43px);
          margin: 10px 0;
          font-weight: 900;
          color: #f7eaff;
          text-shadow: 0 0 22px rgba(183,108,255,.65);
        }

        .gb-scene-title p {
          color: #c7b6df;
          font-size: 13px;
          line-height: 1.6;
        }

        .gb-planet-map {
          width: min(100%,620px);
          min-height: 390px;
          position: relative;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          justify-items: center;
          gap: 26px 14px;
          padding: 15px 0;
        }

        .gb-map-planet {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          width: 100%;
          max-width: 190px;
          background: transparent;
          color: #fff;
          border: 0;
          cursor: pointer;
          text-align: center;
        }

        .gb-map-sphere {
          position: relative;
          width: clamp(82px,22vw,115px);
          height: clamp(82px,22vw,115px);
          border-radius: 50%;
          background:
            radial-gradient(circle at 28% 25%,#fff 0%,var(--planet-color) 10%,transparent 27%),
            radial-gradient(circle at 65% 72%,#17102b 0%,var(--planet-color) 55%,#080514 100%);
          box-shadow:
            inset -15px -12px 28px rgba(0,0,0,.6),
            inset 6px 5px 15px rgba(255,255,255,.45),
            0 0 22px var(--planet-color),
            0 0 55px color-mix(in srgb,var(--planet-color),transparent 45%);
          border: 1px solid rgba(255,255,255,.35);
        }

        .gb-map-sphere::before {
          content: "";
          position: absolute;
          inset: 12% 4%;
          border-radius: 50%;
          border-top: 3px solid rgba(255,255,255,.32);
          transform: rotate(-28deg);
        }

        .gb-map-planet strong {
          font-size: 14px;
          color: #fff0ff;
          text-shadow: 0 0 12px #bc83ff;
        }

        .gb-map-planet small {
          font-size: 10px;
          color: #bbaad0;
        }

        .gb-explore {
          margin-top: 3px;
          color: #f4c7ff;
          font-size: 9px;
          letter-spacing: 2px;
          border-bottom: 1px solid rgba(236,190,255,.45);
          padding-bottom: 4px;
        }

        .gb-map-hint {
          color: #b9a6d0;
          font-size: 11px;
          letter-spacing: 1px;
          margin-top: 10px;
        }

        .gb-subscene {
          position: relative;
          width: min(100%,650px);
          min-height: 580px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 0;
        }

        .gb-wheel-wrap {
          width: min(74vw,290px);
          height: min(74vw,290px);
          position: relative;
          margin: 18px auto 30px;
        }

        .gb-wheel {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 7px solid #f4d4ff;
          overflow: hidden;
          box-shadow: 0 0 35px #b56bff,0 0 90px rgba(181,107,255,.3);
        }

        .gb-wheel-slice {
          position: absolute;
          width: 50%;
          height: 50%;
          top: 0;
          left: 25%;
          transform-origin: 50% 100%;
          clip-path: polygon(50% 100%,0 0,100% 0);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding-top: 14px;
          color: #fff;
          font-size: 24px;
          border: 1px solid rgba(255,255,255,.3);
        }

        .gb-wheel-center {
          position: absolute;
          width: 62px;
          height: 62px;
          border-radius: 50%;
          background: radial-gradient(circle,#fff0bd,#c477e9 65%,#48206d);
          border: 4px solid #f6dcff;
          display: grid;
          place-items: center;
          color: #fff;
          font-size: 27px;
          left: 50%;
          top: 50%;
          transform: translate(-50%,-50%);
          box-shadow: 0 0 20px #f1bfff;
        }

        .gb-wheel-pointer {
          position: absolute;
          z-index: 5;
          top: -16px;
          left: 50%;
          transform: translateX(-50%);
          color: #ffe0a4;
          font-size: 27px;
          text-shadow: 0 0 10px #ffc66e;
        }

        .gb-result {
          margin: 0 auto 22px;
          padding: 13px 18px;
          width: min(100%,360px);
          border-radius: 14px;
          border: 1px solid #c48bff;
          background: rgba(40,17,64,.8);
          color: #ffe6ff;
          font-size: 14px;
          box-shadow: 0 0 25px rgba(191,112,255,.25);
        }

        .gb-back {
          margin-top: 24px;
          background: transparent;
          color: #c9b3e8;
          border: 0;
          font-size: 12px;
          cursor: pointer;
        }

        .gb-memory-sky {
          position: relative;
          width: min(100%,350px);
          height: 260px;
          margin: 10px auto;
          border-radius: 50%;
          background: radial-gradient(ellipse,rgba(69,61,135,.35),transparent 70%);
        }

        .gb-moon {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%,-50%);
          width: 125px;
          height: 125px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 90px;
          color: #d7d7ff;
          background: radial-gradient(circle at 30% 25%,#fff,#c2c6ec 38%,#5d6092 80%);
          box-shadow: 0 0 35px rgba(176,184,255,.7),inset -18px -10px 25px rgba(0,0,0,.3);
        }

        .gb-memory-star {
          position: absolute;
          border: 0;
          background: transparent;
          color: #ffe6a0;
          font-size: 30px;
          cursor: pointer;
          text-shadow: 0 0 16px #ffe5a1;
        }

        .star-0 { top: 12%; left: 13%; }
        .star-1 { top: 4%; right: 14%; }
        .star-2 { bottom: 13%; left: 12%; }
        .star-3 { bottom: 7%; right: 12%; }
        .star-4 { top: 48%; right: 0; }

        .gb-message-card {
          position: relative;
          z-index: 8;
          width: min(90%,370px);
          padding: 24px;
          margin: 10px auto;
          border: 1px solid rgba(222,173,255,.65);
          border-radius: 18px;
          background: rgba(23,12,43,.94);
          box-shadow: 0 0 40px rgba(183,111,255,.3);
          backdrop-filter: blur(15px);
        }

        .gb-message-card span {
          color: #d9a5ff;
          font-size: 9px;
          letter-spacing: 3px;
        }

        .gb-message-card p {
          color: #fff2ff;
          font-size: 17px;
          line-height: 1.6;
          margin: 18px 0;
        }

        .gb-message-card button {
          background: transparent;
          border: 1px solid #b889e5;
          border-radius: 20px;
          padding: 8px 20px;
          color: white;
        }

        .gb-notes {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 18px;
          width: min(100%,390px);
          margin: 25px auto;
        }

        .gb-note-rock {
          min-height: 105px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid rgba(218,175,255,.5);
          border-radius: 17px;
          color: #fff;
          background: radial-gradient(circle at 35% 25%,#a56bd5,#40216d 55%,#140c2b);
          box-shadow: inset -8px -8px 20px rgba(0,0,0,.45),0 0 22px rgba(168,103,231,.3);
          cursor: pointer;
        }

        .gb-note-rock span {
          font-size: 35px;
          color: #ffe0ff;
          text-shadow: 0 0 15px white;
        }

        .gb-note-rock small {
          font-size: 8px;
          letter-spacing: 1px;
          color: #e5d4ff;
        }

        .gb-cake-stage {
          position: relative;
          width: 280px;
          height: 245px;
          display: grid;
          place-items: center;
        }

        .gb-cake-glow {
          position: absolute;
          width: 230px;
          height: 150px;
          border-radius: 50%;
          background: #a54de8;
          filter: blur(65px);
          opacity: .55;
        }

        .gb-cake-emoji {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: gbCakeFloat 3s ease-in-out infinite;
          filter: drop-shadow(0 0 20px rgba(255,125,208,.5));
        }

        .gb-cake-candles {
          font-size: 32px;
          letter-spacing: 8px;
        }

        .gb-cake-top {
          color: #ffe2a7;
          letter-spacing: 15px;
          font-size: 17px;
        }

        .gb-cake-body {
          font-size: 112px;
          line-height: 1.2;
        }

        .gb-cake-platform {
          width: 220px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(90deg,#5c2691,#f0aaff,#6b329c);
          box-shadow: 0 0 30px #c57aff;
        }

        @keyframes gbCakeFloat {
          0%,100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-13px) rotate(2deg); }
        }

        .gb-wish-overlay {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: grid;
          place-items: center;
          padding: 20px;
          background: rgba(5,2,15,.9);
          backdrop-filter: blur(10px);
        }

        .gb-wish-overlay div {
          text-align: center;
          color: #fff;
          font-size: 50px;
        }

        .gb-wish-overlay h2 {
          font-size: 24px;
          color: #f1c5ff;
          margin: 15px 0;
        }

        .gb-wish-overlay p {
          font-size: 13px;
          color: #cdb9e3;
        }

        .gb-finale {
          overflow: hidden;
        }

        .gb-fireworks {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .gb-fireworks span {
          position: absolute;
          color: #ffe0a3;
          font-size: 15px;
          text-shadow: 0 0 15px #ffc66d;
        }

        .gb-final-cake {
          font-size: 95px;
          filter: drop-shadow(0 0 30px #d36aff);
        }

        .gb-finale h1 {
          font-size: clamp(46px,12vw,85px);
          line-height: .98;
          font-weight: 1000;
          letter-spacing: 2px;
          margin: 20px 0;
          color: #fff1ff;
          text-shadow: 0 0 12px #e5a5ff,0 0 35px #ad5cff,0 0 75px #7d32cf;
        }

        .gb-finale h2 {
          color: #ffc4ec;
          font-size: 25px;
          text-shadow: 0 0 18px #e45bb8;
        }

        .gb-finale p {
          width: min(100%,390px);
          margin: 20px auto;
          color: #d9c9ec;
          font-size: 14px;
          line-height: 1.9;
        }

        .gb-final-sign {
          color: #f3b9ec !important;
          font-weight: 800;
        }

        @media (max-width: 600px) {
          .gb-topbar {
            padding: 17px 16px;
          }

          .gb-welcome,
          .gb-map,
          .gb-scene,
          .gb-finale {
            padding: 85px 16px 60px;
          }

          .gb-planet-map {
            gap: 24px 5px;
            min-height: 350px;
          }

          .gb-map-planet small {
            max-width: 145px;
            line-height: 1.4;
          }

          .gb-subscene {
            min-height: 560px;
          }

          .gb-notes {
            gap: 12px;
          }

          .gb-note-rock {
            min-height: 90px;
          }

          .gb-note-rock span {
            font-size: 28px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gb-root *,
          .gb-root *::before,
          .gb-root *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
