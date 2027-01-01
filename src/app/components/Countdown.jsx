"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

const DIGITS = {
  "3": ["11111", "....1", "11111", "....1", "11111"],
  "2": ["11111", "....1", "11111", "1....", "11111"],
  "1": ["..1..", ".11..", "..1..", "..1..", "11111"],
};

function buildDotMatrixTargets(char, cx, cy, spacing, dotRadius) {
  const rows = DIGITS[char] || [];
  const points = [];
  const h = rows.length;
  const w = rows[0]?.length || 0;

  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (rows[r][c] === "1") {
        points.push({
          x: cx + (c - (w - 1) / 2) * spacing,
          y: cy + (r - (h - 1) / 2) * spacing,
          r: dotRadius,
        });
      }
    }
  }
  return points;
}

export default function Countdown({ birthdayDate, onComplete, durationSec = 6.2 }) {
  const canvasRef = useRef(null);
  const doneRef = useRef(false);
  const [activeStep, setActiveStep] = useState(0);
  const [statusLabel, setStatusLabel] = useState("GET READY FOR YOUR SPECIAL DAY");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let rafId;
    const startTime = performance.now();
    const sparks = [];
    const shells = [];

    const launchTime = 2.4;
    const boomTime = 3.6;

    const createBurst = (cx, cy, W) => {
      const palette = ["#ffe8a3", "#ffd166", "#ff9ebb", "#9bf6ff", "#fff3b0", "#ffc6ff"];

      const count = 170;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const speed = (W * 0.08 + Math.random() * W * 0.16) * (i % 5 === 0 ? 0.55 : 1);
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.52 + Math.random() * 0.35,
          size: 1.5 + Math.random() * 2.1,
          color: palette[i % palette.length],
          drag: 0.965,
          gravity: 115,
          trail: [],
        });
      }

      const subCenters = [
        { dx: -W * 0.12, dy: -22, col: "#ff8fab" },
        { dx: W * 0.12, dy: -18, col: "#90e0ef" },
        { dx: 0, dy: 28, col: "#caffbf" },
      ];
      subCenters.forEach((sc, idx) => {
        shells.push({
          x: cx + sc.dx,
          y: cy + sc.dy,
          color: sc.col,
          delay: 0.25 + idx * 0.14,
          spawned: false,
        });
      });
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let prev = startTime;
    let burstTriggered = false;
    let lastStep = -1;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - startTime) / 1000;

      const parent = canvas.parentElement;
      const W = parent ? parent.clientWidth : 360;
      const H = parent ? parent.clientHeight : 520;
      const horizonY = H * 0.78;
      const centerX = W * 0.5;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#050914");
      sky.addColorStop(0.62, "#0d1b33");
      sky.addColorStop(0.82, "#19263d");
      sky.addColorStop(1, "#090d16");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "#060911";
      const buildingW = 18;
      for (let x = 0; x < W; x += buildingW) {
        const bh = 16 + ((Math.sin(x * 0.17) + 1) * 0.5) * 34;
        ctx.fillRect(x, horizonY - bh, buildingW - 2, bh + (H - horizonY));
      }

      ctx.strokeStyle = "rgba(255, 214, 130, 0.28)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, horizonY - 12);
      ctx.quadraticCurveTo(centerX, horizonY - 46, W, horizonY - 12);
      ctx.stroke();

      const stepDuration = launchTime / 3;
      const currentDigit = t < launchTime ? ["3", "2", "1"][Math.min(2, Math.floor(t / stepDuration))] : null;
      const stepIdx = t < launchTime ? Math.min(2, Math.floor(t / stepDuration)) : 3;

      if (stepIdx !== lastStep) {
        lastStep = stepIdx;
        setActiveStep(stepIdx);
        if (stepIdx === 0) setStatusLabel("COUNTDOWN • 3");
        else if (stepIdx === 1) setStatusLabel("COUNTDOWN • 2");
        else if (stepIdx === 2) setStatusLabel("COUNTDOWN • 1");
        else setStatusLabel("HAPPY BIRTHDAY • 08/02/2027");
      }

      if (currentDigit) {
        const spacing = Math.min(W * 0.085, 32);
        const dotR = Math.max(2.6, spacing * 0.27);
        const targets = buildDotMatrixTargets(currentDigit, centerX, H * 0.36, spacing, dotR);
        const pulse = 0.78 + 0.22 * Math.sin(t * 14);

        targets.forEach((pt, idx) => {
          const jitter = Math.sin(t * 9 + idx * 0.7) * 0.6;
          const grad = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, pt.r * 2.2);
          grad.addColorStop(0, `rgba(255, 245, 190, ${pulse})`);
          grad.addColorStop(0.5, `rgba(255, 196, 82, ${0.8 * pulse})`);
          grad.addColorStop(1, "rgba(255, 170, 50, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x + jitter, pt.y, pt.r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (t >= launchTime && t < boomTime) {
        const p = (t - launchTime) / (boomTime - launchTime);
        const ease = 1 - Math.pow(1 - p, 2.2);
        const ry = horizonY - ease * (horizonY - H * 0.33);

        ctx.strokeStyle = "rgba(255, 232, 175, 0.75)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(centerX, horizonY);
        ctx.lineTo(centerX, ry + 26);
        ctx.stroke();

        ctx.fillStyle = "#fff9db";
        ctx.beginPath();
        ctx.arc(centerX, ry, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (t >= boomTime) {
        if (!burstTriggered) {
          burstTriggered = true;
          createBurst(centerX, H * 0.33, W);
        }

        const age = t - boomTime;
        if (age < 0.45) {
          const flashAlpha = (1 - age / 0.45) * 0.55;
          const fg = ctx.createRadialGradient(centerX, H * 0.33, 4, centerX, H * 0.33, W * 0.55);
          fg.addColorStop(0, `rgba(255, 248, 220, ${flashAlpha})`);
          fg.addColorStop(1, "rgba(255, 200, 120, 0)");
          ctx.fillStyle = fg;
          ctx.fillRect(0, 0, W, H);
        }

        shells.forEach((sh) => {
          if (!sh.spawned && age >= sh.delay) {
            sh.spawned = true;
            for (let k = 0; k < 42; k++) {
              const a = (Math.PI * 2 * k) / 42;
              const spd = 45 + Math.random() * 85;
              sparks.push({
                x: sh.x,
                y: sh.y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                alpha: 1,
                decay: 0.75 + Math.random() * 0.35,
                size: 1.6,
                color: sh.color,
                drag: 0.95,
                gravity: 95,
                trail: [],
              });
            }
          }
        });

        if (age > 1.0 && Math.random() < 0.65) {
          sparks.push({
            x: centerX + (Math.random() - 0.5) * W * 0.65,
            y: H * 0.28 + Math.random() * 35,
            vx: (Math.random() - 0.5) * 18,
            vy: 45 + Math.random() * 55,
            alpha: 0.85,
            decay: 0.55,
            size: 1.4,
            color: "#ffd166",
            drag: 0.99,
            gravity: 130,
            trail: [],
          });
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();

        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        if (s.trail.length > 1) {
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = Math.max(0, s.alpha * 0.55);
          ctx.lineWidth = s.size * 0.8;
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let j = 1; j < s.trail.length; j++) {
            ctx.lineTo(s.trail[j].x, s.trail[j].y);
          }
          ctx.stroke();
        }

        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (t >= durationSec && !doneRef.current) {
        doneRef.current = true;
        if (typeof onComplete === "function") onComplete();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [durationSec, onComplete]);

  const handleSkip = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    if (typeof onComplete === "function") onComplete();
  };

  return (
    <motion.section
      className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-b from-[#f8e5ea] to-[#edd1da] font-mono"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.6 }}
    >
      <div className="relative w-full max-w-[430px] rounded-2xl border-[2.5px] border-[#2b1620] bg-[#fffaf6] shadow-[10px_10px_0_#2b1620] overflow-hidden">
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#d68aa6] border-b-[2.5px] border-[#2b1620] text-[#231119] font-bold text-sm">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="w-3 h-3 border-2 border-[#2b1620] bg-[#fffaf6]" />
            <span className="w-3 h-3 border-2 border-[#2b1620] bg-[#fffaf6]" />
          </div>
          <span>rafee.edits</span>
        </div>

        <div className="relative w-full h-[72dvh] max-h-[560px] bg-[#050914]">
          <canvas ref={canvasRef} className="w-full h-full block" />

          <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex gap-2.5 z-10" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`w-2.5 h-2.5 rounded-full transition-transform duration-200 ${
                  activeStep === i ? "bg-[#ff8fab] scale-125" : "bg-[#ffd6e8]/35"
                }`}
              />
            ))}
          </div>

          <div className="absolute bottom-4 inset-x-0 flex flex-col items-center gap-2 z-10">
            <div className="text-[11px] tracking-[0.16em] text-[#fff0f6]/90 text-center">
              {statusLabel}
            </div>
            <button
              type="button"
              onClick={handleSkip}
              className="bg-[#fffaf6]/15 text-[#fffaf6] border border-[#fffaf6]/35 rounded-full px-3 py-1 text-xs cursor-pointer"
            >
              Skip →
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
