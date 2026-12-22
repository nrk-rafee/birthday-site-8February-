"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const PANDA_BALLOON_IMG = "/images/Screenshot_20261222-204532.png";

const BALLOON_PALETTE = [
  { color: "#ff5d8f", hi: "#ffc2d4", sh: "#a4133c", stringCol: "#ff9ebb" },
  { color: "#f4a261", hi: "#ffe3c2", sh: "#9c4a1a", stringCol: "#ffd1a3" },
  { color: "#9b5de5", hi: "#e2cfff", sh: "#5a249e", stringCol: "#cfa8ff" },
  { color: "#00bbf9", hi: "#b8f0ff", sh: "#006d9c", stringCol: "#8ce2ff" },
  { color: "#43aa8b", hi: "#b7f0de", sh: "#1e5c49", stringCol: "#9ce3ce" },
  { color: "#ff9f1c", hi: "#ffe0a3", sh: "#a85c00", stringCol: "#ffd082" },
];

const BALLOON_COUNT = 18;

const CONFETTI_PIECES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 100}%`,
  delay: `${(i % 9) * 0.18}s`,
  dur: `${2.4 + (i % 5) * 0.45}s`,
  color: i % 3 === 0 ? "#f3d58d" : i % 3 === 1 ? "#fff4cc" : "#d4a84f",
  rotate: `${(i * 47) % 360}deg`,
}));

const CORNER_FLOWERS = [
  "🌸", "🌼", "🌷", "🌺", "🌻", "💐", "🪷", "🌹", "✨",
  "🌸", "🌼", "🌷", "🌺", "🌻", "💐", "🪷", "🌹", "✨",
  "🌸", "🌼", "🌷", "🌺", "🌻", "💐", "🪷", "🌹",
];

const AZ_NOTES = [
  { letter: "A", title: "Adorable", text: "Your cute expressions and little moments make every day brighter." },
  { letter: "B", title: "Beautiful", text: "Even on messy hair days, you still look unreal to me." },
  { letter: "C", title: "Caring", text: "The way you check in and care makes me feel so lucky." },
  { letter: "D", title: "Dream Come True", text: "Every wish I ever quietly made feels real with you." },
  { letter: "E", title: "Everything", text: "My best friend, my safe place, my favorite person." },
  { letter: "F", title: "Funny", text: "Your silly jokes fix my mood in seconds." },
  { letter: "G", title: "Gorgeous", text: "I still catch myself smiling whenever I see you." },
  { letter: "H", title: "Hugs", text: "There is no peace quite like a hug from you." },
  { letter: "I", title: "Irreplaceable", text: "No one could ever take your spot in my life." },
  { letter: "J", title: "Joy", text: "You turn ordinary hours into memories I keep forever." },
  { letter: "K", title: "Kindness", text: "Your soft heart is my favorite thing about you." },
  { letter: "L", title: "Laughter", text: "Our random inside jokes are a whole language." },
  { letter: "M", title: "Magic", text: "You bring warmth into every room you walk into." },
  { letter: "N", title: "Naughty", text: "Your playful teasing keeps life exciting." },
  { letter: "O", title: "One & Only", text: "Out of everyone in the world, it's always you." },
  { letter: "P", title: "Precious", text: "Even your name brings a smile to my face." },
  { letter: "Q", title: "Queen", text: "Ruling my heart effortlessly every single day." },
  { letter: "R", title: "Radiance", text: "You glow even when you're tired." },
  { letter: "S", title: "Smile", text: "I always want to be the reason behind it." },
  { letter: "T", title: "Together", text: "Here's to every birthday, trip, and quiet evening ahead." },
  { letter: "U", title: "Understanding", text: "Thank you for accepting every version of me." },
  { letter: "V", title: "Voice", text: "Hearing you call my name is instant comfort." },
  { letter: "W", title: "Warmth", text: "A steady, gentle light in my life." },
  { letter: "X", title: "Xtra Special", text: "Plain days turn golden just because you're in them." },
  { letter: "Y", title: "You", text: "Not just as you are—just being you is enough." },
  {
    letter: "Z",
    title: "Zindagi",
    text: "My favorite chapter of life began with you, and every story ahead belongs with you. ♥",
  },
];

// =============================================================================
// 3D Sparkling Bouquet Canvas (vivid colorful roses + crisp contrast)
// =============================================================================
function SparklingBouquet3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const smoothstep = (e0, e1, x) => {
      const t = clamp((x - e0) / (e1 - e0 + 1e-8), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const mix = (a, b, t) => a * (1 - t) + b * t;
    const mixCol = (c1, c2, t) => [
      mix(c1[0], c2[0], t),
      mix(c1[1], c2[1], t),
      mix(c1[2], c2[2], t),
    ];

    // Richer, more colorful rose & wrap palettes so flower shapes read clearly
    const C_BURG_DARK = [155, 16, 56];
    const C_BURG_MID = [238, 48, 108];
    const C_BURG_BRIGHT = [255, 128, 172];
    const C_BURG_RIM = [255, 224, 236];

    const C_CHAMP_DARK = [184, 126, 56];
    const C_CHAMP_MID = [255, 198, 118];
    const C_CHAMP_BRIGHT = [255, 234, 178];
    const C_CHAMP_RIM = [255, 252, 238];

    const C_WRAP_DARK = [110, 14, 42];
    const C_WRAP_MID = [214, 42, 92];
    const C_WRAP_RIM = [255, 178, 206];

    const C_GOLD_DEEP = [196, 134, 46];
    const C_GOLD_WARM = [255, 202, 106];
    const C_GOLD_BRIGHT = [255, 238, 172];
    const C_PEARL = [255, 246, 232];
    const C_LEAF_GOLD = [120, 198, 126];
    const C_TRAIL = [255, 166, 118];

    let seed = 2026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const pts = [];
    const pushPt = (x, y, z, col, size, order, type = 0, trail = -1) => {
      pts.push({
        x, y, z,
        r: Math.round(clamp(col[0], 0, 255)),
        g: Math.round(clamp(col[1], 0, 255)),
        b: Math.round(clamp(col[2], 0, 255)),
        size,
        order,
        phase: rand() * Math.PI * 2,
        type, // 0 dot, 1 glow, 2 star, 3 petal-core
        trail,
      });
    };

    const basisOf = (dir) => {
      const len = Math.hypot(dir[0], dir[1], dir[2]) + 1e-8;
      const y = [dir[0] / len, dir[1] / len, dir[2] / len];
      const ref = Math.abs(y[2]) > 0.94 ? [1, 0, 0] : [0, 0, 1];
      const xx = ref[1] * y[2] - ref[2] * y[1];
      const xy = ref[2] * y[0] - ref[0] * y[2];
      const xz = ref[0] * y[1] - ref[1] * y[0];
      const xl = Math.hypot(xx, xy, xz) + 1e-8;
      const x = [xx / xl, xy / xl, xz / xl];
      const z = [
        x[1] * y[2] - x[2] * y[1],
        x[2] * y[0] - x[0] * y[2],
        x[0] * y[1] - x[1] * y[0],
      ];
      return { x, y, z };
    };

    // 1. Pleated Wrapping Paper
    const yWaist = -2.12;
    for (let i = 0; i < 38; i++) {
      const ang = (i / 38) * Math.PI * 2;
      for (let j = 0; j < 14; j++) {
        const s = j / 13;
        const hem = -4.75 + 0.32 * Math.sin(ang) ** 2;
        const y = mix(hem, yWaist, s);
        const r = mix(1.06, 0.34, s ** 0.72) + 0.05 * Math.sin(ang * 12) * (1 - 0.65 * s);
        const pleat = 0.5 + 0.5 * Math.sin(ang * 12);
        const edge = smoothstep(0.1, 0, s);
        const col = mixCol(mixCol(C_WRAP_DARK, C_WRAP_MID, 0.35 + 0.55 * pleat), C_WRAP_RIM, edge * 0.75);
        pushPt(r * Math.sin(ang), y, r * Math.cos(ang) * 0.78, col, 2.2 + edge * 1.4, 0.02 + 0.24 * s, 0);
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 26; i++) {
        const u = i / 25;
        for (let j = 0; j < 16; j++) {
          const s = j / 15;
          const topX = side * mix(2.7, -0.32, u);
          const topY = mix(side < 0 ? 0.68 : 0.78, -0.82, u ** 1.15);
          const botX = side * mix(0.36, -0.18, u);
          const x = mix(botX, topX, s);
          const y = mix(yWaist + 0.02, topY, s);
          const z = (0.52 + 0.52 * (1 - (u - 0.55) ** 2 * 1.8)) * mix(0.6, 0.94, s) + (side < 0 ? 0.08 : 0);
          const rim = clamp(smoothstep(0.88, 1, s) + smoothstep(0.92, 1, u) * 0.9 + smoothstep(0.06, 0, u) * 0.85, 0, 1);
          const col = mixCol(mixCol(C_WRAP_DARK, C_WRAP_MID, 0.35 + 0.5 * (0.5 + 0.5 * Math.sin(u * 28))), C_WRAP_RIM, rim * 0.85);
          pushPt(x, y, z, col, 2.2 + rim * 1.6, 0.16 + 0.16 * s, 0);
        }
      }
    }

    // 2. Gold Ribbon Bow & Tails
    for (const side of [-1, 1]) {
      for (let i = 0; i < 42; i++) {
        const u = (i / 41) * Math.PI;
        const su = Math.sin(u);
        for (let k = -1; k <= 1; k++) {
          const lx = side * (0.14 + 1.38 * su ** 0.78);
          const ly = yWaist + 0.5 * Math.sin(u * 2) * 0.55 + k * 0.16 * (0.45 + 0.7 * su);
          const lz = 0.62 + 0.34 * su;
          const col = k === 0 ? C_GOLD_WARM : C_GOLD_BRIGHT;
          pushPt(lx, ly, lz, col, k === 0 ? 2.3 : 2.9, 0.3, 0);
        }
      }
      for (let i = 0; i < 30; i++) {
        const t = i / 29;
        const tx = side * mix(0.12, side < 0 ? 1.25 : 0.92, t);
        const ty = yWaist - 0.1 - t * (side < 0 ? 2.2 : 1.7);
        const tz = 0.74 - 0.35 * t + Math.sin(t * Math.PI) * 0.25;
        pushPt(tx, ty, tz, t > 0.8 ? C_GOLD_BRIGHT : C_GOLD_WARM, 2.7, 0.32 + 0.08 * t, 0);
      }
    }
    pushPt(0, yWaist, 0.86, C_GOLD_WARM, 16, 0.31, 1);
    pushPt(0, yWaist, 0.88, C_GOLD_BRIGHT, 12, 0.32, 2);

    // 3. Sculptural Jewel-Beaded Roses (saturated petals, controlled rim glow)
    const addRose = (center, dir, scale, isChamp, petals, isBud, ordBase) => {
      const b = basisOf(dir);
      const cDark = isChamp ? C_CHAMP_DARK : C_BURG_DARK;
      const cMid = isChamp ? C_CHAMP_MID : C_BURG_MID;
      const cHi = isChamp ? C_CHAMP_BRIGHT : C_BURG_BRIGHT;
      const cRim = isChamp ? C_CHAMP_RIM : C_BURG_RIM;

      // Soft colored aura behind each rose instead of blinding white
      pushPt(
        center[0] + b.y[0] * 0.14 * scale,
        center[1] + b.y[1] * 0.14 * scale,
        center[2] + b.y[2] * 0.14 * scale,
        cMid,
        12 * scale,
        ordBase,
        1
      );

      for (let k = 0; k < petals; k++) {
        const q = k / Math.max(1, petals - 1);
        const reach = scale * (isBud ? 0.44 + 0.58 * q : 0.3 + 0.82 * q ** 0.92);
        const lean = ((isBud ? 8 + 30 * q ** 1.1 : 10 + 70 * q ** 1.08) * Math.PI) / 180;
        const curlAmt = isBud ? 0.22 * q ** 1.3 : 0.6 * q ** 1.15;
        const span = isBud ? 1.48 - 0.15 * q : 1.24 + 0.34 * q;
        const ns = isBud ? 6 : 7;
        const nu = isBud ? 7 : 9;

        for (let si = 0; si < ns; si++) {
          const s = 0.12 + (si / (ns - 1)) * 0.88;
          for (let ui = 0; ui < nu; ui++) {
            const u = -1 + (ui / (nu - 1)) * 2;
            const curl = curlAmt * smoothstep(0.56, 1, s);
            const edgeShape = 1 - 0.26 * Math.abs(u) ** 2.35;
            const cupR = reach * (0.14 + 0.86 * s) * (edgeShape * Math.sin(lean) + 0.22 * curl);
            const cupH = reach * (0.04 + s * edgeShape * Math.cos(lean) - 0.24 * curl * 0.8);
            const ang = GOLDEN_ANGLE * k + u * span * 0.58;
            const lx = cupR * Math.cos(ang);
            const ly = cupH;
            const lz = cupR * Math.sin(ang);

            const wx = center[0] + lx * b.x[0] + ly * b.y[0] + lz * b.z[0];
            const wy = center[1] + lx * b.x[1] + ly * b.y[1] + lz * b.z[1];
            const wz = center[2] + lx * b.x[2] + ly * b.y[2] + lz * b.z[2];

            const rim = clamp(smoothstep(0.84, 1, s) + smoothstep(0.88, 1, Math.abs(u)) * 0.55, 0, 1);
            let col = mixCol(cDark, cMid, clamp(0.2 + 0.58 * s + 0.2 * q, 0, 1));
            col = mixCol(col, cHi, smoothstep(0.55, 0.95, s) * 0.65);
            col = mixCol(col, cRim, rim * 0.62);

            pushPt(wx, wy, wz, col, (2.35 + 1.35 * rim) * (0.88 + 0.26 * scale), ordBase + 0.14 * q, 0);
          }
        }
        if (!isBud && k >= petals - 4 && k % 2 === 0) {
          const ang = GOLDEN_ANGLE * k;
          const r = reach * 0.85 * Math.sin(lean);
          const wx = center[0] + Math.cos(ang) * r * b.x[0] + Math.sin(ang) * r * b.z[0];
          const wy = center[1] + reach * 0.55 * b.y[1];
          const wz = center[2] + Math.cos(ang) * r * b.x[2] + Math.sin(ang) * r * b.z[2];
          pushPt(wx, wy, wz, cHi, 9 * scale, ordBase + 0.16, 2);
        }
      }
    };

    const roses = [
      [[0.0, 0.18, 0.82], [0.0, 0.44, 0.9], 1.18, true, 16, false, 0.34],
      [[-1.48, 0.94, 0.32], [-0.4, 0.48, 0.78], 1.05, false, 15, false, 0.38],
      [[0.82, 1.38, 0.26], [0.24, 0.5, 0.83], 1.05, false, 15, false, 0.4],
      [[-0.78, 2.26, -0.06], [-0.22, 0.58, 0.78], 1.04, true, 15, false, 0.42],
      [[0.58, 2.86, -0.34], [0.14, 0.62, 0.77], 0.96, false, 14, false, 0.45],
      [[1.68, 2.14, -0.1], [0.56, 0.46, 0.69], 0.86, true, 13, false, 0.46],
      [[1.4, 0.36, 0.64], [0.46, 0.42, 0.78], 0.72, false, 12, false, 0.44],
      [[-0.62, 3.56, -0.28], [-0.18, 0.88, 0.44], 0.48, false, 10, true, 0.5],
      [[-2.08, 2.66, 0.04], [-0.68, 0.66, 0.32], 0.4, false, 9, true, 0.51],
      [[2.34, 1.56, 0.08], [0.76, 0.56, 0.32], 0.4, false, 9, true, 0.52],
    ];
    roses.forEach((r) => addRose(...r));

    // 4. Golden leaves & baby's breath accents
    const leafSpots = [
      [-2.0, 1.15, 0.25], [2.05, 1.0, 0.25], [1.2, 3.0, -0.3], [-1.7, 1.85, 0.15],
    ];
    leafSpots.forEach(([lx, ly, lz]) => {
      for (let i = 0; i < 8; i++) {
        const t = i / 7;
        pushPt(lx + t * 0.45, ly + Math.sin(t * Math.PI) * 0.22, lz, mixCol(C_GOLD_DEEP, C_LEAF_GOLD, t * 0.5), 3.0, 0.52, 0);
      }
    });

    const sprigs = [
      [[0.0, 0.9, 0.42], [-0.18, 0.94, 0.26], 1.35],
      [[0.22, 0.86, 0.34], [0.24, 0.94, 0.22], 1.48],
      [[-1.42, 1.45, 0.28], [-0.65, 0.72, 0.24], 1.12],
      [[-0.12, 2.42, -0.22], [0.05, 0.98, 0.05], 1.38],
      [[1.56, 1.5, 0.24], [0.68, 0.7, 0.22], 1.05],
      [[0.38, 3.12, -0.35], [-0.18, 0.96, 0.06], 0.95],
    ];
    sprigs.forEach(([base, dir, h]) => {
      const b = basisOf(dir);
      for (let i = 0; i < 5; i++) {
        const phi = i * 1.9 + 0.3;
        const ex = base[0] + b.x[0] * Math.cos(phi) * 0.45 + b.y[0] * h * (0.65 + (i % 2) * 0.35);
        const ey = base[1] + b.x[1] * Math.cos(phi) * 0.45 + b.y[1] * h * (0.65 + (i % 2) * 0.35);
        const ez = base[2] + b.z[2] * Math.sin(phi) * 0.3 + b.y[2] * h * 0.8;
        pushPt(ex, ey, ez, C_GOLD_BRIGHT, 2.6, 0.56, 0);
      }
    });

    // 5. Spiral-to-Heart Light Trail
    const ctrl = [
      [-0.55, -5.1, 0.55], [0.35, -4.65, 0.95], [1.35, -4.15, 0.72], [1.82, -3.55, 0.08],
      [1.1, -2.98, -0.88], [-0.78, -3.22, -1.0], [-2.0, -3.1, -0.22], [-2.58, -2.35, 0.62],
      [-1.88, -1.5, 1.2], [-0.18, -0.8, 1.44], [1.5, -0.65, 1.18], [2.65, -0.42, 0.6],
      [3.04, 0.62, -0.02], [2.52, 1.92, -0.58], [2.9, 3.12, -0.3], [2.32, 4.35, -0.05],
      [1.15, 4.75, 0.14], [0.12, 4.15, -0.18], [-0.95, 4.38, 0.12], [-2.14, 3.88, 0.25],
      [-2.85, 2.82, 0.02], [-2.52, 1.9, -0.32],
    ];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const a = ctrl[i];
      const b = ctrl[i + 1];
      for (let j = 0; j < 18; j++) {
        const u = j / 18;
        const t = (i + u) / (ctrl.length - 1);
        const x = mix(a[0], b[0], u);
        const y = mix(a[1], b[1], u);
        const z = mix(a[2], b[2], u);
        pushPt(x, y, z, C_TRAIL, 2.4, 0.56 + 0.36 * t, 0, t);
        if (j % 5 === 0) pushPt(x, y, z, C_GOLD_WARM, 7.5, 0.56 + 0.36 * t, 1, t);
        if (j === 0) pushPt(x, y, z, C_GOLD_BRIGHT, 11, 0.57 + 0.36 * t, 2, t);
      }
    }

    // 6. Ambient starbursts
    const stars = [
      [-2.5, 2.7, 0.3, 11], [1.55, 4.65, 0.18, 12], [-1.8, 4.0, 0.28, 12],
      [2.5, -0.5, 0.72, 11], [-2.4, -0.85, 0.65, 10], [1.95, -1.75, 0.5, 10],
      [0.0, 5.2, 0.2, 12],
    ];
    stars.forEach(([x, y, z, s]) => pushPt(x, y, z, C_PEARL, s, 0.75, 2));

    let rafId = 0;
    const startTs = performance.now();

    const drawStar = (cx, cy, radius, color, alpha) => {
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.9, radius * 0.11);
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();
      ctx.restore();
    };

    const render = (now) => {
      const tSec = (now - startTs) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const reveal = smoothstep(0, 5.5, tSec) * 1.12;
      const yaw = Math.sin(tSec * 0.45) * 0.34;
      const pitch = Math.sin(tSec * 0.3) * 0.08;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);

      // Depth-sort visible points so petals & colors layer cleanly
      const projected = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p.order > reveal) continue;

        const rx = p.x * cy + p.z * sy;
        const rz0 = -p.x * sy + p.z * cy;
        const ry = p.y * cp - rz0 * sp;
        const rz = p.y * sp + rz0 * cp;

        const dist = 10.4 - rz;
        if (dist < 1.5) continue;
        const fov = h * 0.94;
        const sx = w * 0.5 + (rx / dist) * fov;
        const syPos = h * 0.52 - (ry / dist) * fov;

        const appear = smoothstep(-0.02, 0.06, reveal - p.order);
        const twinkle = 0.78 + 0.22 * Math.sin(tSec * 3.6 + p.phase);
        let pulse = 0;
        if (p.trail >= 0) {
          const head = (tSec * 0.16) % 1;
          const d = Math.min(Math.abs(p.trail - head), 1 - Math.abs(p.trail - head));
          pulse = 0.65 * Math.exp(-((d / 0.07) ** 2));
        }

        projected.push({ p, rz, dist, sx, syPos, appear, twinkle, pulse });
      }

      projected.sort((a, b) => a.rz - b.rz);

      for (let i = 0; i < projected.length; i++) {
        const { p, dist, sx, syPos, appear, twinkle, pulse } = projected[i];
        const sz = (p.size * (10 / dist)) * (0.82 + 0.26 * twinkle + 0.38 * pulse);
        const alpha = clamp(appear * (0.72 + 0.28 * twinkle + 0.22 * pulse), 0, 1);

        if (p.type === 2) {
          drawStar(sx, syPos, sz * 1.05, `rgb(${p.r},${p.g},${p.b})`, alpha);
        } else if (p.type === 1) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          const grad = ctx.createRadialGradient(sx, syPos, 0, sx, syPos, sz * 1.45);
          grad.addColorStop(0, `rgba(${p.r},${p.g},${p.b},${alpha * 0.22})`);
          grad.addColorStop(1, `rgba(${p.r},${p.g},${p.b},0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, syPos, sz * 1.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, syPos, Math.max(1.0, sz * 0.46), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="pbs-bouquet-wrap" aria-label="3D sparkling flower bouquet animation">
      <canvas ref={canvasRef} width={440} height={500} className="pbs-bouquet-canvas" />
    </div>
  );
}

function CloudSvg({ className }) {
  return (
    <svg viewBox="0 0 120 62" className={className} aria-hidden="true">
      <path
        d="M28 50 H92 A16 16 0 0 0 94 18 A22 22 0 0 0 53 13 A18 18 0 0 0 24 26 A13 13 0 0 0 28 50 Z"
        fill="rgba(255, 255, 255, 0.14)"
        stroke="rgba(255, 255, 255, 0.55)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MixedBalloonGraphic({ id, shape, color, hi, sh, stringCol }) {
  const gradId = `bl-${shape}-${id}-${color.replace("#", "")}`;

  return (
    <svg viewBox="0 0 64 88" className="pbs-balloon-svg" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={hi} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={sh} />
        </radialGradient>
      </defs>

      {shape === "heart" ? (
        <>
          <path
            d="M32 54 C32 54 6 37 6 19 C6 10 13 5 21 5 C26.5 5 30.2 8.2 32 12.2 C33.8 8.2 37.5 5 43 5 C51 5 58 10 58 19 C58 37 32 54 32 54 Z"
            fill={`url(#${gradId})`}
          />
          <ellipse
            cx="20"
            cy="17"
            rx="4.2"
            ry="2.4"
            transform="rotate(-28 20 17)"
            fill="rgba(255,255,255,0.62)"
          />
        </>
      ) : (
        <>
          <ellipse cx="32" cy="28" rx="22" ry="25" fill={`url(#${gradId})`} />
          <polygon points="28,52 36,52 32,57" fill={sh} />
          <ellipse
            cx="22"
            cy="18"
            rx="4.8"
            ry="8.5"
            transform="rotate(-24 22 18)"
            fill="rgba(255,255,255,0.52)"
          />
        </>
      )}

      <path
        d="M32 55 Q27 65 34 73 T31 87"
        fill="none"
        stroke={stringCol}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ScratchNoteCanvas({ onRevealed }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const revealedRef = useRef(false);

  const paintGoldFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#b88a38");
    grad.addColorStop(0.28, "#f3d58d");
    grad.addColorStop(0.52, "#fff0bd");
    grad.addColorStop(0.76, "#cfa049");
    grad.addColorStop(1, "#9e7226");

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.45, h);
      ctx.stroke();
    }

    ctx.fillStyle = "#5a4214";
    ctx.font = "700 18px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SCRATCH HERE", w / 2, h / 2);
  }, []);

  useEffect(() => {
    revealedRef.current = false;
    paintGoldFoil();
  }, [paintGoldFoil]);

  const checkScratchProgress = () => {
    if (revealedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);

    let transparentPixels = 0;
    const totalSamples = data.length / 4;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 40) transparentPixels += 1;
    }

    const ratio = (transparentPixels * 4) / totalSamples;
    if (ratio >= 0.52) {
      revealedRef.current = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      onRevealed?.();
    }
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={240}
      className="pbs-scratch-canvas"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        isDrawingRef.current = true;
        scratchAt(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!isDrawingRef.current) return;
        scratchAt(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        isDrawingRef.current = false;
        checkScratchProgress();
      }}
      onPointerCancel={() => {
        isDrawingRef.current = false;
        checkScratchProgress();
      }}
    />
  );
}

export default function BalloonScratchSurprise({ onFinish, onNext, onComplete }) {
  const [phase, setPhase] = useState("pop");
  const [poppedIds, setPoppedIds] = useState([]);
  const [flyAwayIds, setFlyAwayIds] = useState([]);
  const [noteRevealed, setNoteRevealed] = useState(false);

  const [cardIndex, setCardIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState(null);
  const dragStartXRef = useRef(null);

  const balloons = Array.from({ length: BALLOON_COUNT }, (_, idx) => {
    const palette = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];
    const shape = idx % 3 === 1 ? "oval" : "heart";
    return {
      id: idx,
      shape,
      ...palette,
      driftX: (idx % 2 === 0 ? -1 : 1) * (18 + (idx % 4) * 9),
    };
  });

  const allPopped = poppedIds.length === BALLOON_COUNT;
  const reachedLastCard = cardIndex === AZ_NOTES.length - 1;

  const handlePopBalloon = (id) => {
    if (poppedIds.includes(id)) return;
    setPoppedIds((prev) => [...prev, id]);
    setFlyAwayIds((prev) => [...prev, id]);

    setTimeout(() => {
      setFlyAwayIds((prev) => prev.filter((item) => item !== id));
    }, 950);
  };

  const advanceCard = (dir = "right") => {
    if (swipeDir || reachedLastCard) return;
    setSwipeDir(dir);
    setTimeout(() => {
      setCardIndex((prev) => (prev + 1 < AZ_NOTES.length ? prev + 1 : prev));
      setSwipeDir(null);
    }, 340);
  };

  const handleNextAction = () => {
    if (typeof onFinish === "function") return onFinish();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  const visibleStack = AZ_NOTES.slice(cardIndex, cardIndex + 4);

  return (
    <section className="pbs-root">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&display=swap");

        .pbs-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 26px 16px 56px;
          background:
            radial-gradient(circle at 50% 62%, rgba(255, 92, 146, 0.08) 0%, transparent 48%),
            linear-gradient(180deg, #08080b 0%, #030304 100%);
          color: #f4ebd2;
          font-family: "Georgia", "Times New Roman", serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          overflow: hidden;
        }

        .pbs-confetti-layer {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 2;
        }

        .pbs-confetti-piece {
          position: absolute;
          top: -20px;
          width: 8px;
          height: 14px;
          border-radius: 2px;
          animation: pbsConfettiFall var(--cf-dur, 3s) linear var(--cf-delay, 0s) infinite;
        }

        @keyframes pbsConfettiFall {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(0, 105dvh, 0) rotate(540deg); opacity: 0.2; }
        }

        .pbs-inner {
          position: relative;
          z-index: 4;
          width: min(94vw, 520px);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .pbs-header-top {
          margin-top: 4px;
        }

        .pbs-title {
          margin: 0 0 6px;
          font-size: clamp(1.68rem, 5vw, 2.38rem);
          font-weight: 600;
          color: #f5df9c;
          letter-spacing: 0.02em;
        }

        .pbs-subtitle {
          margin: 0 0 18px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.9rem;
          color: rgba(235, 224, 198, 0.78);
        }

        .pbs-panda-stage {
          position: relative;
          width: 310px;
          height: 152px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 10px;
        }

        .pbs-cloud-svg {
          position: absolute;
          width: 96px;
          height: 50px;
          pointer-events: none;
          z-index: 1;
        }

        .pbs-cloud-left {
          left: 2px;
          bottom: 16px;
          animation: pbsCloudDriftL 4.2s ease-in-out infinite;
        }

        .pbs-cloud-right {
          right: 2px;
          top: 18px;
          animation: pbsCloudDriftR 4.6s ease-in-out infinite;
        }

        @keyframes pbsCloudDriftL {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(6px); }
        }

        @keyframes pbsCloudDriftR {
          0%, 100% { transform: translateX(0px); }
          50% { transform: translateX(-6px); }
        }

        .pbs-panda-rise {
          position: relative;
          z-index: 2;
          animation: pbsPandaRiseIn 1.35s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .pbs-panda-img {
          width: 132px;
          height: 136px;
          object-fit: contain;
          border-radius: 16px;
          filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.55));
          animation: pbsPandaGentleBob 3s ease-in-out 1.35s infinite;
        }

        @keyframes pbsPandaRiseIn {
          0% { transform: translate3d(0, 210px, 0) scale(0.92); opacity: 0; }
          18% { opacity: 1; }
          100% { transform: translate3d(0, 0, 0) scale(1); opacity: 1; }
        }

        @keyframes pbsPandaGentleBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        .pbs-secret-banner {
          margin: 4px 0 14px;
          padding: 10px 18px;
          border-radius: 14px;
          border: 1px solid rgba(245, 223, 156, 0.35);
          background: rgba(28, 24, 18, 0.85);
          animation: pbsFadeUp 0.4s ease-out;
        }

        .pbs-secret-heading {
          margin: 0 0 3px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: clamp(1.02rem, 3.2vw, 1.38rem);
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #f5df9c;
        }

        .pbs-secret-sub {
          margin: 0;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.76rem;
          color: rgba(235, 224, 198, 0.72);
        }

        .pbs-balloons-panel {
          margin-top: 84px;
          width: 100%;
          padding: 20px 12px 16px;
          border-radius: 20px;
          background: rgba(25, 22, 17, 0.86);
          border: 1px solid rgba(212, 168, 79, 0.28);
          box-shadow: 0 22px 48px rgba(0, 0, 0, 0.55);
          box-sizing: border-box;
        }

        .pbs-balloons-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px 8px;
        }

        .pbs-balloon-slot {
          position: relative;
          height: 86px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-balloon-btn {
          border: none;
          background: transparent;
          padding: 0;
          width: 60px;
          height: 82px;
          cursor: pointer;
          transition: transform 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .pbs-balloon-btn:hover {
          transform: translateY(-3px) scale(1.08);
        }

        .pbs-balloon-svg {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.45));
        }

        .pbs-fly-away-heart {
          position: absolute;
          width: 56px;
          height: 76px;
          pointer-events: none;
          animation: pbsHeartRisePop 0.9s ease-out forwards;
        }

        @keyframes pbsHeartRisePop {
          0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1.12); }
          100% { opacity: 0; transform: translate3d(var(--drift-x, 20px), -150px, 0) scale(0.35); }
        }

        .pbs-next-btn {
          margin-top: 24px;
          padding: 13px 32px;
          border-radius: 12px;
          border: 1px solid rgba(245, 223, 156, 0.55);
          background: linear-gradient(135deg, #2d2415, #18130b);
          color: #f5df9c;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          cursor: pointer;
          box-shadow: 0 12px 26px rgba(0, 0, 0, 0.45);
          transition: transform 0.18s ease, border-color 0.18s ease;
        }

        .pbs-next-btn:hover {
          transform: translateY(-2px);
          border-color: #f5df9c;
        }

        .pbs-scratch-wrap {
          margin-top: 44px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pbs-scratch-shell {
          position: relative;
          width: 100%;
          max-width: 440px;
          min-height: 220px;
          border-radius: 18px;
          border: 1.5px solid rgba(245, 223, 156, 0.45);
          background: rgba(24, 21, 16, 0.94);
          box-shadow: 0 24px 54px rgba(0, 0, 0, 0.65);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-hidden-note-content {
          padding: 28px 22px;
          text-align: center;
          line-height: 1.72;
          font-size: clamp(0.98rem, 2.6vw, 1.12rem);
          color: #f7ebd0;
        }

        .pbs-scratch-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          touch-action: none;
          cursor: grab;
          transition: opacity 0.45s ease;
        }

        .pbs-deck-stage {
          position: relative;
          width: min(92vw, 370px);
          height: 290px;
          margin-top: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pbs-deck-card {
          position: absolute;
          width: 100%;
          min-height: 244px;
          padding: 24px 22px 22px;
          box-sizing: border-box;
          background:
            radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.96), transparent 62%),
            linear-gradient(168deg, #fdfaf2 0%, #f5ede0 100%);
          color: #241d19;
          border-radius: 18px;
          box-shadow:
            0 18px 36px rgba(0, 0, 0, 0.55),
            inset 0 0 18px rgba(170, 142, 102, 0.14);
          border: 1px solid rgba(220, 198, 162, 0.55);
          cursor: pointer;
          touch-action: pan-y;
          transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.34s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .pbs-deck-flower {
          position: absolute;
          top: 14px;
          right: 16px;
          font-size: 1.25rem;
          line-height: 1;
          pointer-events: none;
        }

        .pbs-deck-card.is-top.swipe-right {
          transform: translate3d(145%, 24px, 0) rotate(18deg);
          opacity: 0;
        }

        .pbs-deck-card.is-top.swipe-left {
          transform: translate3d(-145%, 24px, 0) rotate(-18deg);
          opacity: 0;
        }

        .pbs-deck-letter {
          font-family: "Caveat", cursive;
          font-size: 2.2rem;
          font-weight: 700;
          line-height: 1;
          color: #241d19;
        }

        .pbs-deck-word {
          margin: 2px 0 10px;
          font-family: "Caveat", cursive;
          font-size: 1.95rem;
          font-weight: 700;
          color: #d62b63;
        }

        .pbs-deck-text {
          margin: 0 0 10px;
          font-family: "Caveat", cursive;
          font-size: 1.44rem;
          line-height: 1.36;
          color: #2d2521;
        }

        .pbs-deck-heart {
          font-size: 0.95rem;
          color: #241d19;
        }

        .pbs-deck-count {
          margin-top: 8px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.82rem;
          color: rgba(245, 223, 156, 0.82);
        }

        .pbs-bouquet-wrap {
          margin-top: 6px;
          width: 100%;
          display: flex;
          justify-content: center;
          pointer-events: none;
        }

        .pbs-bouquet-canvas {
          width: min(92vw, 390px);
          height: auto;
          display: block;
          filter: drop-shadow(0 16px 32px rgba(0, 0, 0, 0.65));
        }

        @keyframes pbsFadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {(allPopped || noteRevealed || phase === "deck") && (
        <div className="pbs-confetti-layer" aria-hidden="true">
          {CONFETTI_PIECES.map((c) => (
            <span
              key={c.id}
              className="pbs-confetti-piece"
              style={{
                left: c.left,
                background: c.color,
                transform: `rotate(${c.rotate})`,
                "--cf-delay": c.delay,
                "--cf-dur": c.dur,
              }}
            />
          ))}
        </div>
      )}

      <div className="pbs-inner">
        <div className="pbs-header-top">
          <h2 className="pbs-title">
            {phase === "pop"
              ? "🎈 Pop Every Balloon 🎈"
              : phase === "scratch"
              ? "🟡 A Hidden Note 🟡"
              : "💌 Little Notes For You 💌"}
          </h2>
          <p className="pbs-subtitle">
            {phase === "pop"
              ? "Pop them all to reveal a secret message!"
              : phase === "scratch"
              ? noteRevealed
                ? "Here it is 🤍"
                : "👆 Rub the card with your mouse or finger!"
              : "Tap or slide each card aside to reveal the next note"}
          </p>
        </div>

        {phase === "pop" && (
          <>
            <div className="pbs-panda-stage">
              <CloudSvg className="pbs-cloud-svg pbs-cloud-left" />
              <CloudSvg className="pbs-cloud-svg pbs-cloud-right" />
              <div className="pbs-panda-rise">
                <img
                  src={PANDA_BALLOON_IMG}
                  alt="Panda holding balloons"
                  className="pbs-panda-img"
                />
              </div>
            </div>

            {allPopped && (
              <div className="pbs-secret-banner">
                <p className="pbs-secret-heading">YOU ARE AMAZING</p>
                <p className="pbs-secret-sub">
                  Every single balloon popped — ready for the next surprise?
                </p>
              </div>
            )}

            <div className="pbs-balloons-panel">
              <div className="pbs-balloons-grid">
                {balloons.map((b) => {
                  const isPopped = poppedIds.includes(b.id);
                  const isFlying = flyAwayIds.includes(b.id);

                  return (
                    <div key={b.id} className="pbs-balloon-slot">
                      {!isPopped && (
                        <button
                          type="button"
                          className="pbs-balloon-btn"
                          onClick={() => handlePopBalloon(b.id)}
                          aria-label={`Pop balloon ${b.id + 1}`}
                        >
                          <MixedBalloonGraphic
                            id={b.id}
                            shape={b.shape}
                            color={b.color}
                            hi={b.hi}
                            sh={b.sh}
                            stringCol={b.stringCol}
                          />
                        </button>
                      )}

                      {isFlying && (
                        <div
                          className="pbs-fly-away-heart"
                          style={{ "--drift-x": `${b.driftX}px` }}
                          aria-hidden="true"
                        >
                          <MixedBalloonGraphic
                            id={b.id}
                            shape={b.shape}
                            color={b.color}
                            hi={b.hi}
                            sh={b.sh}
                            stringCol={b.stringCol}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {allPopped && (
              <button
                type="button"
                className="pbs-next-btn"
                onClick={() => setPhase("scratch")}
              >
                NEXT SURPRISE →
              </button>
            )}
          </>
        )}

        {phase === "scratch" && (
          <div className="pbs-scratch-wrap">
            <div className="pbs-scratch-shell">
              <div className="pbs-hidden-note-content">
                Every quiet late night, every plan, every version of yourself
                you&apos;ve worked to become, it all counts. This is your year to
                be bold, guard your peace, and chase every dream on your own
                terms. 🎉
              </div>

              <ScratchNoteCanvas onRevealed={() => setNoteRevealed(true)} />
            </div>

            {noteRevealed && (
              <button
                type="button"
                className="pbs-next-btn"
                onClick={() => {
                  setCardIndex(0);
                  setPhase("deck");
                }}
              >
                NEXT SURPRISE →
              </button>
            )}
          </div>
        )}

        {phase === "deck" && (
          <>
            <div className="pbs-deck-stage">
              {[...visibleStack].reverse().map((card, revIdx) => {
                const depth = visibleStack.length - 1 - revIdx;
                const isTop = depth === 0;
                const rotateDeg = depth === 0 ? -1 : depth === 1 ? 2.5 : -3.5;
                const offsetY = depth * 10;
                const offsetX = depth * 4;
                const cardNumber = AZ_NOTES.findIndex((n) => n.letter === card.letter);
                const flower = CORNER_FLOWERS[cardNumber % CORNER_FLOWERS.length];

                return (
                  <article
                    key={card.letter}
                    className={`pbs-deck-card ${isTop ? "is-top" : ""} ${
                      isTop && swipeDir ? `swipe-${swipeDir}` : ""
                    }`}
                    style={{
                      zIndex: 20 - depth,
                      transform: isTop
                        ? "translate3d(0, 0, 0) rotate(-1deg)"
                        : `translate3d(${offsetX}px, ${offsetY}px, 0) rotate(${rotateDeg}deg) scale(${
                            1 - depth * 0.03
                          })`,
                    }}
                    onPointerDown={(e) => {
                      if (!isTop) return;
                      dragStartXRef.current = e.clientX;
                    }}
                    onPointerUp={(e) => {
                      if (!isTop || dragStartXRef.current === null) return;
                      const deltaX = e.clientX - dragStartXRef.current;
                      dragStartXRef.current = null;
                      if (Math.abs(deltaX) > 36) {
                        advanceCard(deltaX < 0 ? "left" : "right");
                      } else {
                        advanceCard("right");
                      }
                    }}
                  >
                    <span className="pbs-deck-flower" aria-hidden="true">
                      {flower}
                    </span>
                    <span className="pbs-deck-letter">{card.letter}</span>
                    <h3 className="pbs-deck-word">{card.title}</h3>
                    <p className="pbs-deck-text">{card.text}</p>
                    <span className="pbs-deck-heart" aria-hidden="true">
                      ♥
                    </span>
                  </article>
                );
              })}
            </div>

            <div className="pbs-deck-count">
              Card {cardIndex + 1} of {AZ_NOTES.length}
            </div>

            <SparklingBouquet3D />

            {reachedLastCard && (
              <button
                type="button"
                className="pbs-next-btn"
                style={{ marginTop: 10 }}
                onClick={handleNextAction}
              >
                NEXT →
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
