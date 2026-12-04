"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";

const CANDLE_SPECS = [
  { id: 1, x: 0.35, y: 0.21, h: 42 },
  { id: 2, x: 0.43, y: 0.17, h: 46 },
  { id: 3, x: 0.50, y: 0.14, h: 52 },
  { id: 4, x: 0.57, y: 0.18, h: 45 },
  { id: 5, x: 0.64, y: 0.22, h: 41 },
];

const GIFTS = [
  {
    id: 1,
    side: "left",
    label: "Gift 1",
    color: "#f2b5b5",
    ribbon: "#ffffff",
    badge: "SURPRISE 01 • LILIUM ORIENTALIS",
    emoji: "🌸",
    title: "3D Botanical Lily Bouquet For You",
    lilyBouquetModal: true,
    note: "Grows from stems & leaves into blooming Oriental Lilies with drifting petals & golden glow.",
  },
  {
    id: 2,
    side: "left",
    label: "Gift 2",
    color: "#f9f5f2",
    ribbon: "#c9184a",
    badge: "SURPRISE 02 • LIVING PORTRAIT REVEAL",
    emoji: "✨",
    title: "A Special Memory",
    imageSrc: "/images/birthday.png",
    livingPortraitReveal: true,
    note: "Pure black background with character only — move cursor or touch to interact.",
  },
  {
    id: 3,
    side: "right",
    label: "Gift 3",
    color: "#9b2226",
    ribbon: "#e9c46a",
    badge: "SURPRISE 03",
    emoji: "📸",
    title: "Birthday Moment",
    imageSrc: "/images/1796181174123.jpg",
    fullPhotoView: true,
    note: "Tap ✕ to close and check other surprises.",
  },
  {
    id: 4,
    side: "right",
    label: "Gift 4",
    color: "#d99b78",
    ribbon: "#fff8f2",
    badge: "SURPRISE 04 • DRONE SHOW",
    emoji: "🌌",
    title: "Drone Light Show",
    droneShowModal: true,
    imageSrc: "/images/droneshot.png",
    defaultName: "HAPPY BIRTHDAY NASIMA",
  },
];

// Single-stroke drone font glyphs (4x6 units)
const GLYPHS = {
  A: [
    [
      [0, 6],
      [2, 0],
      [4, 6],
    ],
    [
      [0.7, 4],
      [3.3, 4],
    ],
  ],
  B: [
    [
      [0, 6],
      [0, 0],
      [3, 0],
      [4, 1],
      [4, 2],
      [3, 3],
      [0, 3],
    ],
    [
      [3, 3],
      [4, 4],
      [4, 5],
      [3, 6],
      [0, 6],
    ],
  ],
  C: [
    [
      [4, 1],
      [3, 0],
      [1, 0],
      [0, 1],
      [0, 5],
      [1, 6],
      [3, 6],
      [4, 5],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 6],
      [2.5, 6],
      [4, 4.5],
      [4, 1.5],
      [2.5, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [4, 0],
      [0, 0],
      [0, 6],
      [4, 6],
    ],
    [
      [0, 3],
      [3, 3],
    ],
  ],
  F: [
    [
      [4, 0],
      [0, 0],
      [0, 6],
    ],
    [
      [0, 3],
      [3, 3],
    ],
  ],
  G: [
    [
      [4, 1],
      [3, 0],
      [1, 0],
      [0, 1],
      [0, 5],
      [1, 6],
      [3, 6],
      [4, 5],
      [4, 3.5],
      [2.5, 3.5],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 6],
    ],
    [
      [4, 0],
      [4, 6],
    ],
    [
      [0, 3],
      [4, 3],
    ],
  ],
  I: [
    [
      [1, 0],
      [3, 0],
    ],
    [
      [2, 0],
      [2, 6],
    ],
    [
      [1, 6],
      [3, 6],
    ],
  ],
  J: [
    [
      [4, 0],
      [4, 5],
      [3, 6],
      [1, 6],
      [0, 5],
    ],
  ],
  K: [
    [
      [0, 0],
      [0, 6],
    ],
    [
      [4, 0],
      [0, 3.5],
    ],
    [
      [1.3, 2.6],
      [4, 6],
    ],
  ],
  L: [
    [
      [0, 0],
      [0, 6],
      [4, 6],
    ],
  ],
  M: [
    [
      [0, 6],
      [0, 0],
      [2, 3],
      [4, 0],
      [4, 6],
    ],
  ],
  N: [
    [
      [0, 6],
      [0, 0],
      [4, 6],
      [4, 0],
    ],
  ],
  O: [
    [
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 5],
      [3, 6],
      [1, 6],
      [0, 5],
      [0, 1],
      [1, 0],
    ],
  ],
  P: [
    [
      [0, 6],
      [0, 0],
      [3, 0],
      [4, 1],
      [4, 2],
      [3, 3],
      [0, 3],
    ],
  ],
  Q: [
    [
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 5],
      [3, 6],
      [1, 6],
      [0, 5],
      [0, 1],
      [1, 0],
    ],
    [
      [2.5, 4.5],
      [4, 6],
    ],
  ],
  R: [
    [
      [0, 6],
      [0, 0],
      [3, 0],
      [4, 1],
      [4, 2],
      [3, 3],
      [0, 3],
    ],
    [
      [2, 3],
      [4, 6],
    ],
  ],
  S: [
    [
      [4, 1],
      [3, 0],
      [1, 0],
      [0, 1],
      [0, 2],
      [1, 3],
      [3, 3],
      [4, 4],
      [4, 5],
      [3, 6],
      [1, 6],
      [0, 5],
    ],
  ],
  T: [
    [
      [0, 0],
      [4, 0],
    ],
    [
      [2, 0],
      [2, 6],
    ],
  ],
  U: [
    [
      [0, 0],
      [0, 5],
      [1, 6],
      [3, 6],
      [4, 5],
      [4, 0],
    ],
  ],
  V: [
    [
      [0, 0],
      [2, 6],
      [4, 0],
    ],
  ],
  W: [
    [
      [0, 0],
      [1, 6],
      [2, 3],
      [3, 6],
      [4, 0],
    ],
  ],
  X: [
    [
      [0, 0],
      [4, 6],
    ],
    [
      [4, 0],
      [0, 6],
    ],
  ],
  Y: [
    [
      [0, 0],
      [2, 3],
      [4, 0],
    ],
    [
      [2, 3],
      [2, 6],
    ],
  ],
  Z: [
    [
      [0, 0],
      [4, 0],
      [0, 6],
      [4, 6],
    ],
  ],
  0: [
    [
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 5],
      [3, 6],
      [1, 6],
      [0, 5],
      [0, 1],
      [1, 0],
    ],
  ],
  1: [
    [
      [1, 1],
      [2, 0],
      [2, 6],
    ],
    [
      [1, 6],
      [3, 6],
    ],
  ],
  2: [
    [
      [0, 1],
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 2],
      [0, 6],
      [4, 6],
    ],
  ],
  3: [
    [
      [0, 1],
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 2],
      [3, 3],
      [1.5, 3],
    ],
    [
      [3, 3],
      [4, 4],
      [4, 5],
      [3, 6],
      [1, 6],
      [0, 5],
    ],
  ],
  4: [
    [
      [3, 6],
      [3, 0],
      [0, 4],
      [4, 4],
    ],
  ],
  5: [
    [
      [4, 0],
      [0, 0],
      [0, 3],
      [3, 3],
      [4, 4],
      [4, 5],
      [3, 6],
      [0, 6],
    ],
  ],
  6: [
    [
      [4, 0.5],
      [3, 0],
      [1, 0],
      [0, 1],
      [0, 5],
      [1, 6],
      [3, 6],
      [4, 5],
      [4, 4],
      [3, 3],
      [0, 3],
    ],
  ],
  7: [
    [
      [0, 0],
      [4, 0],
      [1.5, 6],
    ],
  ],
  8: [
    [
      [1, 3],
      [0, 2],
      [0, 1],
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 2],
      [3, 3],
      [1, 3],
      [0, 4],
      [0, 5],
      [1, 6],
      [3, 6],
      [4, 5],
      [4, 4],
      [3, 3],
    ],
  ],
  9: [
    [
      [4, 3],
      [1, 3],
      [0, 2],
      [0, 1],
      [1, 0],
      [3, 0],
      [4, 1],
      [4, 5],
      [3, 6],
      [1, 6],
    ],
  ],
  "-": [
    [
      [1, 3],
      [3, 3],
    ],
  ],
  "!": [
    [
      [2, 0],
      [2, 4.2],
    ],
    [
      [2, 6],
      [2, 6],
    ],
  ],
  ".": [
    [
      [2, 6],
      [2, 6],
    ],
  ],
  "♥": [
    [
      [2, 6],
      [0, 3],
      [0, 1],
      [1, 0],
      [2, 1],
      [3, 0],
      [4, 1],
      [4, 3],
      [2, 6],
    ],
  ],
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-8, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function smootherstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-8, edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1e-8;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rotXMat(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}

function rotYMat(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ];
}

function mulMat3(A, B) {
  const out = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r][c] = A[r][0] * B[0][c] + A[r][1] * B[1][c] + A[r][2] * B[2][c];
    }
  }
  return out;
}

function mulMatVec3(M, v) {
  return [
    M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
    M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
    M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
  ];
}

function buildBasisFromDir(direction) {
  const yAxis = normalize3(direction);
  let upHint = [0, 1, 0];
  if (Math.abs(dot3(yAxis, upHint)) > 0.95) {
    upHint = [0, 0, 1];
  }
  const xAxis = normalize3(cross3(upHint, yAxis));
  const zAxis = normalize3(cross3(xAxis, yAxis));
  return [
    [xAxis[0], yAxis[0], zAxis[0]],
    [xAxis[1], yAxis[1], zAxis[1]],
    [xAxis[2], yAxis[2], zAxis[2]],
  ];
}

function evalCubicBezier(p0, p1, p2, p3, u) {
  const om = 1 - u;
  const b0 = om * om * om;
  const b1 = 3 * om * om * u;
  const b2 = 3 * om * u * u;
  const b3 = u * u * u;
  const pos = [
    b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0],
    b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1],
    b0 * p0[2] + b1 * p1[2] + b2 * p2[2] + b3 * p3[2],
  ];
  const d0 = 3 * om * om;
  const d1 = 6 * om * u;
  const d2 = 3 * u * u;
  const tan = [
    d0 * (p1[0] - p0[0]) + d1 * (p2[0] - p1[0]) + d2 * (p3[0] - p2[0]),
    d0 * (p1[1] - p0[1]) + d1 * (p2[1] - p1[1]) + d2 * (p3[1] - p2[1]),
    d0 * (p1[2] - p0[2]) + d1 * (p2[2] - p1[2]) + d2 * (p3[2] - p2[2]),
  ];
  return { pos, tan };
}

function computeBishopFrame(tangents) {
  const Nu = tangents.length;
  const N1 = new Array(Nu);
  const N2 = new Array(Nu);
  const t0 = tangents[0];
  let ref = [0, 0, 1];
  if (Math.abs(dot3(t0, ref)) > 0.9) {
    ref = [1, 0, 0];
  }
  let n1 = normalize3(cross3(t0, ref));
  let n2 = cross3(t0, n1);
  N1[0] = n1;
  N2[0] = n2;

  for (let i = 1; i < Nu; i++) {
    const ti = tangents[i];
    const d = dot3(n1, ti);
    let proj = [n1[0] - d * ti[0], n1[1] - d * ti[1], n1[2] - d * ti[2]];
    let norm = Math.hypot(proj[0], proj[1], proj[2]);
    if (norm < 1e-6) {
      proj = cross3(ti, n2);
      norm = Math.hypot(proj[0], proj[1], proj[2]);
    }
    n1 = normalize3(proj);
    n2 = cross3(ti, n1);
    N1[i] = n1;
    N2[i] = n2;
  }
  return { N1, N2 };
}

function isPointInPoly(pt, poly) {
  if (!poly || poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x,
      yi = poly[i].y;
    const xj = poly[j].x,
      yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-7) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// ==========================================
// GIFT 1: 3D BOTANICAL LILY BOUQUET (LILIUM ORIENTALIS)
// ==========================================
function buildLilyBouquetElements() {
  const elements = [];
  const cStemBase = [0.13, 0.35, 0.15];
  const cStemTip = [0.32, 0.58, 0.24];

  function makeStemElement(
    kind,
    p0,
    p1,
    p2,
    p3,
    rBase,
    rTip,
    Nu,
    Nv,
    colBase,
    colTip,
    wireT0,
    wireT1,
    surfT0,
    surfT1,
    wireColor
  ) {
    const uArr = Array.from({ length: Nu }, (_, i) => i / (Nu - 1));
    const vArr = Array.from({ length: Nv }, (_, j) => -1 + (2 * j) / (Nv - 1));
    const posArr = [];
    const tanArr = [];
    for (let i = 0; i < Nu; i++) {
      const { pos, tan } = evalCubicBezier(p0, p1, p2, p3, uArr[i]);
      posArr.push(pos);
      tanArr.push(normalize3(tan));
    }
    const { N1, N2 } = computeBishopFrame(tanArr);
    const P = [];
    const C = [];
    const uGrid = [];
    const vGrid = [];

    for (let i = 0; i < Nu; i++) {
      const rowP = [];
      const rowC = [];
      const rowU = [];
      const rowV = [];
      const u = uArr[i];
      let r = rBase * (1 - u) + rTip * u;
      if (u > 0.9) {
        r *= 1 + 0.25 * smoothstep(0.9, 1.0, u);
      }
      for (let j = 0; j < Nv; j++) {
        const v = vArr[j];
        const theta = (v + 1) * Math.PI;
        const ridge = 1 + 0.025 * Math.cos(6 * theta);
        const rad = r * ridge;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const pt = [
          posArr[i][0] + rad * (cosT * N1[i][0] + sinT * N2[i][0]),
          posArr[i][1] + rad * (cosT * N1[i][1] + sinT * N2[i][1]),
          posArr[i][2] + rad * (cosT * N1[i][2] + sinT * N2[i][2]),
        ];
        const striation = 0.95 + 0.05 * Math.cos(6 * theta);
        const col = [
          ((1 - u) * colBase[0] + u * colTip[0]) * striation,
          ((1 - u) * colBase[1] + u * colTip[1]) * striation,
          ((1 - u) * colBase[2] + u * colTip[2]) * striation,
        ];
        rowP.push(pt);
        rowC.push(col);
        rowU.push(u);
        rowV.push(v);
      }
      P.push(rowP);
      C.push(rowC);
      uGrid.push(rowU);
      vGrid.push(rowV);
    }

    return {
      el: {
        kind,
        P,
        P_closed: null,
        C,
        uGrid,
        vGrid,
        wire_t0: wireT0,
        wire_t1: wireT1,
        surf_t0: surfT0,
        surf_t1: surfT1,
        sss_strength: 0.22,
        spec_strength: 0.25,
        shininess: 18,
        wire_color: wireColor || [0.38, 0.88, 0.5],
        wire_stride_u: 6,
        wire_stride_v: 4,
        is_petal: false,
        papillae: [],
      },
      posArr,
      tanArr,
    };
  }

  function makeLeafElement(
    origin,
    azimuth,
    length,
    width,
    archDrop,
    twist,
    wireT0,
    wireT1,
    surfT0,
    surfT1
  ) {
    const Nu = 24;
    const Nv = 11;
    const rot = rotYMat(azimuth);
    const P = [];
    const C = [];
    const uGrid = [];
    const vGrid = [];

    const cDark = [0.08, 0.27, 0.12];
    const cMid = [0.16, 0.45, 0.19];
    const cVein = [0.36, 0.65, 0.3];
    const cTip = [0.24, 0.5, 0.18];

    for (let i = 0; i < Nu; i++) {
      const u = i / (Nu - 1);
      const wProf =
        width * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.66))), 0.92) * (1 - 0.12 * u) +
        0.1 * width * Math.pow(1 - u, 3);
      const reach = length * (0.9 * u + 0.1 * Math.sin(0.5 * Math.PI * u));
      const elev = length * (0.46 * u - archDrop * Math.pow(u, 2.1));

      const rowP = [];
      const rowC = [];
      const rowU = [];
      const rowV = [];

      for (let j = 0; j < Nv; j++) {
        const v = -1 + (2 * j) / (Nv - 1);
        const absV = Math.abs(v);
        const fold =
          0.055 * width * Math.pow(absV, 1.35) * (1 - 0.45 * u) -
          0.025 * width * Math.pow(v, 4);
        const twAng = twist * Math.pow(u, 1.35);
        const xLoc = wProf * v * Math.cos(twAng) - fold * Math.sin(twAng);
        const zLoc = elev + wProf * v * Math.sin(twAng) + fold * Math.cos(twAng);
        const yLoc = reach;

        const worldPt = mulMatVec3(rot, [xLoc, zLoc, yLoc]);
        rowP.push([
          origin[0] + worldPt[0],
          origin[1] + worldPt[1],
          origin[2] + worldPt[2],
        ]);

        const midribMask = Math.exp(-Math.pow(v / 0.1, 2));
        const parallelVeins = Math.pow(0.5 + 0.5 * Math.cos(v * 8 * Math.PI), 4);
        const edgeGrad = Math.pow(absV, 1.4);

        let col = [
          (1 - edgeGrad) * cMid[0] + edgeGrad * cDark[0],
          (1 - edgeGrad) * cMid[1] + edgeGrad * cDark[1],
          (1 - edgeGrad) * cMid[2] + edgeGrad * cDark[2],
        ];
        const tipMix = 0.32 * u * u;
        col = [
          col[0] * (1 - tipMix) + cTip[0] * tipMix,
          col[1] * (1 - tipMix) + cTip[1] * tipMix,
          col[2] * (1 - tipMix) + cTip[2] * tipMix,
        ];
        const mMix = 0.48 * midribMask;
        col = [
          col[0] * (1 - mMix) + cVein[0] * mMix,
          col[1] * (1 - mMix) + cVein[1] * mMix,
          col[2] * (1 - mMix) + cVein[2] * mMix,
        ];
        const vBoost = 0.06 * parallelVeins;
        col = [
          clamp(col[0] + vBoost * cVein[0], 0, 1),
          clamp(col[1] + vBoost * cVein[1], 0, 1),
          clamp(col[2] + vBoost * cVein[2], 0, 1),
        ];

        rowC.push(col);
        rowU.push(u);
        rowV.push(v);
      }
      P.push(rowP);
      C.push(rowC);
      uGrid.push(rowU);
      vGrid.push(rowV);
    }

    return {
      kind: "leaf",
      P,
      P_closed: null,
      C,
      uGrid,
      vGrid,
      wire_t0: wireT0,
      wire_t1: wireT1,
      surf_t0: surfT0,
      surf_t1: surfT1,
      sss_strength: 0.3,
      spec_strength: 0.35,
      shininess: 24,
      wire_color: [0.45, 0.92, 0.54],
      wire_stride_u: 6,
      wire_stride_v: 3,
      is_petal: false,
      papillae: [],
    };
  }

  function makeLilyTepal(
    center,
    basis,
    azimuth,
    isInner,
    scale,
    openness,
    colorVariant,
    wireT0,
    wireT1,
    surfT0,
    surfT1,
    seed
  ) {
    let s = seed >>> 0;
    const rand = () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const Nu = 46;
    const Nv = 21;
    const uArr = Array.from({ length: Nu }, (_, i) => i / (Nu - 1));
    const vArr = Array.from({ length: Nv }, (_, j) => -1 + (2 * j) / (Nv - 1));

    const wMax = (isInner ? 0.46 : 0.39) * scale;
    const length = (isInner ? 1.26 : 1.24) * scale;
    const ca = Math.cos(azimuth);
    const sa = Math.sin(azimuth);

    function buildSurf(openFactor) {
      const thetaBase = isInner ? 0.18 : 0.3;
      const thetaFlare = (isInner ? 0.74 : 0.88) * openFactor + 0.14;
      const thetaRecurve = (isInner ? 1.55 : 1.72) * Math.pow(openFactor, 1.18);

      const rMid = new Array(Nu).fill(0);
      const yMid = new Array(Nu).fill(0);
      const angles = new Array(Nu).fill(0);
      rMid[0] = (isInner ? 0.036 : 0.078) * scale;
      yMid[0] = (isInner ? 0.035 : 0.0) * scale;
      angles[0] = thetaBase;

      const ds = length / (Nu - 1);
      for (let i = 1; i < Nu; i++) {
        const u = uArr[i];
        angles[i] =
          thetaBase +
          thetaFlare * smoothstep(0.04, 0.58, u) +
          (thetaRecurve - thetaFlare) * Math.pow(smoothstep(0.42, 1.0, u), 1.25);
        const avgAng = 0.5 * (angles[i - 1] + angles[i]);
        rMid[i] = rMid[i - 1] + ds * Math.sin(avgAng);
        yMid[i] = yMid[i - 1] + ds * Math.cos(avgAng);
      }

      const surf = [];
      for (let i = 0; i < Nu; i++) {
        const u = uArr[i];
        const env = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.58))), 0.72);
        const tipRound = 1 - 0.12 * u * u * u;
        const wProf =
          wMax * env * tipRound + 0.055 * scale * Math.pow(1 - u, 2.6);

        const outR = Math.cos(angles[i]);
        const outY = -Math.sin(angles[i]);
        const wrapR = rMid[i] + 0.16 * scale;
        const cylBlend = 1 - 0.55 * smoothstep(0.35, 0.85, u);
        const ruffleAmp = (isInner ? 0.044 : 0.028) * scale * openFactor;
        const ruffleEnv =
          Math.max(0, Math.sin(Math.PI * u)) * smoothstep(0.15, 0.88, u);

        const row = [];
        for (let j = 0; j < Nv; j++) {
          const v = vArr[j];
          const absV = Math.abs(v);
          const furrow = 0.028 * scale * Math.exp(-Math.pow(v / 0.16, 2)) * (1 - 0.6 * u);
          const reflex = 0.045 * scale * v * v * smoothstep(0.35, 0.9, u);
          const phase = isInner ? 0.85 : -0.75;
          const ruffle =
            ruffleAmp *
            ruffleEnv *
            Math.pow(absV, 2.3) *
            Math.sin(6 * Math.PI * u + phase * Math.sign(v));
          const dispOut = furrow + reflex + ruffle;

          const phiLocal = (wProf * v) / wrapR;
          const phiEff = phiLocal * cylBlend;
          const xPlanar = wProf * v * (1 - cylBlend);

          const rBaseSurf = wrapR * Math.cos(phiEff) - 0.16 * scale + dispOut * outR;
          const xBaseSurf = wrapR * Math.sin(phiEff) + xPlanar;
          const yLocal = yMid[i] + dispOut * outY;

          const px = xBaseSurf * ca + rBaseSurf * sa;
          const pz = -xBaseSurf * sa + rBaseSurf * ca;
          const py = yLocal;

          const flowerPt = [px, py, pz];
          const worldPt = mulMatVec3(basis, flowerPt);
          row.push([
            center[0] + worldPt[0],
            center[1] + worldPt[1],
            center[2] + worldPt[2],
          ]);
        }
        surf.push(row);
      }
      return surf;
    }

    const P_full = buildSurf(openness);
    const P_closed = buildSurf(Math.max(0.28, openness * 0.45));

    const cNectar = [0.38, 0.68, 0.18];
    const cIvory = [0.99, 0.97, 0.96];
    let cDeep, cBlush, papCoreBgr, papRimBgr;
    if (colorVariant === "stargazer") {
      cDeep = [0.74, 0.08, 0.31];
      cBlush = [0.93, 0.38, 0.58];
      papCoreBgr = [30, 8, 92];
      papRimBgr = [72, 22, 155];
    } else if (colorVariant === "soft_rose") {
      cDeep = [0.82, 0.18, 0.42];
      cBlush = [0.95, 0.54, 0.69];
      papCoreBgr = [42, 14, 112];
      papRimBgr = [95, 38, 178];
    } else {
      cDeep = [0.85, 0.28, 0.48];
      cBlush = [0.96, 0.66, 0.77];
      papCoreBgr = [52, 20, 125];
      papRimBgr = [110, 52, 190];
    }

    const C = [];
    const uGrid = [];
    const vGrid = [];

    for (let i = 0; i < Nu; i++) {
      const u = uArr[i];
      const rowC = [];
      const rowU = [];
      const rowV = [];
      const uFlush = smoothstep(0.05, 0.2, u) * (1 - smoothstep(0.48, 0.86, u));
      const coreU = smoothstep(0.07, 0.18, u) * (1 - smoothstep(0.38, 0.74, u));
      const nectarU = 1 - smoothstep(0.04, 0.24, u);
      const midribU = smoothstep(0.14, 0.28, u) * (1 - smoothstep(0.58, 0.92, u));
      const cMidrib = [
        0.78 * cDeep[0] + 0.22 * cIvory[0],
        0.78 * cDeep[1] + 0.22 * cIvory[1],
        0.78 * cDeep[2] + 0.22 * cIvory[2],
      ];

      for (let j = 0; j < Nv; j++) {
        const v = vArr[j];
        const absV = Math.abs(v);
        const vMargin = 1 - smoothstep(0.32, 0.78, absV);
        const flushMask = uFlush * vMargin;
        const coreMask = coreU * Math.exp(-Math.pow(v / 0.4, 2));
        const nectarMask = nectarU * Math.exp(-Math.pow(v / Math.max(0.08, 0.36 - 0.18 * u), 2));
        const midribVein = midribU * Math.exp(-Math.pow(v / 0.058, 2));
        const veinRib = 0.5 + 0.5 * Math.cos(v * 18 * Math.PI);
        const veinStrength = 0.045 * (1 - nectarMask) * smoothstep(0.08, 0.88, u);

        let col = [...cIvory];
        col = [
          col[0] * (1 - flushMask) + cBlush[0] * flushMask,
          col[1] * (1 - flushMask) + cBlush[1] * flushMask,
          col[2] * (1 - flushMask) + cBlush[2] * flushMask,
        ];
        const cm = 0.85 * coreMask;
        col = [
          col[0] * (1 - cm) + cDeep[0] * cm,
          col[1] * (1 - cm) + cDeep[1] * cm,
          col[2] * (1 - cm) + cDeep[2] * cm,
        ];
        const nm = 0.9 * nectarMask;
        col = [
          col[0] * (1 - nm) + cNectar[0] * nm,
          col[1] * (1 - nm) + cNectar[1] * nm,
          col[2] * (1 - nm) + cNectar[2] * nm,
        ];
        const mm = 0.7 * midribVein;
        col = [
          col[0] * (1 - mm) + cMidrib[0] * mm,
          col[1] * (1 - mm) + cMidrib[1] * mm,
          col[2] * (1 - mm) + cMidrib[2] * mm,
        ];
        const vSub = veinStrength * (1 - veinRib);
        col = [
          clamp(col[0] - vSub * 0.05, 0, 1),
          clamp(col[1] - vSub * 0.11, 0, 1),
          clamp(col[2] - vSub * 0.07, 0, 1),
        ];

        rowC.push(col);
        rowU.push(u);
        rowV.push(v);
      }
      C.push(rowC);
      uGrid.push(rowU);
      vGrid.push(rowV);
    }

    const papillae = [];
    const nPap = isInner ? 36 : 24;
    for (let k = 0; k < nPap; k++) {
      const pu = 0.15 + rand() * 0.47;
      const pvSide = rand() < 0.5 ? -1 : 1;
      const pv = pvSide * (0.07 + rand() * 0.55);
      const uIdx = clamp(Math.round(pu * (Nu - 1)), 1, Nu - 2);
      const vIdx = clamp(Math.round(((pv + 1) * 0.5) * (Nv - 1)), 1, Nv - 2);
      const radPx = (1.5 + rand() * 1.3) * scale;
      const effU = 0.85 * pu + 0.15 * Math.abs(pv);
      papillae.push({
        uIdx,
        vIdx,
        radPx,
        coreBgr: papCoreBgr,
        rimBgr: papRimBgr,
        effU,
      });
    }

    return {
      kind: "petal",
      P: P_full,
      P_closed,
      C,
      uGrid,
      vGrid,
      wire_t0: wireT0,
      wire_t1: wireT1,
      surf_t0: surfT0,
      surf_t1: surfT1,
      sss_strength: 0.46,
      spec_strength: 0.26,
      shininess: 22,
      wire_color: [1.0, 0.72, 0.84],
      wire_stride_u: 8,
      wire_stride_v: 4,
      is_petal: true,
      papillae,
    };
  }

  function makeStamensAndPistil(center, basis, scale, wireT0, wireT1, surfT0, surfT1) {
    const out = [];

    const NuS = 18;
    const NvS = 9;
    const p0 = [0, 0, 0];
    const p1 = [0.02 * scale, 0.36 * scale, 0.03 * scale];
    const p2 = [0.04 * scale, 0.72 * scale, 0.07 * scale];
    const p3 = [0.02 * scale, 1.02 * scale, 0.14 * scale];
    const uS = Array.from({ length: NuS }, (_, i) => i / (NuS - 1));
    const vS = Array.from({ length: NvS }, (_, j) => -1 + (2 * j) / (NvS - 1));
    const posS = [];
    const tanS = [];
    for (let i = 0; i < NuS; i++) {
      const { pos, tan } = evalCubicBezier(p0, p1, p2, p3, uS[i]);
      posS.push(pos);
      tanS.push(normalize3(tan));
    }
    const { N1: N1s, N2: N2s } = computeBishopFrame(tanS);
    const Pst = [];
    const Cst = [];
    const uGrS = [];
    const vGrS = [];
    const cGreen = [0.52, 0.76, 0.3];
    const cStigma = [0.62, 0.18, 0.35];

    for (let i = 0; i < NuS; i++) {
      const u = uS[i];
      const rowP = [];
      const rowC = [];
      const rowU = [];
      const rowV = [];
      const stigmaMix = smoothstep(0.82, 0.92, u);
      const tipClose = u > 0.92 ? Math.pow(Math.sin(Math.PI * u), 0.22) : 1;
      const baseR = scale * 0.02 * (1 - 0.2 * u);

      for (let j = 0; j < NvS; j++) {
        const v = vS[j];
        const theta = (v + 1) * Math.PI;
        let r = baseR;
        if (u > 0.84) {
          const sw = Math.sin((Math.PI * (u - 0.84)) / 0.16);
          const lobe = 1 + 0.45 * Math.cos(3 * theta);
          r = (baseR + scale * 0.022 * sw * lobe) * tipClose;
        }
        const localPt = [
          posS[i][0] + r * (Math.cos(theta) * N1s[i][0] + Math.sin(theta) * N2s[i][0]),
          posS[i][1] + r * (Math.cos(theta) * N1s[i][1] + Math.sin(theta) * N2s[i][1]),
          posS[i][2] + r * (Math.cos(theta) * N1s[i][2] + Math.sin(theta) * N2s[i][2]),
        ];
        const wPt = mulMatVec3(basis, localPt);
        rowP.push([center[0] + wPt[0], center[1] + wPt[1], center[2] + wPt[2]]);
        rowC.push([
          (1 - stigmaMix) * cGreen[0] + stigmaMix * cStigma[0],
          (1 - stigmaMix) * cGreen[1] + stigmaMix * cStigma[1],
          (1 - stigmaMix) * cGreen[2] + stigmaMix * cStigma[2],
        ]);
        rowU.push(u);
        rowV.push(v);
      }
      Pst.push(rowP);
      Cst.push(rowC);
      uGrS.push(rowU);
      vGrS.push(rowV);
    }

    out.push({
      kind: "pistil",
      P: Pst,
      P_closed: null,
      C: Cst,
      uGrid: uGrS,
      vGrid: vGrS,
      wire_t0: wireT0,
      wire_t1: wireT1,
      surf_t0: surfT0,
      surf_t1: surfT1,
      sss_strength: 0.3,
      spec_strength: 0.38,
      shininess: 28,
      wire_color: [0.75, 0.95, 0.55],
      wire_stride_u: 5,
      wire_stride_v: 3,
      is_petal: false,
      papillae: [],
    });

    for (let k = 0; k < 6; k++) {
      const az = k * (Math.PI / 3) + 0.26;
      const ca = Math.cos(az);
      const sa = Math.sin(az);
      const flare = (0.27 + 0.03 * (k % 2)) * scale;
      const hTip = (0.88 + 0.04 * (k % 3)) * scale;

      const fp0 = [0.028 * scale * ca, 0.02 * scale, 0.028 * scale * sa];
      const fp1 = [0.075 * scale * ca, 0.34 * scale, 0.075 * scale * sa];
      const fp2 = [0.195 * scale * ca, 0.68 * scale, 0.195 * scale * sa];
      const fp3 = [flare * ca, hTip, flare * sa];

      const NuF = 14;
      const NvF = 6;
      const ufArr = Array.from({ length: NuF }, (_, i) => i / (NuF - 1));
      const vfArr = Array.from({ length: NvF }, (_, j) => -1 + (2 * j) / (NvF - 1));
      const fPos = [];
      const fTan = [];
      for (let i = 0; i < NuF; i++) {
        const { pos, tan } = evalCubicBezier(fp0, fp1, fp2, fp3, ufArr[i]);
        fPos.push(pos);
        fTan.push(normalize3(tan));
      }
      const { N1: N1f, N2: N2f } = computeBishopFrame(fTan);
      const Pf = [];
      const Cf = [];
      const uGrF = [];
      const vGrF = [];
      const cFilBase = [0.56, 0.8, 0.36];
      const cFilTip = [0.98, 0.95, 0.96];

      for (let i = 0; i < NuF; i++) {
        const u = ufArr[i];
        const rf = scale * (0.012 * (1 - 0.45 * u));
        const mix = smoothstep(0.15, 0.75, u);
        const rowP = [];
        const rowC = [];
        const rowU = [];
        const rowV = [];
        for (let j = 0; j < NvF; j++) {
          const v = vfArr[j];
          const th = (v + 1) * Math.PI;
          const localPt = [
            fPos[i][0] + rf * (Math.cos(th) * N1f[i][0] + Math.sin(th) * N2f[i][0]),
            fPos[i][1] + rf * (Math.cos(th) * N1f[i][1] + Math.sin(th) * N2f[i][1]),
            fPos[i][2] + rf * (Math.cos(th) * N1f[i][2] + Math.sin(th) * N2f[i][2]),
          ];
          const wPt = mulMatVec3(basis, localPt);
          rowP.push([center[0] + wPt[0], center[1] + wPt[1], center[2] + wPt[2]]);
          rowC.push([
            (1 - mix) * cFilBase[0] + mix * cFilTip[0],
            (1 - mix) * cFilBase[1] + mix * cFilTip[1],
            (1 - mix) * cFilBase[2] + mix * cFilTip[2],
          ]);
          rowU.push(u);
          rowV.push(v);
        }
        Pf.push(rowP);
        Cf.push(rowC);
        uGrF.push(rowU);
        vGrF.push(rowV);
      }

      const stDelay = 0.06 * k;
      out.push({
        kind: "filament",
        P: Pf,
        P_closed: null,
        C: Cf,
        uGrid: uGrF,
        vGrid: vGrF,
        wire_t0: wireT0 + stDelay,
        wire_t1: wireT1 + stDelay * 0.5,
        surf_t0: surfT0 + stDelay,
        surf_t1: surfT1 + stDelay * 0.5,
        sss_strength: 0.35,
        spec_strength: 0.25,
        shininess: 20,
        wire_color: [0.95, 0.9, 0.65],
        wire_stride_u: 4,
        wire_stride_v: 2,
        is_petal: false,
        papillae: [],
      });

      const NuA = 10;
      const NvA = 8;
      const antherLen = 0.145 * scale;
      const radDir = [ca, 0, sa];
      const tanDir = [-sa, 0, ca];
      const aAxis = normalize3([
        0.75 * tanDir[0] + 0.25 * radDir[0],
        0.75 * tanDir[1] + 0.35 + 0.25 * radDir[1],
        0.75 * tanDir[2] + 0.25 * radDir[2],
      ]);
      const aN1 = normalize3(cross3(aAxis, radDir));
      const aN2 = normalize3(cross3(aAxis, aN1));
      const cPollen1 = [0.76, 0.3, 0.07];
      const cPollen2 = [0.94, 0.58, 0.14];

      const Pa = [];
      const Ca = [];
      const uGrA = [];
      const vGrA = [];
      for (let i = 0; i < NuA; i++) {
        const u = i / (NuA - 1);
        const sAlong = (u - 0.5) * antherLen;
        const env = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.6);
        const rowP = [];
        const rowC = [];
        const rowU = [];
        const rowV = [];
        for (let j = 0; j < NvA; j++) {
          const v = -1 + (2 * j) / (NvA - 1);
          const th = (v + 1) * Math.PI;
          const bilobe = 1 + 0.28 * Math.cos(2 * th);
          const ra = 0.023 * scale * env * bilobe;
          const cTh = Math.cos(th);
          const sTh = Math.sin(th);
          const localPt = [
            fp3[0] + sAlong * aAxis[0] + ra * (cTh * aN1[0] + sTh * aN2[0]),
            fp3[1] + sAlong * aAxis[1] + ra * (cTh * aN1[1] + sTh * aN2[1]),
            fp3[2] + sAlong * aAxis[2] + ra * (cTh * aN1[2] + sTh * aN2[2]),
          ];
          const wPt = mulMatVec3(basis, localPt);
          const grain = 0.5 + 0.5 * Math.sin(19 * u + 7 * th);
          const gm = 0.45 * grain;
          rowP.push([center[0] + wPt[0], center[1] + wPt[1], center[2] + wPt[2]]);
          rowC.push([
            (1 - gm) * cPollen1[0] + gm * cPollen2[0],
            (1 - gm) * cPollen1[1] + gm * cPollen2[1],
            (1 - gm) * cPollen1[2] + gm * cPollen2[2],
          ]);
          rowU.push(u);
          rowV.push(v);
        }
        Pa.push(rowP);
        Ca.push(rowC);
        uGrA.push(rowU);
        vGrA.push(rowV);
      }

      out.push({
        kind: "anther",
        P: Pa,
        P_closed: null,
        C: Ca,
        uGrid: uGrA,
        vGrid: vGrA,
        wire_t0: wireT0 + 0.25 + stDelay,
        wire_t1: wireT1 + 0.2 + stDelay * 0.5,
        surf_t0: surfT0 + 0.25 + stDelay,
        surf_t1: surfT1 + stDelay * 0.5,
        sss_strength: 0.22,
        spec_strength: 0.15,
        shininess: 10,
        wire_color: [1.0, 0.75, 0.25],
        wire_stride_u: 3,
        wire_stride_v: 2,
        is_petal: false,
        papillae: [],
      });
    }

    return out;
  }

  function makeLilyBud(center, basis, scale, isCracking, wireT0, wireT1, surfT0, surfT1) {
    const Nu = 22;
    const Nv = 13;
    const length = 0.9 * scale;
    const cGreen = [0.34, 0.62, 0.22];
    const cRose = [0.86, 0.34, 0.54];
    const cIvory = [0.96, 0.92, 0.9];

    const P = [];
    const C = [];
    const uGrid = [];
    const vGrid = [];

    for (let i = 0; i < Nu; i++) {
      const u = i / (Nu - 1);
      const rProf =
        0.21 * scale * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.66))), 1.12) * (1 - 0.12 * u) +
        0.028 * scale * Math.pow(1 - u, 2);
      const tipMix = smoothstep(0.78, 0.98, u);
      const rowP = [];
      const rowC = [];
      const rowU = [];
      const rowV = [];

      for (let j = 0; j < Nv; j++) {
        const v = -1 + (2 * j) / (Nv - 1);
        const theta = (v + 1) * Math.PI;
        const rib = 1 + 0.08 * Math.cos(3 * theta) * Math.max(0, Math.sin(Math.PI * u));
        const R = rProf * rib;
        const localPt = [R * Math.cos(theta), length * u, R * Math.sin(theta)];
        const wPt = mulMatVec3(basis, localPt);
        rowP.push([center[0] + wPt[0], center[1] + wPt[1], center[2] + wPt[2]]);

        let roseMix =
          smoothstep(0.24, 0.68, u) * (1 - 0.45 * (0.5 + 0.5 * Math.cos(3 * theta)));
        if (!isCracking) roseMix *= 0.45;
        let col = [
          (1 - roseMix) * cGreen[0] + roseMix * cRose[0],
          (1 - roseMix) * cGreen[1] + roseMix * cRose[1],
          (1 - roseMix) * cGreen[2] + roseMix * cRose[2],
        ];
        col = [
          (1 - tipMix) * col[0] + tipMix * cIvory[0],
          (1 - tipMix) * col[1] + tipMix * cIvory[1],
          (1 - tipMix) * col[2] + tipMix * cIvory[2],
        ];
        rowC.push(col);
        rowU.push(u);
        rowV.push(v);
      }
      P.push(rowP);
      C.push(rowC);
      uGrid.push(rowU);
      vGrid.push(rowV);
    }

    return {
      kind: "bud",
      P,
      P_closed: null,
      C,
      uGrid,
      vGrid,
      wire_t0: wireT0,
      wire_t1: wireT1,
      surf_t0: surfT0,
      surf_t1: surfT1,
      sss_strength: 0.34,
      spec_strength: 0.3,
      shininess: 22,
      wire_color: [0.68, 0.92, 0.58],
      wire_stride_u: 5,
      wire_stride_v: 3,
      is_petal: false,
      papillae: [],
    };
  }

  const stemsSpec = [
    [[0.03, -2.55, 0.02], [0.09, -1.35, 0.06], [0.14, -0.35, 0.04], [0.1, 0.34, 0.1], 0.048, 0.034, 0.0, 1.3, 0.3, 2.0],
    [[-0.06, -2.55, -0.04], [-0.14, -1.25, -0.05], [-0.18, -0.1, -0.02], [-0.14, 0.82, -0.04], 0.046, 0.032, 0.15, 1.5, 0.45, 2.2],
    [[0.0, -2.55, -0.08], [-0.04, -1.4, -0.1], [0.02, -0.2, -0.09], [0.03, 1.28, -0.1], 0.042, 0.027, 0.25, 1.7, 0.6, 2.4],
  ];
  const stemCurves = [];
  for (const [p0, p1, p2, p3, rb, rt, wt0, wt1, st0, st1] of stemsSpec) {
    const built = makeStemElement("stem", p0, p1, p2, p3, rb, rt, 28, 10, cStemBase, cStemTip, wt0, wt1, st0, st1);
    elements.push(built.el);
    stemCurves.push(built);
  }

  const pedicelsSpec = [
    [[0.12, 0.08, 0.07], [0.19, 0.2, 0.15], [0.24, 0.29, 0.23], [0.27, 0.36, 0.3], 0.03, 0.025, 0.85, 1.9, 1.2, 2.4],
    [[-0.15, 0.52, -0.03], [-0.23, 0.68, 0.04], [-0.29, 0.8, 0.1], [-0.34, 0.9, 0.15], 0.028, 0.024, 1.0, 2.1, 1.35, 2.55],
    [[-0.14, -0.45, -0.04], [-0.25, -0.34, 0.05], [-0.33, -0.25, 0.12], [-0.38, -0.18, 0.18], 0.027, 0.023, 1.1, 2.2, 1.45, 2.65],
    [[0.02, 1.12, -0.09], [0.05, 1.3, -0.06], [0.07, 1.46, -0.04], [0.08, 1.6, -0.02], 0.025, 0.021, 1.25, 2.3, 1.6, 2.75],
    [[0.1, 0.34, 0.1], [0.28, 0.66, 0.02], [0.42, 0.94, -0.04], [0.5, 1.16, -0.08], 0.025, 0.021, 1.3, 2.35, 1.65, 2.8],
  ];
  for (const [p0, p1, p2, p3, rb, rt, wt0, wt1, st0, st1] of pedicelsSpec) {
    elements.push(
      makeStemElement("stem", p0, p1, p2, p3, rb, rt, 16, 8, cStemBase, cStemTip, wt0, wt1, st0, st1).el
    );
  }

  const leavesSpec = [
    [0, 4, 0.45, 0.92, 0.17, 0.35, 0.2, 0.0],
    [0, 7, 2.35, 1.0, 0.18, 0.36, -0.16, 0.12],
    [0, 10, -1.15, 1.04, 0.19, 0.33, 0.22, 0.24],
    [0, 14, 0.85, 0.94, 0.17, 0.3, -0.18, 0.36],
    [0, 18, -0.55, 0.84, 0.16, 0.27, 0.14, 0.48],
    [0, 22, 1.65, 0.74, 0.14, 0.24, -0.14, 0.6],
    [1, 5, -2.25, 0.94, 0.17, 0.35, -0.2, 0.1],
    [1, 9, 3.05, 1.02, 0.18, 0.34, 0.16, 0.22],
    [1, 13, -1.65, 0.98, 0.18, 0.32, -0.22, 0.34],
    [1, 17, 2.25, 0.88, 0.16, 0.29, 0.18, 0.46],
    [1, 21, -2.55, 0.78, 0.15, 0.25, -0.15, 0.58],
    [2, 7, -0.25, 0.88, 0.16, 0.34, 0.15, 0.2],
    [2, 12, 1.25, 0.92, 0.17, 0.31, -0.18, 0.35],
    [2, 16, -2.85, 0.82, 0.15, 0.28, 0.16, 0.5],
    [2, 20, 0.55, 0.72, 0.13, 0.24, -0.12, 0.65],
  ];
  for (const [sIdx, uIdx, az, lLen, lWid, arch, tw, dly] of leavesSpec) {
    const sc = stemCurves[sIdx];
    elements.push(
      makeLeafElement(
        sc.posArr[uIdx],
        az,
        lLen,
        lWid,
        arch,
        tw,
        0.75 + dly,
        2.1 + dly,
        1.35 + dly,
        3.15 + dly
      )
    );
  }

  const flowersSpec = [
    {
      center: [0.27, 0.36, 0.3],
      dir: [0.22, 0.5, 0.84],
      scale: 0.9,
      openness: 1.0,
      variant: "stargazer",
      rotOffset: 0.22,
      wireT0: 2.0,
      wireT1: 4.8,
      surfT0: 4.2,
      surfT1: 7.8,
      stamenT0: 7.0,
      stamenT1: 9.4,
      seedBase: 100,
    },
    {
      center: [-0.34, 0.9, 0.15],
      dir: [-0.24, 0.58, 0.78],
      scale: 0.84,
      openness: 0.95,
      variant: "soft_rose",
      rotOffset: 0.75,
      wireT0: 2.4,
      wireT1: 5.2,
      surfT0: 4.6,
      surfT1: 8.2,
      stamenT0: 7.3,
      stamenT1: 9.7,
      seedBase: 200,
    },
    {
      center: [-0.38, -0.18, 0.18],
      dir: [-0.3, 0.46, 0.83],
      scale: 0.76,
      openness: 0.82,
      variant: "blush_ivory",
      rotOffset: -0.32,
      wireT0: 2.8,
      wireT1: 5.5,
      surfT0: 5.0,
      surfT1: 8.5,
      stamenT0: 7.6,
      stamenT1: 9.9,
      seedBase: 300,
    },
  ];

  for (const f of flowersSpec) {
    const basis = buildBasisFromDir(f.dir);
    for (let k = 0; k < 3; k++) {
      const az = f.rotOffset + (k * 2 * Math.PI) / 3;
      const dly = 0.12 * k;
      elements.push(
        makeLilyTepal(
          f.center,
          basis,
          az,
          false,
          f.scale,
          f.openness,
          f.variant,
          f.wireT0 + dly,
          f.wireT1 + dly,
          f.surfT0 + dly,
          f.surfT1 + dly,
          f.seedBase + k
        )
      );
    }
    for (let k = 0; k < 3; k++) {
      const az = f.rotOffset + ((k + 0.5) * 2 * Math.PI) / 3;
      const dly = 0.18 + 0.12 * k;
      elements.push(
        makeLilyTepal(
          f.center,
          basis,
          az,
          true,
          f.scale,
          f.openness,
          f.variant,
          f.wireT0 + dly,
          f.wireT1 + dly,
          f.surfT0 + dly,
          f.surfT1 + dly,
          f.seedBase + 10 + k
        )
      );
    }
    elements.push(
      ...makeStamensAndPistil(
        f.center,
        basis,
        f.scale,
        f.stamenT0,
        f.stamenT0 + 1.3,
        f.stamenT0 + 0.4,
        f.stamenT1
      )
    );
  }

  elements.push(
    makeLilyBud(
      [0.08, 1.6, -0.02],
      buildBasisFromDir([0.06, 0.95, 0.16]),
      0.8,
      true,
      2.5,
      4.8,
      4.5,
      7.5
    )
  );
  elements.push(
    makeLilyBud(
      [0.5, 1.16, -0.08],
      buildBasisFromDir([0.36, 0.9, 0.12]),
      0.74,
      false,
      2.7,
      5.0,
      4.7,
      7.7
    )
  );

  return elements;
}

function LilyBouquetCanvas({ replayKey }) {
  const canvasRef = useRef(null);
  const elementsRef = useRef(null);

  if (!elementsRef.current) {
    elementsRef.current = buildLilyBouquetElements();
  }

  useEffect(() => {
    let rafId;
    let cancelled = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const w = 360;
    const h = 440;
    canvas.width = w;
    canvas.height = h;

    // Lily-inspired drifting petals & warm glowing motes
    const floatingPetals = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 53) % 340) + 10,
      y: ((i * 71) % 420) + 10,
      vx: ((i % 2 === 0 ? 1 : -1) * (6 + (i % 5) * 2.2)),
      vy: 12 + (i % 6) * 4.5,
      size: 3.5 + (i % 4) * 1.4,
      rot: i * 0.7,
      vRot: (i % 2 === 0 ? 1 : -1) * 1.6,
      phase: i * 0.9,
      isPetal: i % 3 !== 0,
    }));

    const duration = 13.0;
    const t0 = performance.now();
    let prevNow = t0;
    const lKey = normalize3([-0.42, 0.62, 0.66]);
    const lFill = normalize3([0.65, -0.2, 0.73]);
    const hKey = normalize3([lKey[0], lKey[1], lKey[2] + 1]);

    const renderFrame = (now) => {
      if (cancelled) return;
      const dt = Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;

      const elapsed = (now - t0) / 1000;
      const t = Math.min(duration, elapsed);

      const swayPhase = Math.max(0, elapsed - 6.5);
      const liveAzimuthOffset = 0.08 * Math.sin(swayPhase * 1.15);
      const liveElevOffset = 0.02 * Math.cos(swayPhase * 0.9);

      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.44, 18, w * 0.5, h * 0.5, h * 0.74);
      bgGrad.addColorStop(0, "#241920");
      bgGrad.addColorStop(0.55, "#151016");
      bgGrad.addColorStop(1, "#09070b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Soft botanical aura glow behind the lily bouquet
      const aura = ctx.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, 165);
      aura.addColorStop(0, "rgba(255, 182, 208, 0.14)");
      aura.addColorStop(0.6, "rgba(244, 143, 177, 0.05)");
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      const pAll = t / duration;
      const azimuth =
        -0.32 +
        0.56 * smootherstep(0.0, 0.78, pAll) +
        0.22 * Math.sin((Math.max(0, (pAll - 0.72) / 0.28) * Math.PI)) +
        liveAzimuthOffset;
      const elevation =
        0.06 +
        0.1 * smootherstep(0.1, 0.65, pAll) -
        0.03 * smootherstep(0.75, 1.0, pAll) +
        liveElevOffset;

      const camRot = mulMat3(rotXMat(elevation), rotYMat(azimuth));
      const yTarget =
        -0.5 * (1 - smootherstep(0.0, 0.32, pAll)) +
        0.24 * smootherstep(0.15, 0.55, pAll);
      const camTarget = [-0.02, yTarget, 0.08];
      const camDist = 5.05 - 0.2 * smootherstep(0.25, 0.85, pAll);
      const fovScale = 430;

      const quads = [];
      const papillaList = [];
      const wireList = [];
      const globalWireAlpha = 1 - smootherstep(9.6, 11.4, t);

      for (const el of elementsRef.current) {
        if (t < el.wire_t0) continue;

        const wProg = smootherstep(el.wire_t0, el.wire_t1, t);
        const sProg = smootherstep(el.surf_t0, el.surf_t1, t);
        const bloomT = el.is_petal
          ? 0.28 + 0.72 * smootherstep(el.surf_t0, Math.min(duration, el.surf_t1 + 1.6), t)
          : 1.0;

        const elemBreeze =
          el.kind === "stem" || el.kind === "leaf"
            ? 0.012 * Math.sin(swayPhase * 1.4 + el.wire_t0)
            : 0.022 * Math.sin(swayPhase * 1.3 + el.wire_t0 * 1.3);

        const Nu = el.P.length;
        const Nv = el.P[0].length;
        const Pcur = Array.from({ length: Nu }, (_, i) =>
          Array.from({ length: Nv }, (__, j) => {
            const pA = el.P[i][j];
            const pB = el.P_closed && bloomT < 0.999 ? el.P_closed[i][j] : pA;
            const mix = el.P_closed && bloomT < 0.999 ? bloomT : 1.0;
            const bx = pB[0] * (1 - mix) + pA[0] * mix;
            const by = pB[1] * (1 - mix) + pA[1] * mix;
            const bz = pB[2] * (1 - mix) + pA[2] * mix;
            const lift = clamp((by + 2.4) / 4.0, 0, 1);
            return [
              bx + elemBreeze * lift,
              by + elemBreeze * 0.25 * lift * Math.cos(swayPhase * 1.5),
              bz - elemBreeze * 0.4 * lift,
            ];
          })
        );

        const sxGrid = Array.from({ length: Nu }, () => new Array(Nv).fill(0));
        const syGrid = Array.from({ length: Nu }, () => new Array(Nv).fill(0));
        const zGrid = Array.from({ length: Nu }, () => new Array(Nv).fill(0));

        for (let i = 0; i < Nu; i++) {
          for (let j = 0; j < Nv; j++) {
            const pw = Pcur[i][j];
            const rel = [pw[0] - camTarget[0], pw[1] - camTarget[1], pw[2] - camTarget[2]];
            const pr = mulMatVec3(camRot, rel);
            const zDepth = camDist - pr[2];
            const zSafe = Math.max(zDepth, 0.2);
            sxGrid[i][j] = w * 0.5 + (pr[0] / zSafe) * fovScale;
            syGrid[i][j] = h * 0.53 - (pr[1] / zSafe) * fovScale;
            zGrid[i][j] = zDepth;
          }
        }

        if (sProg > 0.001) {
          for (let i = 0; i < Nu - 1; i++) {
            for (let j = 0; j < Nv - 1; j++) {
              const uQ =
                0.25 *
                (el.uGrid[i][j] +
                  el.uGrid[i + 1][j] +
                  el.uGrid[i + 1][j + 1] +
                  el.uGrid[i][j + 1]);
              const vQ =
                0.25 *
                (Math.abs(el.vGrid[i][j]) +
                  Math.abs(el.vGrid[i + 1][j]) +
                  Math.abs(el.vGrid[i + 1][j + 1]) +
                  Math.abs(el.vGrid[i][j + 1]));
              const effU = 0.85 * uQ + 0.15 * vQ;
              if (effU > sProg * 1.03) continue;

              const p00 = Pcur[i][j];
              const p10 = Pcur[i + 1][j];
              const p11 = Pcur[i + 1][j + 1];
              const p01 = Pcur[i][j + 1];

              const dU = [
                0.5 * (p10[0] - p00[0] + (p11[0] - p01[0])),
                0.5 * (p10[1] - p00[1] + (p11[1] - p01[1])),
                0.5 * (p10[2] - p00[2] + (p11[2] - p01[2])),
              ];
              const dV = [
                0.5 * (p01[0] - p00[0] + (p11[0] - p10[0])),
                0.5 * (p01[1] - p00[1] + (p11[1] - p10[1])),
                0.5 * (p01[2] - p00[2] + (p11[2] - p10[2])),
              ];
              let nWorld = normalize3(cross3(dV, dU));
              let nCam = mulMatVec3(camRot, nWorld);
              if (nCam[2] < 0) {
                nCam = [-nCam[0], -nCam[1], -nCam[2]];
              }

              const c00 = el.C[i][j];
              const c10 = el.C[i + 1][j];
              const c11 = el.C[i + 1][j + 1];
              const c01 = el.C[i][j + 1];
              const baseRgb = [
                0.25 * (c00[0] + c10[0] + c11[0] + c01[0]),
                0.25 * (c00[1] + c10[1] + c11[1] + c01[1]),
                0.25 * (c00[2] + c10[2] + c11[2] + c01[2]),
              ];

              const ndotlKey = dot3(nCam, lKey);
              const diffKey = clamp((ndotlKey + 0.25) / 1.25, 0, 1);
              const ndotlFill = dot3(nCam, lFill);
              const diffFill = clamp((ndotlFill + 0.4) / 1.4, 0, 1);
              const ndotv = clamp(nCam[2], 0, 1);
              const fresnelRim = Math.pow(1 - ndotv, 2.2);
              const backTrans = clamp(-ndotlKey * 0.6 + 0.45, 0, 1);
              const sss = el.sss_strength * (0.55 * fresnelRim + 0.45 * backTrans);
              const ndoth = clamp(dot3(nCam, hKey), 0, 1);
              const spec = el.spec_strength * Math.pow(ndoth, el.shininess);

              let rL =
                baseRgb[0] * (0.24 + 0.72 * diffKey * 1.04 + 0.22 * diffFill * 0.78) +
                baseRgb[0] * sss * 1.05 +
                spec;
              let gL =
                baseRgb[1] * (0.24 + 0.72 * diffKey * 1.01 + 0.22 * diffFill * 0.86) +
                baseRgb[1] * sss * 0.82 +
                spec * 0.98;
              let bL =
                baseRgb[2] * (0.24 + 0.72 * diffKey * 0.98 + 0.22 * diffFill * 0.95) +
                baseRgb[2] * sss * 0.88 +
                spec * 0.95;

              if (sProg < 0.995) {
                const distEdge = sProg * 1.03 - effU;
                const rimGlow = Math.exp(-Math.pow(distEdge / 0.055, 2)) * (distEdge >= 0 ? 1 : 0);
                rL += 0.55 * rimGlow;
                gL += 0.55 * rimGlow * 0.86;
                bL += 0.55 * rimGlow * 0.55;
              }

              rL = clamp((clamp(rL, 0, 1.35) / (1 + 0.18 * clamp(rL, 0, 1.35))) * 1.14, 0, 1);
              gL = clamp((clamp(gL, 0, 1.35) / (1 + 0.18 * clamp(gL, 0, 1.35))) * 1.14, 0, 1);
              bL = clamp((clamp(bL, 0, 1.35) / (1 + 0.18 * clamp(bL, 0, 1.35))) * 1.14, 0, 1);

              const qz =
                0.25 *
                (zGrid[i][j] + zGrid[i + 1][j] + zGrid[i + 1][j + 1] + zGrid[i][j + 1]);

              quads.push({
                z: qz,
                pts: [
                  [sxGrid[i][j], syGrid[i][j]],
                  [sxGrid[i + 1][j], syGrid[i + 1][j]],
                  [sxGrid[i + 1][j + 1], syGrid[i + 1][j + 1]],
                  [sxGrid[i][j + 1], syGrid[i][j + 1]],
                ],
                fill: `rgb(${Math.round(rL * 255)}, ${Math.round(gL * 255)}, ${Math.round(bL * 255)})`,
              });
            }
          }

          if (el.papillae && el.papillae.length > 0) {
            for (const pap of el.papillae) {
              if (pap.effU <= sProg * 0.98) {
                const px = sxGrid[pap.uIdx][pap.vIdx];
                const py = syGrid[pap.uIdx][pap.vIdx];
                const pz = zGrid[pap.uIdx][pap.vIdx] - 0.03;
                const [bC, gC, rC] = pap.coreBgr;
                const [bR, gR, rR] = pap.rimBgr;
                papillaList.push({
                  z: pz,
                  x: px,
                  y: py,
                  rad: Math.max(1.2, pap.radPx * 0.42),
                  core: `rgb(${rC}, ${gC}, ${bC})`,
                  rim: `rgba(${rR}, ${gR}, ${bR}, 0.65)`,
                });
              }
            }
          }
        }

        const wireVis = globalWireAlpha * (1 - 0.82 * smootherstep(0.6, 1.0, sProg));
        if (wProg > 0.01 && wireVis > 0.04) {
          const maxU = Math.max(2, Math.round(wProg * Nu));
          const [wr, wg, wb] = el.wire_color;
          const strokeCol = `rgba(${Math.round(wr * 255)}, ${Math.round(wg * 255)}, ${Math.round(wb * 255)}, ${clamp(wireVis * 0.65, 0.08, 0.8)})`;

          for (let j = 0; j < Nv; j += el.wire_stride_v) {
            const linePts = [];
            for (let i = 0; i < maxU; i++) {
              linePts.push([sxGrid[i][j], syGrid[i][j]]);
            }
            if (linePts.length > 1) {
              wireList.push({ pts: linePts, color: strokeCol });
            }
          }
        }
      }

      quads.sort((a, b) => b.z - a.z);
      for (const q of quads) {
        ctx.beginPath();
        ctx.moveTo(q.pts[0][0], q.pts[0][1]);
        ctx.lineTo(q.pts[1][0], q.pts[1][1]);
        ctx.lineTo(q.pts[2][0], q.pts[2][1]);
        ctx.lineTo(q.pts[3][0], q.pts[3][1]);
        ctx.closePath();
        ctx.fillStyle = q.fill;
        ctx.fill();
      }

      for (const pap of papillaList) {
        ctx.beginPath();
        ctx.arc(pap.x, pap.y, pap.rad + 0.9, 0, Math.PI * 2);
        ctx.fillStyle = pap.rim;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pap.x, pap.y, pap.rad, 0, Math.PI * 2);
        ctx.fillStyle = pap.core;
        ctx.fill();
      }

      ctx.lineWidth = 0.9;
      for (const wl of wireList) {
        ctx.beginPath();
        ctx.moveTo(wl.pts[0][0], wl.pts[0][1]);
        for (let k = 1; k < wl.pts.length; k++) {
          ctx.lineTo(wl.pts[k][0], wl.pts[k][1]);
        }
        ctx.strokeStyle = wl.color;
        ctx.stroke();
      }

      // Drifting lily petals & warm golden motes (video_1 inspired botanical particles)
      const fxVis = smoothstep(1.2, 3.0, elapsed);
      if (fxVis > 0.01) {
        ctx.save();
        for (const pt of floatingPetals) {
          pt.x += (pt.vx + Math.sin(elapsed * 1.4 + pt.phase) * 9) * dt;
          pt.y += pt.vy * dt;
          pt.rot += pt.vRot * dt;

          if (pt.y > h + 16) {
            pt.y = -14;
            pt.x = ((pt.x + 95) % (w - 20)) + 10;
          }
          if (pt.x < -14) pt.x = w + 10;
          if (pt.x > w + 14) pt.x = -10;

          const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 3.1 + pt.phase);
          if (pt.isPetal) {
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.size * 1.15, pt.size * 0.52, 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 196, 218, ${(0.55 * twinkle * fxVis).toFixed(3)})`;
            ctx.fill();
            ctx.restore();
          } else {
            const gRad = pt.size * 1.5;
            const mg = ctx.createRadialGradient(pt.x, pt.y, 0.4, pt.x, pt.y, gRad);
            mg.addColorStop(0, `rgba(255, 224, 155, ${(0.88 * twinkle * fxVis).toFixed(3)})`);
            mg.addColorStop(1, "rgba(255, 180, 120, 0)");
            ctx.fillStyle = mg;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, gRad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Subtle botanical specimen header & caption
      const hudAlpha = smoothstep(0.3, 1.4, elapsed);
      if (hudAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = hudAlpha * 0.85;
        ctx.fillStyle = "#f4dce4";
        ctx.font = "700 10px Georgia, serif";
        ctx.textAlign = "left";
        ctx.fillText("LILIUM ORIENTALIS  //  3D BLOOM", 14, 22);

        ctx.fillStyle = "#d8b4c0";
        ctx.font = "italic 9px Georgia, serif";
        ctx.textAlign = "right";
        ctx.fillText("Stems • Leaves • Buds • Petals", w - 14, h - 12);
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [replayKey]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        maxWidth: "360px",
        height: "auto",
        aspectRatio: "360 / 440",
        borderRadius: "14px",
        background: "#0b0a10",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.75)",
        display: "block",
        margin: "0 auto",
      }}
    />
  );
}

// ==========================================
// FULL-SCREEN DRONE LIGHT SHOW (SURPRISE 04 - UNCHANGED)
// ==========================================
function DroneShowFullscreen({ initialSrc, initialName, onClose }) {
  const canvasRef = useRef(null);

  const photoSrc = initialSrc || "/images/droneshot.png";
  const droneName = (initialName || "HAPPY BIRTHDAY NASIMA").toUpperCase();

  const showStateRef = useRef({
    drones: [],
    skylineCanvas: null,
    rockets: [],
    sparks: [],
    flashes: [],
    lastLaunchTime: 0,
    startTime: performance.now(),
    portraitBox: { x: 0, y: 0, w: 0, h: 0, faceCy: 0, faceCh: 0 },
    width: 0,
    height: 0,
    dpr: 1,
  });

  const audioRef = useRef({
    ctx: null,
    master: null,
    noiseBuf: null,
  });

  const initOrResumeAudio = useCallback(() => {
    try {
      if (!audioRef.current.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        const ctx = new AudioCtx();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 6;
        const master = ctx.createGain();
        master.gain.value = 0.65;
        master.connect(comp);
        comp.connect(ctx.destination);

        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

        audioRef.current = { ctx, master, noiseBuf: buf };
      }
      if (audioRef.current.ctx.state === "suspended") {
        audioRef.current.ctx.resume().catch(() => {});
      }
      return audioRef.current;
    } catch {
      return null;
    }
  }, []);

  const playAutoLaunchSound = useCallback(
    (normX) => {
      const au = initOrResumeAudio();
      if (!au || !au.ctx || au.ctx.state !== "running") return;
      const { ctx, master, noiseBuf } = au;
      const now = ctx.currentTime;
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) {
        panner.pan.value = clamp((normX - 0.5) * 1.8, -1, 1);
        panner.connect(master);
      }
      const dest = panner || master;

      if (Math.random() < 0.55) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(750 + Math.random() * 250, now);
        osc.frequency.exponentialRampToValueAtTime(1900 + Math.random() * 750, now + 0.9);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.032, now + 0.1);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.95);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + 0.96);
      }

      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bpf = ctx.createBiquadFilter();
      bpf.type = "bandpass";
      bpf.frequency.setValueAtTime(2500, now);
      bpf.frequency.exponentialRampToValueAtTime(4800, now + 0.85);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.045, now);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      src.connect(bpf);
      bpf.connect(hg);
      hg.connect(dest);
      src.start(now);
      src.stop(now + 0.92);
    },
    [initOrResumeAudio]
  );

  const playAutoBurstSound = useCallback(
    (normX, normY, isWillow) => {
      const au = initOrResumeAudio();
      if (!au || !au.ctx || au.ctx.state !== "running") return;
      const { ctx, master, noiseBuf } = au;
      const delay = 0.04 + (1 - normY) * 0.15;
      const tStart = ctx.currentTime + delay;

      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) {
        panner.pan.value = clamp((normX - 0.5) * 1.8, -1, 1);
        panner.connect(master);
      }
      const dest = panner || master;

      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(95, tStart);
      thump.frequency.exponentialRampToValueAtTime(38, tStart + 0.42);
      tg.gain.setValueAtTime(0.24, tStart);
      tg.gain.exponentialRampToValueAtTime(0.001, tStart + 0.44);
      thump.connect(tg);
      tg.connect(dest);
      thump.start(tStart);
      thump.stop(tStart + 0.45);

      const rSrc = ctx.createBufferSource();
      rSrc.buffer = noiseBuf;
      const lpf = ctx.createBiquadFilter();
      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(1200, tStart);
      lpf.frequency.exponentialRampToValueAtTime(160, tStart + 1.3);
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.2, tStart);
      rg.gain.exponentialRampToValueAtTime(0.001, tStart + 1.4);
      rSrc.connect(lpf);
      lpf.connect(rg);
      rg.connect(dest);
      rSrc.start(tStart);
      rSrc.stop(tStart + 1.42);

      if (isWillow || Math.random() < 0.35) {
        const popCount = 24 + Math.floor(Math.random() * 24);
        const popStart = tStart + (isWillow ? 1.3 : 0.75);
        for (let p = 0; p < popCount; p++) {
          const pt = popStart + Math.random() * 1.0;
          const dur = 0.012 + Math.random() * 0.018;
          const pSrc = ctx.createBufferSource();
          pSrc.buffer = noiseBuf;
          const pHpf = ctx.createBiquadFilter();
          pHpf.type = "highpass";
          pHpf.frequency.value = 2400;
          const pg = ctx.createGain();
          pg.gain.setValueAtTime(0.08, pt);
          pg.gain.exponentialRampToValueAtTime(0.001, pt + dur);
          pSrc.connect(pHpf);
          pHpf.connect(pg);
          pg.connect(dest);
          pSrc.start(pt, Math.random() * 1.5, dur + 0.01);
        }
      }
    },
    [initOrResumeAudio]
  );

  useEffect(() => {
    initOrResumeAudio();
    const unlock = () => initOrResumeAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      if (audioRef.current.ctx && audioRef.current.ctx.state !== "closed") {
        audioRef.current.ctx.close().catch(() => {});
      }
    };
  }, [initOrResumeAudio]);

  const buildSkyline = useCallback((W, H, dpr) => {
    const off = document.createElement("canvas");
    off.width = Math.max(1, Math.floor(W * dpr));
    off.height = Math.max(1, Math.floor(H * dpr));
    const ctx = off.getContext("2d");
    ctx.scale(dpr, dpr);

    const horizon = H * 0.965;

    const glowGrad = ctx.createLinearGradient(0, H * 0.8, 0, horizon);
    glowGrad.addColorStop(0, "rgba(70, 35, 90, 0)");
    glowGrad.addColorStop(1, "rgba(90, 45, 80, 0.45)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(0, H * 0.8, W, horizon - H * 0.8);

    const wFactor = clamp(W / 1100, 0.45, 1);
    let bx = 0;
    while (bx < W) {
      const bw = (18 + Math.random() * 55) * wFactor;
      const bh = H * (0.03 + Math.random() * Math.random() * (W > H ? 0.1 : 0.07));
      const by = horizon - bh;

      ctx.fillStyle = "#030306";
      ctx.fillRect(bx, by, bw + 0.5, bh);

      if (Math.random() < 0.12) {
        const antH = H * 0.025;
        ctx.fillRect(bx + bw * 0.5 - 1, by - antH, 2, antH);
      }

      for (let wy = by + 5; wy < horizon - 5; wy += 7) {
        for (let wx = bx + 4; wx < bx + bw - 4; wx += 6) {
          if (Math.random() < 0.06) {
            const gCol = 190 + Math.floor(Math.random() * 50);
            const alpha = (0.25 + Math.random() * 0.35).toFixed(2);
            ctx.fillStyle = `rgba(255, ${gCol}, 120, ${alpha})`;
            ctx.fillRect(wx, wy, 2, 2);
          }
        }
      }

      bx += bw;
    }

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, horizon, W, H - horizon + 2);

    return off;
  }, []);

  const buildDroneShowData = useCallback((img, W, H, nameStr) => {
    const horizon = H * 0.965;
    const rawText = (nameStr || "").trim().toUpperCase();
    const lines =
      rawText.includes("NASIMA") && rawText.startsWith("HAPPY BIRTHDAY ")
        ? ["HAPPY BIRTHDAY", "NASIMA"]
        : [rawText.slice(0, 26)].filter(Boolean);

    const lineCount = lines.length;
    const singleLineH = Math.min(H * 0.046, W * 0.068);
    const textH = lineCount > 0 ? singleLineH * lineCount + (lineCount - 1) * 6 : 0;
    const gap = lineCount > 0 ? H * 0.018 : 0;
    const room = horizon - H * (W > H ? 0.12 : 0.09);

    const AW = 360;
    const aspect = img.height / Math.max(1, img.width);
    const AH = Math.round(AW * aspect);
    const off = document.createElement("canvas");
    off.width = AW;
    off.height = AH;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, AW, AH);
    const pixels = octx.getImageData(0, 0, AW, AH).data;

    const samples = [];
    const upperRows = Math.floor(AH * 0.62);
    for (let y = 0; y < upperRows; y++) {
      for (let x = 0; x < AW; x++) {
        if (y < 3 || x < 3 || x >= AW - 3) {
          const idx = (y * AW + x) * 4;
          if (pixels[idx + 3] >= 128) {
            samples.push([pixels[idx], pixels[idx + 1], pixels[idx + 2]]);
          }
        }
      }
    }

    let centers = [];
    let tol = 42;
    if (samples.length > 0) {
      for (let k = 0; k < 4; k++) {
        centers.push([...samples[Math.floor((k / 4) * samples.length)]]);
      }
      for (let iter = 0; iter < 10; iter++) {
        const sums = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0],
        ];
        for (let i = 0; i < samples.length; i++) {
          const s = samples[i];
          let best = 0;
          let bestD = Infinity;
          for (let k = 0; k < 4; k++) {
            const d = Math.hypot(
              s[0] - centers[k][0],
              s[1] - centers[k][1],
              s[2] - centers[k][2]
            );
            if (d < bestD) {
              bestD = d;
              best = k;
            }
          }
          sums[best][0] += s[0];
          sums[best][1] += s[1];
          sums[best][2] += s[2];
          sums[best][3] += 1;
        }
        for (let k = 0; k < 4; k++) {
          if (sums[k][3] > 0) {
            centers[k] = [
              sums[k][0] / sums[k][3],
              sums[k][1] / sums[k][3],
              sums[k][2] / sums[k][3],
            ];
          }
        }
      }

      const counts = [0, 0, 0, 0];
      const sampleDists = [];
      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        let best = 0;
        let bestD = Infinity;
        for (let k = 0; k < 4; k++) {
          const d = Math.hypot(
            s[0] - centers[k][0],
            s[1] - centers[k][1],
            s[2] - centers[k][2]
          );
          if (d < bestD) {
            bestD = d;
            best = k;
          }
        }
        counts[best]++;
        sampleDists.push(bestD);
      }
      const validCenters = centers.filter((_, k) => counts[k] >= samples.length * 0.1);
      if (validCenters.length > 0) centers = validCenters;
      sampleDists.sort((a, b) => a - b);
      const spread = sampleDists[Math.floor(sampleDists.length * 0.85)] || 24;
      tol = clamp(spread * 1.6 + 16, 24, 72);
    } else {
      centers = [[240, 240, 240]];
    }

    const bgDistGrid = new Float32Array(AW * AH);
    for (let i = 0; i < AW * AH; i++) {
      const idx = i * 4;
      if (pixels[idx + 3] < 128) {
        bgDistGrid[i] = 0;
        continue;
      }
      const r = pixels[idx],
        g = pixels[idx + 1],
        b = pixels[idx + 2];
      let minD = Infinity;
      for (let k = 0; k < centers.length; k++) {
        const d = Math.hypot(r - centers[k][0], g - centers[k][1], b - centers[k][2]);
        if (d < minD) minD = d;
      }
      bgDistGrid[i] = minD;
    }

    const isBg = new Uint8Array(AW * AH);
    const queue = new Int32Array(AW * AH);
    let qHead = 0,
      qTail = 0;

    const pushIfBg = (x, y) => {
      if (x < 0 || x >= AW || y < 0 || y >= AH) return;
      const p = y * AW + x;
      if (isBg[p]) return;
      const ox = (x - AW * 0.5) / (AW * 0.13);
      const oy = (y - AH * 0.42) / (AH * 0.18);
      if (ox * ox + oy * oy <= 1) return;
      if (bgDistGrid[p] < tol) {
        isBg[p] = 1;
        queue[qTail++] = p;
      }
    };

    for (let x = 0; x < AW; x++) {
      pushIfBg(x, 0);
      pushIfBg(x, AH - 1);
    }
    for (let y = 0; y < AH; y++) {
      pushIfBg(0, y);
      pushIfBg(AW - 1, y);
    }

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const cx = curr % AW;
      const cy = (curr / AW) | 0;
      pushIfBg(cx - 1, cy);
      pushIfBg(cx + 1, cy);
      pushIfBg(cx, cy - 1);
      pushIfBg(cx, cy + 1);
    }

    let fgCount = 0;
    for (let i = 0; i < AW * AH; i++) if (!isBg[i]) fgCount++;
    const fgRatio = fgCount / (AW * AH);

    if (fgRatio < 0.05 || fgRatio > 0.92) {
      for (let y = 0; y < AH; y++) {
        for (let x = 0; x < AW; x++) {
          const dx = (x - AW * 0.5) / (AW * 0.36);
          const dy = (y - AH * 0.54) / (AH * 0.44);
          isBg[y * AW + x] = dx * dx + dy * dy <= 1 ? 0 : 1;
        }
      }
    }

    const skinMask = new Uint8Array(AW * AH);
    const lumaArr = new Float32Array(AW * AH);
    let skinLumList = [];

    for (let i = 0; i < AW * AH; i++) {
      const idx = i * 4;
      const r = pixels[idx],
        g = pixels[idx + 1],
        b = pixels[idx + 2];
      const Y = 0.299 * r + 0.587 * g + 0.114 * b;
      lumaArr[i] = Y / 255;
      if (isBg[i]) continue;
      const Cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
      const Cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
      if (Y > 30 && Cr > 136 && Cr < 178 && Cb > 80 && Cb < 132 && r > b) {
        skinMask[i] = 1;
        skinLumList.push(Y / 255);
      }
    }

    skinLumList.sort((a, b) => a - b);
    const lum90 = skinLumList[Math.floor(skinLumList.length * 0.9)] || 0.65;
    let faceCx = AW * 0.5;
    let faceCy = AH * 0.38;
    let faceW = AW * 0.34;
    let faceH = faceW * 1.32;

    let minSx = AW,
      maxSx = 0,
      minSy = AH,
      maxSy = 0,
      sPts = 0;
    for (let y = 0; y < Math.floor(AH * 0.65); y++) {
      for (let x = 0; x < AW; x++) {
        const p = y * AW + x;
        if (skinMask[p] && lumaArr[p] > lum90 * 0.55) {
          if (x < minSx) minSx = x;
          if (x > maxSx) maxSx = x;
          if (y < minSy) minSy = y;
          if (y > maxSy) maxSy = y;
          sPts++;
        }
      }
    }
    if (sPts > 40) {
      faceCx = (minSx + maxSx) * 0.5;
      faceW = clamp((maxSx - minSx) * 1.05, AW * 0.22, AW * 0.52);
      faceH = faceW * 1.32;
      faceCy = minSy + faceH * 0.46;
    }

    const faceRx = faceW * 0.53;
    const faceRy = faceH * 0.53;

    const subjLums = [];
    for (let i = 0; i < AW * AH; i++) if (!isBg[i]) subjLums.push(lumaArr[i]);
    subjLums.sort((a, b) => a - b);
    const p2 = subjLums[Math.floor(subjLums.length * 0.02)] || 0.05;
    const p98 = subjLums[Math.floor(subjLums.length * 0.985)] || 0.95;
    const span = Math.max(0.15, p98 - p2);

    let fR = 0,
      fG = 0,
      fB = 0,
      fL = 0,
      fCnt = 0;
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const dx = (x - faceCx) / (faceRx * 0.55);
        const dy = (y - faceCy) / (faceRy * 0.55);
        if (dx * dx + dy * dy <= 1) {
          const p = y * AW + x;
          const idx = p * 4;
          const nl = clamp((lumaArr[p] - p2) / span, 0, 1);
          fR += pixels[idx];
          fG += pixels[idx + 1];
          fB += pixels[idx + 2];
          fL += nl;
          fCnt++;
        }
      }
    }
    if (fCnt > 0) {
      fR /= fCnt;
      fG /= fCnt;
      fB /= fCnt;
      fL /= fCnt;
    } else {
      fR = 235;
      fG = 195;
      fB = 175;
      fL = 0.65;
    }
    const FACE_L = Math.max(0.3, fL);

    const scale = Math.min((W * 0.92) / AW, (room - textH - gap) / AH);
    const portraitW = AW * scale;
    const portraitH = AH * scale;
    const spare = room - portraitH - gap - textH;
    const topY = Math.max(H * 0.02, W > H ? spare - H * 0.03 : spare * 0.35);
    const leftX = (W - portraitW) * 0.5;

    const inBust = (px, py) => {
      if (px < 0 || px >= AW || py < 0 || py >= AH) return false;
      if (isBg[py * AW + px]) return false;
      const dx = (px - faceCx) / (AW * 0.5);
      return py < AH * 0.985 - AH * 0.06 * dx * dx;
    };

    const inFaceOval = (px, py) => {
      const dx = (px - faceCx) / faceRx;
      const dy = (py - faceCy) / faceRy;
      return dx * dx + dy * dy <= 1;
    };

    const sp = clamp(Math.min(portraitW, portraitH) / 66, 4.2, 6.2);
    const droneTargets = [];
    const cellSize = sp * 0.58;
    const grid = new Map();

    const canPlace = (tx, ty, minDist) => {
      const gx = Math.floor(tx / cellSize);
      const gy = Math.floor(ty / cellSize);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const list = grid.get(`${gx + dx},${gy + dy}`);
          if (!list) continue;
          for (let i = 0; i < list.length; i++) {
            if (Math.hypot(tx - list[i].x, ty - list[i].y) < minDist) return false;
          }
        }
      }
      return true;
    };

    const addDrone = (tx, ty, col, isFace, isHair, isEye, alphaMul = 1) => {
      const gx = Math.floor(tx / cellSize);
      const gy = Math.floor(ty / cellSize);
      const key = `${gx},${gy}`;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push({ x: tx, y: ty });
      droneTargets.push({
        tx,
        ty,
        col,
        isFace,
        isHair,
        isEye,
        alphaMul,
        isMoon: false,
      });
    };

    const tintColor = (r, g, b, L, isLine) => {
      let cr = r * 1.25 + 22;
      let cg = g * 1.25 + 16;
      let cb = b * 1.25 + 20;
      const mean = (cr + cg + cb) / 3;
      cr = Math.max(0, mean + (cr - mean) * 1.32);
      cg = Math.max(0, mean + (cg - mean) * 1.32);
      cb = Math.max(0, mean + (cb - mean) * 1.32);
      const maxC = Math.max(1, cr, cg, cb);
      cr = (cr / maxC) * 255;
      cg = (cg / maxC) * 255;
      cb = (cb / maxC) * 255;
      if (isLine) {
        return [
          Math.min(255, Math.round(cr * 0.65 + 255 * 0.25)),
          Math.min(255, Math.round(cg * 0.65 + 255 * 0.25)),
          Math.min(255, Math.round(cb * 0.65 + 255 * 0.25)),
        ];
      }
      const v = Math.min(1, 0.55 + 0.65 * Math.pow(clamp(L, 0.08, 1), 0.85));
      return [Math.round(cr * v), Math.round(cg * v), Math.round(cb * v)];
    };

    const rowStep = sp * 0.866;
    let rowIdx = 0;
    for (let ty = topY; ty < topY + portraitH; ty += rowStep, rowIdx++) {
      const xShift = rowIdx % 2 === 1 ? sp * 0.5 : 0;
      for (let tx = leftX + xShift; tx < leftX + portraitW; tx += sp) {
        const px = Math.round((tx - leftX) / scale);
        const py = Math.round((ty - topY) / scale);
        if (!inBust(px, py)) continue;

        const onFace = inFaceOval(px, py);
        const pIdx = py * AW + px;
        const idx = pIdx * 4;
        const r = pixels[idx],
          g = pixels[idx + 1],
          b = pixels[idx + 2];
        const L = clamp((lumaArr[pIdx] - p2) / span, 0, 1);

        if (onFace) {
          const relY = (py - (faceCy - faceRy)) / (faceRy * 2);
          const isEyeBand = relY > 0.16 && relY < 0.48;
          if (L < FACE_L * 0.46) {
            if (isEyeBand && Math.random() < 0.35 && canPlace(tx, ty, sp * 0.72)) {
              const lidCol = tintColor(fR, fG, fB, FACE_L, false);
              addDrone(tx, ty, lidCol, true, false, true, 1);
            }
            continue;
          }
        }

        if (!canPlace(tx, ty, sp * 0.78)) continue;
        const isHairPt = !onFace && L < 0.36;
        const col = tintColor(r, g, b, L, isHairPt);
        const fade = 0.25 + 0.75 * smoothstep((AH * 0.985 - py) / (AH * 0.16));
        addDrone(tx, ty, col, onFace, isHairPt, false, fade);
      }
    }

    const moonCx = leftX + portraitW * 0.22;
    const moonCy = topY + portraitH * 0.22;
    const moonR = Math.max(22, Math.min(W, H) * 0.048);
    const moonStep = Math.max(4.2, sp * 0.76);
    for (let my = moonCy - moonR; my <= moonCy + moonR; my += moonStep * 0.86) {
      for (let mx = moonCx - moonR; mx <= moonCx + moonR; mx += moonStep) {
        const dOuter = Math.hypot(mx - moonCx, my - moonCy);
        const dInner = Math.hypot(
          mx - (moonCx + moonR * 0.38),
          my - (moonCy - moonR * 0.14)
        );
        if (dOuter <= moonR && dInner >= moonR * 0.82) {
          if (canPlace(mx, my, moonStep * 0.7)) {
            droneTargets.push({
              tx: mx,
              ty: my,
              col: [255, 240, 185],
              isFace: false,
              isHair: false,
              isEye: false,
              alphaMul: 1,
              isMoon: true,
            });
          }
        }
      }
    }

    if (lines.length > 0 && textH > 0) {
      const baseUnit = singleLineH / 6;
      lines.forEach((lineText, lIdx) => {
        const cleanLine = lineText.trim();
        if (!cleanLine) return;
        const totalUnits = cleanLine.length * 4 + (cleanLine.length - 1) * 1.6;
        const maxUnitsW = (W * 0.88) / Math.max(1, baseUnit);
        const fitScale = totalUnits > maxUnitsW ? maxUnitsW / totalUnits : 1;
        const unit = baseUnit * fitScale;
        const strW = totalUnits * unit;
        const startX = (W - strW) * 0.5;
        const startY = topY + portraitH + gap + lIdx * (singleLineH + 6);
        const stepLen = 0.74 * unit;
        const placedNamePts = [];

        for (let chIdx = 0; chIdx < cleanLine.length; chIdx++) {
          const ch = cleanLine[chIdx];
          const strokes = GLYPHS[ch];
          if (!strokes) continue;
          const ox = startX + chIdx * 5.6 * unit;
          for (let s = 0; s < strokes.length; s++) {
            const poly = strokes[s];
            for (let p = 0; p < poly.length - 1; p++) {
              const x0 = ox + poly[p][0] * unit;
              const y0 = startY + poly[p][1] * unit;
              const x1 = ox + poly[p + 1][0] * unit;
              const y1 = startY + poly[p + 1][1] * unit;
              const segLen = Math.hypot(x1 - x0, y1 - y0);
              const steps = Math.max(1, Math.round(segLen / Math.max(1, stepLen)));
              for (let k = 0; k <= steps; k++) {
                const frac = k / steps;
                const nx = x0 + (x1 - x0) * frac;
                const ny = y0 + (y1 - y0) * frac;
                const tooClose = placedNamePts.some(
                  (pt) => Math.hypot(nx - pt.x, ny - pt.y) < stepLen * 0.68
                );
                if (!tooClose) {
                  placedNamePts.push({ x: nx, y: ny });
                  droneTargets.push({
                    tx: nx,
                    ty: ny,
                    col: lIdx === 1 ? [255, 200, 130] : [255, 165, 195],
                    isFace: false,
                    isHair: false,
                    isEye: false,
                    alphaMul: 1,
                    isMoon: false,
                  });
                }
              }
            }
          }
        }
      });
    }

    const N = droneTargets.length;
    const sortedByX = [...droneTargets].sort((a, b) => a.tx - b.tx);
    const cols = Math.max(1, Math.ceil(N / 10));

    sortedByX.forEach((d, idx) => {
      const row = idx % 10;
      const col = Math.floor(idx / 10);
      d.lx = W * 0.06 + (col / Math.max(1, cols - 1)) * W * 0.88;
      d.ly = H * 0.975 + row * H * 0.0016;
      d.stagger = Math.random() * 0.22;
      d.phase = Math.random() * Math.PI * 2;
    });

    const spherePts = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / Math.max(1, N - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      spherePts.push({
        sx: Math.cos(theta) * rad,
        sy: y,
        sz: Math.sin(theta) * rad,
      });
    }

    const sortedByY = [...droneTargets].sort((a, b) => a.ty - b.ty);
    const bandCount = Math.max(1, Math.round(Math.sqrt(N) / 1.4));
    const bandSize = Math.ceil(N / bandCount);
    for (let b = 0; b < bandCount; b++) {
      const start = b * bandSize;
      const end = Math.min(N, start + bandSize);
      const dBand = sortedByY.slice(start, end).sort((a, b) => a.tx - b.tx);
      const sBand = spherePts.slice(start, end).sort((a, b) => a.sx - b.sx);
      for (let i = 0; i < dBand.length; i++) {
        dBand[i].sx = sBand[i].sx;
        dBand[i].sy = sBand[i].sy;
        dBand[i].sz = sBand[i].sz;
      }
    }

    const blockH = portraitH + gap + textH;
    const globeCx = W * 0.5;
    const globeCy = topY + blockH * 0.47;
    const globeR = 0.4 * Math.min(W, blockH);

    showStateRef.current.drones = droneTargets;
    showStateRef.current.sp = sp;
    showStateRef.current.globe = { cx: globeCx, cy: globeCy, r: globeR };
    showStateRef.current.portraitBox = {
      x: leftX,
      y: topY,
      w: portraitW,
      h: portraitH,
      faceCx: leftX + faceCx * scale,
      faceCy: topY + faceCy * scale,
      faceRx: faceRx * scale,
      faceRy: faceRy * scale,
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = photoSrc;

    const handleResize = () => {
      if (cancelled || !canvasRef.current) return;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasRef.current.width = Math.floor(W * dpr);
      canvasRef.current.height = Math.floor(H * dpr);
      showStateRef.current.width = W;
      showStateRef.current.height = H;
      showStateRef.current.dpr = dpr;
      showStateRef.current.skylineCanvas = buildSkyline(W, H, dpr);
      if (img.complete && img.naturalWidth > 0) {
        buildDroneShowData(img, W, H, droneName);
      }
    };

    img.onload = () => {
      if (cancelled) return;
      handleResize();
      showStateRef.current.startTime = performance.now();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleResize);
    };
  }, [photoSrc, droneName, buildSkyline, buildDroneShowData]);

  const launchRocket = useCallback(
    (W, H, pBox) => {
      const horizon = H * 0.965;
      const pad = Math.min(W, H) * 0.1;
      let tx = W * (0.04 + Math.random() * 0.92);
      let ty = horizon * (0.08 + Math.random() * 0.65);

      for (let attempt = 0; attempt < 30; attempt++) {
        const cx = W * (0.04 + Math.random() * 0.92);
        const cy = horizon * (0.08 + Math.random() * 0.65);
        const insidePortrait =
          cx > pBox.x - pad &&
          cx < pBox.x + pBox.w + pad &&
          cy > pBox.y - pad &&
          cy < pBox.y + pBox.h + pad;
        if (!insidePortrait) {
          tx = cx;
          ty = cy;
          break;
        }
      }

      const sx = tx + (Math.random() - 0.5) * 60;
      const sy = horizon;
      const dur = 0.9 + Math.random() * 0.6;
      showStateRef.current.rockets.push({
        sx,
        sy,
        tx,
        ty,
        elapsed: 0,
        dur,
      });
      playAutoLaunchSound(sx / Math.max(1, W));
    },
    [playAutoLaunchSound]
  );

  const burstRocket = useCallback(
    (x, y, W, H) => {
      const count = 110 + Math.floor(Math.random() * 80);
      const baseSpeed = Math.min(W, H) * (0.18 + Math.random() * 0.1);
      const isRing = Math.random() < 0.3;
      const isWillow = !isRing && Math.random() < 0.18;
      const palettes = [
        [0, 30],
        [45, 55],
        [120, 160],
        [190, 210],
        [280, 320],
        [330, 350],
      ];
      const pal = palettes[Math.floor(Math.random() * palettes.length)];
      const hue = pal[0] + Math.random() * (pal[1] - pal[0]);

      for (let i = 0; i < count; i++) {
        const ang = isRing
          ? (i / count) * Math.PI * 2
          : Math.random() * Math.PI * 2;
        const spd = isRing
          ? baseSpeed
          : baseSpeed * (0.25 + Math.pow(Math.random(), 0.6) * 0.85);
        showStateRef.current.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: isWillow ? 2.6 + Math.random() : 1.3 + Math.random() * 0.9,
          drag: isWillow ? 1.6 : 1.1,
          isWillow,
          hue,
        });
      }

      showStateRef.current.flashes.push({
        x,
        y,
        life: 0,
        maxLife: 0.6,
        r: 0.32 * Math.min(W, H),
      });
      playAutoBurstSound(x / Math.max(1, W), y / Math.max(1, H), isWillow);
    },
    [playAutoBurstSound]
  );

  useEffect(() => {
    let rafId;
    let prevNow = performance.now();

    const renderLoop = (now) => {
      const dt = Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;

      const st = showStateRef.current;
      const canvas = canvasRef.current;
      if (!canvas || !st.width || !st.height) {
        rafId = requestAnimationFrame(renderLoop);
        return;
      }

      const { width: W, height: H, dpr } = st;
      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.scale(dpr, dpr);

      const horizon = H * 0.965;
      const loopT = ((now - st.startTime) / 1000) % 27;

      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon);
      skyGrad.addColorStop(0, "#010207");
      skyGrad.addColorStop(1, "#0a0b1a");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const launchInterval =
        loopT >= 6 && loopT <= 20
          ? 0.35 + Math.random() * 0.45
          : 1.0 + Math.random() * 1.1;

      if ((now - st.lastLaunchTime) / 1000 > launchInterval) {
        st.lastLaunchTime = now;
        launchRocket(W, H, st.portraitBox);
      }

      for (let i = st.rockets.length - 1; i >= 0; i--) {
        const rk = st.rockets[i];
        rk.elapsed += dt;
        const p = clamp(rk.elapsed / rk.dur, 0, 1);
        const e = 1 - Math.pow(1 - p, 2.2);
        const rx = rk.sx + (rk.tx - rk.sx) * e;
        const ry = rk.sy + (rk.ty - rk.sy) * e;
        const prevE = 1 - Math.pow(1 - Math.max(0, p - 0.05), 2.2);
        const px = rk.sx + (rk.tx - rk.sx) * prevE;
        const py = rk.sy + (rk.ty - rk.sy) * prevE;

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(rx, ry);
        ctx.strokeStyle = "rgba(255, 220, 180, 0.8)";
        ctx.lineWidth = 2;
        ctx.stroke();

        if (p >= 1) {
          burstRocket(rk.tx, rk.ty, W, H);
          st.rockets.splice(i, 1);
        }
      }

      for (let i = st.flashes.length - 1; i >= 0; i--) {
        const fl = st.flashes[i];
        fl.life += dt;
        if (fl.life >= fl.maxLife) {
          st.flashes.splice(i, 1);
          continue;
        }
        const a = 0.22 * (1 - fl.life / fl.maxLife);
        const fg = ctx.createRadialGradient(fl.x, fl.y, 1, fl.x, fl.y, fl.r);
        fg.addColorStop(0, `rgba(255, 230, 190, ${a})`);
        fg.addColorStop(1, "rgba(255, 200, 140, 0)");
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const gravity = H * 0.09;
      for (let i = st.sparks.length - 1; i >= 0; i--) {
        const spk = st.sparks[i];
        spk.life += dt;
        if (spk.life >= spk.maxLife) {
          st.sparks.splice(i, 1);
          continue;
        }
        const damp = Math.exp(-spk.drag * dt);
        spk.vx *= damp;
        spk.vy = spk.vy * damp + gravity * dt;
        spk.x += spk.vx * dt;
        spk.y += spk.vy * dt;

        const lifeRatio = spk.life / spk.maxLife;
        let alpha = Math.pow(1 - lifeRatio, 1.5);
        if (lifeRatio > 0.6) {
          alpha *= 0.6 + 0.4 * Math.sin(40 * spk.life);
        }

        ctx.beginPath();
        ctx.moveTo(spk.x - spk.vx * 0.07, spk.y - spk.vy * 0.07);
        ctx.lineTo(spk.x, spk.y);
        ctx.lineCap = "round";
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = spk.isWillow
          ? `rgba(255, 200, 120, ${alpha})`
          : `hsla(${spk.hue}, 100%, 64%, ${alpha})`;
        ctx.stroke();
      }
      ctx.restore();

      const drones = st.drones;
      const sp = st.sp || 5;
      const dotR = Math.max(1.55, sp * 0.24);
      const globe = st.globe;
      const pBox = st.portraitBox;

      const rotY =
        Math.PI *
        2 *
        (smootherstep((loopT - 1.5) / 6.5) + smootherstep((loopT - 19.6) / 6.5));
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);

      const modT = loopT % 15.5;
      const blinkTimes = [1.2, 5.1, 5.45, 9.6, 13.4];
      let blinkFactor = 0;
      for (let b = 0; b < blinkTimes.length; b++) {
        const diff = modT - blinkTimes[b];
        if (diff >= 0 && diff <= 0.26) {
          blinkFactor = Math.pow(Math.sin((Math.PI * diff) / 0.26), 0.7);
          break;
        }
      }

      const breathScale = 1 + 0.007 * Math.sin((Math.PI * 2 * loopT) / 4.8);
      const breathLift = -0.003 * (pBox.h || 200);

      for (let i = 0; i < drones.length; i++) {
        const d = drones[i];
        const stagger = d.stagger;

        const gx3 = d.sx * cosR - d.sz * sinR;
        const gz3 = d.sx * sinR + d.sz * cosR;
        const persp = 1 / (1.6 - gz3 * 0.5);
        const gx = globe.cx + gx3 * globe.r * persp * 1.25;
        const gy = globe.cy + d.sy * globe.r * persp * 1.25;
        const globeBright = 0.35 + 0.65 * ((gz3 + 1) * 0.5);

        let px = d.tx;
        let py = d.ty;
        if (loopT >= 4.8 && loopT <= 22.8 && !d.isMoon) {
          const anchorX = pBox.faceCx;
          const anchorY = pBox.faceCy + pBox.faceRy;
          px = anchorX + (px - anchorX) * breathScale;
          py = anchorY + (py - anchorY) * breathScale + breathLift;

          if (d.isHair) {
            const distOut = smoothstep(
              Math.hypot(
                (d.tx - pBox.faceCx) / Math.max(1, pBox.faceRx),
                (d.ty - pBox.faceCy) / Math.max(1, pBox.faceRy)
              ) - 0.9
            );
            const headDown = clamp((d.ty - pBox.y) / Math.max(1, pBox.h), 0, 1);
            const wgt = headDown * distOut;
            const side = d.tx >= pBox.faceCx ? 1 : -1;
            px +=
              wgt *
                (3.4 * Math.sin(1.1 * loopT - d.ty * 0.011) +
                  Math.sin(2.3 * loopT + d.ty * 0.03)) +
              wgt * side * 1.1 * Math.sin(0.55 * loopT - d.ty * 0.0055);
            py += wgt * 0.6 * Math.sin(1.1 * loopT - d.ty * 0.011 + 1.3);
          }
        }

        let x = d.lx;
        let y = d.ly;
        let alpha = 0;

        if (loopT < 1.2) {
          alpha = 0.5 * smootherstep(clamp((loopT - stagger * 2.5) / 0.5, 0, 1));
        } else if (loopT < 4.0) {
          const q = smootherstep(
            clamp(((loopT - 1.2) / 2.8 - stagger) / (1 - stagger), 0, 1)
          );
          x = d.lx + (gx - d.lx) * q;
          y = d.ly + (gy - d.ly) * q;
          alpha = 0.5 + (globeBright - 0.5) * q;
        } else if (loopT < 4.8) {
          x = gx;
          y = gy;
          alpha = globeBright;
        } else if (loopT < 8.3) {
          const q = smootherstep(
            clamp(((loopT - 4.8) / 3.5 - stagger) / (1 - stagger), 0, 1)
          );
          x = gx + (px - gx) * q;
          y = gy + (py - gy) * q;
          alpha = globeBright + (1 - globeBright) * q;
        } else if (loopT < 19.3) {
          x = px;
          y = py;
          alpha = 1;
        } else if (loopT < 22.8) {
          const q = smootherstep(
            clamp(((loopT - 19.3) / 3.5 - stagger) / (1 - stagger), 0, 1)
          );
          x = px + (gx - px) * q;
          y = py + (gy - py) * q;
          alpha = 1 + (globeBright - 1) * q;
        } else if (loopT < 26.2) {
          const q = smootherstep(
            clamp(((loopT - 22.8) / 3.4 - stagger) / (1 - stagger), 0, 1)
          );
          x = gx + (d.lx - gx) * q;
          y = gy + (d.ly - gy) * q;
          alpha = globeBright * (1 - q * 0.5);
        } else {
          alpha = 0.5 * (1 - smootherstep((loopT - 26.0) / 1.0));
        }

        if (d.isEye) {
          alpha *= blinkFactor;
        } else {
          alpha *= d.alphaMul;
        }

        if (alpha <= 0.02) continue;

        const [cr, cg, cb] = d.col;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();

        const wr = Math.round(cr + (255 - cr) * 0.65);
        const wg = Math.round(cg + (255 - cg) * 0.65);
        const wb = Math.round(cb + (255 - cb) * 0.65);
        ctx.fillStyle = `rgba(${wr}, ${wg}, ${wb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, dotR * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      if (st.skylineCanvas) {
        ctx.drawImage(st.skylineCanvas, 0, 0, W, H);
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [launchRocket, burstRocket]);

  const handleSkyClick = () => {
    initOrResumeAudio();
    const st = showStateRef.current;
    const loopT = ((performance.now() - st.startTime) / 1000) % 27;
    if (loopT < 4.8) {
      st.startTime = performance.now() - 4800;
    }
  };

  return (
    <div className="drone-fullscreen-wrap">
      <style>{`
        .drone-fullscreen-wrap {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100dvh;
          background: #010207;
          z-index: 2000;
          overflow: hidden;
        }
        .drone-canvas {
          width: 100%;
          height: 100%;
          display: block;
          cursor: pointer;
        }
        .drone-close-top {
          position: fixed;
          top: 16px;
          right: 16px;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.16);
          background: rgba(10,10,18,0.55);
          backdrop-filter: blur(8px);
          color: #ffffff;
          font-size: 1.1rem;
          cursor: pointer;
          z-index: 2020;
        }
      `}</style>

      <canvas
        ref={canvasRef}
        className="drone-canvas"
        onClick={handleSkyClick}
      />

      <button
        type="button"
        className="drone-close-top"
        onClick={onClose}
        aria-label="Close Drone Show"
        title="Close"
      >
        ✕
      </button>
    </div>
  );
}

// ==========================================
// SURPRISE 02: LIVING PORTRAIT REVEAL
// ==========================================
function LivingPortraitReveal({ src, replayKey }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  useEffect(() => {
    let rafId;
    let cancelled = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const w = 360;
    const h = 420;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    const img = new Image();
    img.src = src;

    img.onload = () => {
      if (cancelled) return;

      const cols = 78;
      const rows = 90;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d");

      const imgAspect = img.width / img.height;
      const boxAspect = cols / rows;
      let sx = 0,
        sy = 0,
        sw = img.width,
        sh = img.height;

      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) * 0.2;
      }

      octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);

      let cells = [];
      try {
        const data = octx.getImageData(0, 0, cols, rows).data;
        let bgR = 0,
          bgG = 0,
          bgB = 0,
          bgCount = 0;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (r < 4 || r >= rows - 4 || c < 4 || c >= cols - 4) {
              const idx = (r * cols + c) * 4;
              bgR += data[idx];
              bgG += data[idx + 1];
              bgB += data[idx + 2];
              bgCount++;
            }
          }
        }
        bgR /= Math.max(1, bgCount);
        bgG /= Math.max(1, bgCount);
        bgB /= Math.max(1, bgCount);

        const cellW = w / cols;
        const cellH = h / rows;
        const lumaGrid = new Float32Array(cols * rows);
        for (let i = 0; i < cols * rows; i++) {
          const rIdx = i * 4;
          lumaGrid[i] =
            (data[rIdx] * 0.299 + data[rIdx + 1] * 0.587 + data[rIdx + 2] * 0.114) / 255;
        }

        for (let r = 1; r < rows - 1; r++) {
          for (let c = 1; c < cols - 1; c++) {
            const i = r * cols + c;
            const idx = i * 4;
            const red = data[idx];
            const green = data[idx + 1];
            const blue = data[idx + 2];
            if (data[idx + 3] < 45) continue;

            const nx = c / cols;
            const ny = r / rows;
            const luma = lumaGrid[i];
            const maxCh = Math.max(red, green, blue);
            const minCh = Math.min(red, green, blue);
            const saturation = maxCh > 0 ? (maxCh - minCh) / maxCh : 0;
            const diffFromBg = Math.hypot(red - bgR, green - bgG, blue - bgB);
            const localDiff =
              Math.abs(luma - lumaGrid[i - 1]) +
              Math.abs(luma - lumaGrid[i + 1]) +
              Math.abs(luma - lumaGrid[i - cols]) +
              Math.abs(luma - lumaGrid[i + cols]);

            if (
              (luma > 0.56 && saturation < 0.24 && localDiff < 0.24) ||
              (saturation < 0.18 && diffFromBg < 44 && localDiff < 0.22) ||
              (nx < 0.24 && saturation < 0.28) ||
              (ny < 0.42 && nx > 0.74 && saturation < 0.25) ||
              (ny > 0.72 && nx < 0.32 && saturation < 0.28)
            ) {
              continue;
            }
            if (!(saturation >= 0.18 || localDiff >= 0.18 || luma < 0.48)) continue;

            cells.push({
              bx: (c + 0.5) * cellW,
              by: (r + 0.5) * cellH,
              ox: (Math.random() - 0.5) * 38,
              oy: (Math.random() - 0.5) * 38,
              red,
              green,
              blue,
              luma,
              phase: Math.random() * Math.PI * 2,
              delay: Math.min(2.0, ny * 1.05 + Math.abs(nx - 0.52) * 0.5 + Math.random() * 0.55),
              dur: 0.95 + Math.random() * 0.6,
            });
          }
        }
      } catch {
        cells = [];
      }

      const t0 = performance.now();
      const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
      const dotMaxR = Math.min((w / cols) * 0.55, 3.1);

      const renderFrame = (now) => {
        if (cancelled) return;
        const elapsed = (now - t0) / 1000;
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, w, h);

        const ptr = pointerRef.current;
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const p = (elapsed - cell.delay) / cell.dur;
          if (p <= 0) continue;
          const t = Math.min(1, p);
          const e = easeOutCubic(t);

          let x =
            cell.bx +
            cell.ox * (1 - e) +
            Math.sin(now * 0.0022 + cell.phase) * (0.45 + (1 - t) * 1.8);
          let y =
            cell.by +
            cell.oy * (1 - e) +
            Math.cos(now * 0.0019 + cell.phase) * (0.45 + (1 - t) * 1.8);

          if (ptr.active) {
            const dx = x - ptr.x;
            const dy = y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 54 && dist > 0.1) {
              const push = ((54 - dist) / 54) * 7;
              x += (dx / dist) * push;
              y += (dy / dist) * push;
            }
          }

          const shimmer = 0.86 + 0.14 * Math.sin(now * 0.005 + cell.phase);
          const dotR = Math.max(1.15, Math.min(dotMaxR, (1.15 + cell.luma * 2.0) * shimmer));
          const settle = Math.min(1, Math.max(0, (t - 0.25) / 0.75));
          const rCol = Math.round(242 + (cell.red - 242) * settle);
          const gCol = Math.round(236 + (cell.green - 236) * settle);
          const bCol = Math.round(248 + (cell.blue - 248) * settle);

          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${0.35 + 0.65 * e})`;
          ctx.fill();
        }
        rafId = requestAnimationFrame(renderFrame);
      };

      rafId = requestAnimationFrame(renderFrame);
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [src, replayKey]);

  const updatePointer = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    pointerRef.current = {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
      active: true,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={updatePointer}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      onTouchMove={updatePointer}
      onTouchStart={updatePointer}
      onTouchEnd={() => {
        pointerRef.current.active = false;
      }}
      style={{
        width: "100%",
        maxWidth: "360px",
        height: "auto",
        aspectRatio: "360 / 420",
        borderRadius: "14px",
        background: "#000000",
        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.75)",
        display: "block",
        margin: "0 auto",
        touchAction: "none",
      }}
    />
  );
}

// ==========================================
// CAKE SCENE RENDERER (PERSISTENT CUT HOLES)
// ==========================================
function drawRealisticCakeScene(
  ctx,
  width,
  height,
  candles,
  timeMs,
  activeStroke,
  cutSlices,
  draggingSliceId
) {
  ctx.clearRect(0, 0, width, height);

  const cx = width * 0.5;
  const baseY = height * 0.79;
  const cakeW = Math.min(width * 0.68, 250);
  const cakeH = 122;
  const rxTop = cakeW * 0.5;
  const ryTop = cakeW * 0.165;
  const topY = baseY - cakeH;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 12, rxTop + 26, ryTop + 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(70, 42, 30, 0.22)";
  ctx.fill();

  const plateGrad = ctx.createLinearGradient(0, baseY - 2, 0, baseY + 24);
  plateGrad.addColorStop(0, "#ffffff");
  plateGrad.addColorStop(0.7, "#ece4dc");
  plateGrad.addColorStop(1, "#cfc3b8");
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 8, rxTop + 20, ryTop + 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = plateGrad;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(150, 130, 115, 0.35)";
  ctx.stroke();
  ctx.restore();

  const drawSingleCandle = (targetCtx, c, idx) => {
    const mx = width * c.x;
    const myTop = topY - c.h + 10;
    const myBot = topY + 6;

    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.ellipse(mx + 2, myBot + 1, 4, 2, 0, 0, Math.PI * 2);
    targetCtx.fillStyle = "rgba(0,0,0,0.18)";
    targetCtx.fill();

    targetCtx.beginPath();
    targetCtx.roundRect(mx - 3.2, myTop, 6.4, myBot - myTop, 2);
    targetCtx.fillStyle = "#fff9f2";
    targetCtx.fill();
    targetCtx.lineWidth = 0.8;
    targetCtx.strokeStyle = "#e5989b";
    targetCtx.stroke();

    targetCtx.strokeStyle = "#f2849e";
    targetCtx.lineWidth = 1.6;
    for (let sy = myTop + 6; sy < myBot - 2; sy += 8) {
      targetCtx.beginPath();
      targetCtx.moveTo(mx - 3, sy);
      targetCtx.lineTo(mx + 3, sy + 3);
      targetCtx.stroke();
    }

    targetCtx.beginPath();
    targetCtx.moveTo(mx, myTop);
    targetCtx.lineTo(mx, myTop - 5);
    targetCtx.strokeStyle = "#2b2d42";
    targetCtx.lineWidth = 1.4;
    targetCtx.stroke();

    if (c.lit) {
      const flicker = Math.sin(timeMs * 0.022 + idx * 1.7) * 2.2;
      const scaleY = 1 + Math.cos(timeMs * 0.019 + idx) * 0.1;

      const glow = targetCtx.createRadialGradient(
        mx,
        myTop - 13,
        1,
        mx,
        myTop - 13,
        18
      );
      glow.addColorStop(0, "rgba(255, 214, 102, 0.65)");
      glow.addColorStop(1, "rgba(255, 159, 28, 0)");
      targetCtx.fillStyle = glow;
      targetCtx.beginPath();
      targetCtx.arc(mx, myTop - 13, 18, 0, Math.PI * 2);
      targetCtx.fill();

      targetCtx.save();
      targetCtx.translate(mx, myTop - 5);
      targetCtx.rotate((flicker * Math.PI) / 180);
      targetCtx.scale(1, scaleY);
      const flameGrad = targetCtx.createLinearGradient(0, 0, 0, -20);
      flameGrad.addColorStop(0, "#ff9f1c");
      flameGrad.addColorStop(0.55, "#ffd166");
      flameGrad.addColorStop(1, "#fff8d6");
      targetCtx.beginPath();
      targetCtx.moveTo(0, 0);
      targetCtx.bezierCurveTo(6.5, -3, 5.5, -13, 0, -20);
      targetCtx.bezierCurveTo(-5.5, -13, -6.5, -3, 0, 0);
      targetCtx.fillStyle = flameGrad;
      targetCtx.fill();
      targetCtx.restore();
    }

    if (!c.lit && c.smokeStart) {
      const elapsed = (timeMs - c.smokeStart) / 1000;
      if (elapsed >= 0 && elapsed < 2.2) {
        for (let p = 0; p < 4; p++) {
          const pAge = elapsed - p * 0.18;
          if (pAge > 0 && pAge < 1.6) {
            const alpha = Math.max(0, (1 - pAge / 1.6) * 0.55);
            const sx = mx + Math.sin(pAge * 4 + p) * 7;
            const sy = myTop - 7 - pAge * 36;
            const sr = 2.5 + pAge * 6;
            targetCtx.beginPath();
            targetCtx.arc(sx, sy, sr, 0, Math.PI * 2);
            targetCtx.fillStyle = `rgba(165, 165, 175, ${alpha})`;
            targetCtx.fill();
          }
        }
      }
    }
    targetCtx.restore();
  };

  const drawCakeCylinder = (targetCtx) => {
    const bodyGrad = targetCtx.createLinearGradient(cx - rxTop, 0, cx + rxTop, 0);
    bodyGrad.addColorStop(0, "#e2c49e");
    bodyGrad.addColorStop(0.24, "#f9ead6");
    bodyGrad.addColorStop(0.55, "#fff6ea");
    bodyGrad.addColorStop(0.82, "#eed2b0");
    bodyGrad.addColorStop(1, "#d8b68e");

    targetCtx.beginPath();
    targetCtx.moveTo(cx - rxTop, topY);
    targetCtx.lineTo(cx - rxTop, baseY);
    targetCtx.ellipse(cx, baseY, rxTop, ryTop, 0, Math.PI, 0, true);
    targetCtx.lineTo(cx + rxTop, topY);
    targetCtx.ellipse(cx, topY, rxTop, ryTop, 0, 0, Math.PI, false);
    targetCtx.closePath();
    targetCtx.fillStyle = bodyGrad;
    targetCtx.fill();

    targetCtx.save();
    targetCtx.fillStyle = "#9b182e";
    targetCtx.textAlign = "center";
    targetCtx.font = "italic bold 19px Georgia, serif";
    targetCtx.fillText("Happy", cx, topY + 50);
    targetCtx.fillText("Birthday", cx, topY + 70);
    targetCtx.font = "bold 16px Georgia, serif";
    targetCtx.fillText("♡", cx, topY + 89);

    const hearts = [
      [cx - 66, topY + 33, 9],
      [cx - 52, topY + 60, 8],
      [cx - 74, topY + 84, 9],
      [cx + 62, topY + 37, 9],
      [cx + 76, topY + 64, 8],
      [cx + 56, topY + 88, 9],
    ];
    hearts.forEach(([hx, hy, sz]) => {
      targetCtx.fillStyle = "#c9183a";
      targetCtx.font = `${sz}px sans-serif`;
      targetCtx.fillText("♥", hx, hy);
    });

    const pearls = [
      [cx - 42, topY + 41],
      [cx - 78, topY + 55],
      [cx - 34, topY + 92],
      [cx + 44, topY + 45],
      [cx + 72, topY + 90],
      [cx + 36, topY + 100],
    ];
    pearls.forEach(([px, py]) => {
      targetCtx.beginPath();
      targetCtx.arc(px, py, 2.1, 0, Math.PI * 2);
      targetCtx.fillStyle = "#fff8ee";
      targetCtx.fill();
    });
    targetCtx.restore();

    const botCount = 15;
    for (let i = 0; i <= botCount; i++) {
      const ang = Math.PI * (i / botCount);
      const bx = cx - Math.cos(ang) * rxTop;
      const by = baseY + Math.sin(ang) * ryTop - 2;
      const rGrad = targetCtx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 10);
      rGrad.addColorStop(0, "#ffe0e9");
      rGrad.addColorStop(0.65, "#f48fb1");
      rGrad.addColorStop(1, "#d85a82");
      targetCtx.beginPath();
      targetCtx.arc(bx, by, 9.5, 0, Math.PI * 2);
      targetCtx.fillStyle = rGrad;
      targetCtx.fill();
    }

    const topGrad = targetCtx.createRadialGradient(cx, topY - 4, 8, cx, topY, rxTop);
    topGrad.addColorStop(0, "#fff2f6");
    topGrad.addColorStop(0.7, "#ffd6e3");
    topGrad.addColorStop(1, "#f7a1bd");
    targetCtx.beginPath();
    targetCtx.ellipse(cx, topY, rxTop, ryTop, 0, 0, Math.PI * 2);
    targetCtx.fillStyle = topGrad;
    targetCtx.fill();

    const ringCount = 24;
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (rxTop - 7);
      const sy = topY + Math.sin(a) * (ryTop - 3);
      const sGrad = targetCtx.createRadialGradient(sx - 2, sy - 2, 1, sx, sy, 10.5);
      sGrad.addColorStop(0, "#ffe5ec");
      sGrad.addColorStop(0.6, "#f284a8");
      sGrad.addColorStop(1, "#cf4c76");
      targetCtx.beginPath();
      targetCtx.arc(sx, sy, 9.5, 0, Math.PI * 2);
      targetCtx.fillStyle = sGrad;
      targetCtx.fill();
    }

    const berries = [
      [cx - 56, topY - 8],
      [cx - 12, topY - 14],
      [cx + 34, topY - 10],
      [cx + 68, topY - 2],
      [cx - 26, topY + 6],
    ];
    berries.forEach(([stx, sty]) => {
      targetCtx.save();
      targetCtx.fillStyle = "#3a6b35";
      targetCtx.beginPath();
      targetCtx.ellipse(stx - 3, sty - 6, 6, 2.5, -0.4, 0, Math.PI * 2);
      targetCtx.ellipse(stx + 4, sty - 6, 6, 2.5, 0.4, 0, Math.PI * 2);
      targetCtx.fill();

      const bGrad = targetCtx.createRadialGradient(stx - 2, sty - 2, 1, stx, sty + 2, 11);
      bGrad.addColorStop(0, "#ff4d6d");
      bGrad.addColorStop(0.75, "#c9184a");
      bGrad.addColorStop(1, "#7a0c28");
      targetCtx.beginPath();
      targetCtx.moveTo(stx, sty - 5);
      targetCtx.quadraticCurveTo(stx + 11, sty - 2, stx, sty + 11);
      targetCtx.quadraticCurveTo(stx - 11, sty - 2, stx, sty - 5);
      targetCtx.fillStyle = bGrad;
      targetCtx.fill();
      targetCtx.restore();
    });
  };

  const offCake = document.createElement("canvas");
  offCake.width = Math.max(1, Math.floor(width));
  offCake.height = Math.max(1, Math.floor(height));
  const octx = offCake.getContext("2d");
  drawCakeCylinder(octx);

  const allRemovedFromBase = cutSlices.filter((s) => s.detached);
  if (allRemovedFromBase.length > 0) {
    octx.save();
    octx.globalCompositeOperation = "destination-out";
    allRemovedFromBase.forEach((sl) => {
      if (sl.poly.length >= 3) {
        octx.beginPath();
        octx.moveTo(sl.poly[0].x, sl.poly[0].y);
        for (let i = 1; i < sl.poly.length; i++) {
          octx.lineTo(sl.poly[i].x, sl.poly[i].y);
        }
        octx.closePath();
        octx.fill();
      }
    });
    octx.restore();
  }

  ctx.drawImage(offCake, 0, 0);

  candles.forEach((c, idx) => {
    const mx = width * c.x;
    const flameY = topY - c.h + 2;
    const removedWithSlice = allRemovedFromBase.some((sl) =>
      isPointInPoly({ x: mx, y: flameY + 12 }, sl.poly)
    );
    if (!removedWithSlice) {
      drawSingleCandle(ctx, c, idx);
    }
  });

  const activeSlices = cutSlices.filter((s) => s.detached && !s.eaten);
  activeSlices.forEach((sl) => {
    ctx.save();
    ctx.translate(sl.offsetX, sl.offsetY);

    if (draggingSliceId === sl.id) {
      ctx.shadowColor = "rgba(65, 25, 18, 0.35)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
    }

    ctx.beginPath();
    ctx.moveTo(sl.poly[0].x, sl.poly[0].y);
    for (let i = 1; i < sl.poly.length; i++) {
      ctx.lineTo(sl.poly[i].x, sl.poly[i].y);
    }
    ctx.closePath();

    ctx.save();
    ctx.clip();
    drawCakeCylinder(ctx);
    ctx.strokeStyle = "rgba(155, 24, 46, 0.7)";
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    candles.forEach((c, idx) => {
      const mx = width * c.x;
      const flameY = topY - c.h + 2;
      if (isPointInPoly({ x: mx, y: flameY + 12 }, sl.poly)) {
        drawSingleCandle(ctx, c, idx);
      }
    });

    ctx.restore();
  });

  if (activeStroke && activeStroke.length > 1) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(activeStroke[0].x, activeStroke[0].y);
    for (let i = 1; i < activeStroke.length; i++) {
      ctx.lineTo(activeStroke[i].x, activeStroke[i].y);
    }
    ctx.strokeStyle = "#c9184a";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.restore();
  }
}

export default function Celebration({ onComplete, onNext }) {
  const [phase, setPhase] = useState("wish");
  const [interactionMode, setInteractionMode] = useState("cut");
  const [candles, setCandles] = useState(
    CANDLE_SPECS.map((c) => ({ ...c, lit: true, smokeStart: null }))
  );

  const [activeStroke, setActiveStroke] = useState(null);
  const [cutSlices, setCutSlices] = useState([]);
  const [draggingSliceId, setDraggingSliceId] = useState(null);
  const [statusHint, setStatusHint] = useState(
    "Swipe across any part of the cake once to cut a slice!"
  );

  const [hasEverEaten, setHasEverEaten] = useState(false);
  const [eatenCount, setEatenCount] = useState(0);
  const [eatToast, setEatToast] = useState("");

  const [openedIds, setOpenedIds] = useState([]);
  const [selectedGift, setSelectedGift] = useState(null);
  const [replayKey, setReplayKey] = useState(0);
  const [particles, setParticles] = useState([]);

  const canvasRef = useRef(null);
  const eaterZoneRef = useRef(null);
  const strokeRef = useRef([]);
  const sliceDragOffsetRef = useRef({ x: 0, y: 0 });

  const spawnCelebration = useCallback(() => {
    const palette = ["#ff4d8d", "#ffd166", "#c9184a", "#ffffff", "#ff8fab", "#a8dadc"];
    const list = Array.from({ length: 65 }).map((_, i) => ({
      id: i,
      kind: i % 2 === 0 ? "confetti" : "snow",
      left: Math.random() * 100,
      delay: Math.random() * 1.5,
      duration: 2.6 + Math.random() * 2.2,
      size: i % 2 === 0 ? 7 + Math.random() * 6 : 5 + Math.random() * 6,
      color: palette[i % palette.length],
      drift: (Math.random() - 0.5) * 90,
    }));
    setParticles(list);
  }, []);

  useEffect(() => {
    let rafId;
    const render = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const targetW = Math.max(1, Math.floor(rect.width * dpr));
        const targetH = Math.max(1, Math.floor(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext("2d");
        ctx.save();
        ctx.scale(dpr, dpr);
        drawRealisticCakeScene(
          ctx,
          rect.width,
          rect.height,
          candles,
          now,
          activeStroke,
          cutSlices,
          draggingSliceId
        );
        ctx.restore();
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [candles, activeStroke, cutSlices, draggingSliceId]);

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches?.[0] || e.changedTouches?.[0];
    const clientX = touch ? touch.clientX : e.clientX;
    const clientY = touch ? touch.clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      clientX,
      clientY,
    };
  };

  const checkSliceReachedEater = (clientX, clientY) => {
    const zone = eaterZoneRef.current;
    const canvas = canvasRef.current;
    if (!zone || !canvas) return false;
    const zRect = zone.getBoundingClientRect();
    const cRect = canvas.getBoundingClientRect();

    const nearVertical = clientY >= zRect.top - 58 && clientY <= zRect.bottom + 36;
    const nearHorizontal = clientX >= zRect.left - 55 && clientX <= zRect.right + 55;
    const draggedDownToEater = clientY > cRect.bottom - 10 && nearHorizontal;

    return (nearVertical && nearHorizontal) || draggedDownToEater;
  };

  const triggerSliceEaten = (sliceId) => {
    setCutSlices((prev) =>
      prev.map((s) => (s.id === sliceId ? { ...s, eaten: true } : s))
    );
    setEatenCount((c) => c + 1);
    setHasEverEaten(true);
    setEatToast("Yum! Cut another slice anytime to feed more 😋🍰");
    setInteractionMode("cut");
    setStatusHint("Slice eaten! Swipe once anywhere to cut another piece.");
  };

  const handleCanvasClick = (e) => {
    if (phase !== "wish") return;
    const pt = getCanvasPoint(e);
    const canvas = canvasRef.current;
    if (!pt || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const topY = rect.height * 0.79 - 122;

    for (const c of candles) {
      if (!c.lit) continue;
      const mx = rect.width * c.x;
      const flameY = topY - c.h + 2;
      if (Math.hypot(pt.x - mx, pt.y - flameY) <= 28) {
        setCandles((prev) => {
          const next = prev.map((item) =>
            item.id === c.id
              ? { ...item, lit: false, smokeStart: performance.now() }
              : item
          );
          if (next.every((item) => !item.lit)) {
            setTimeout(() => setPhase("cut"), 450);
          }
          return next;
        });
        break;
      }
    }
  };

  const buildSingleSwipeSlice = (pts) => {
    if (!pts || pts.length < 2) return null;
    const start = pts[0];
    const end = pts[pts.length - 1];
    const closeDist = Math.hypot(end.x - start.x, end.y - start.y);

    if (pts.length >= 6 && closeDist < 55) {
      const cxPoly = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
      const midX = canvasRef.current
        ? canvasRef.current.getBoundingClientRect().width * 0.5
        : 150;
      const dx = cxPoly - midX;
      return {
        poly: pts,
        offsetX: dx >= 0 ? 18 : -18,
        offsetY: 10,
        detached: true,
        eaten: false,
      };
    }

    const vx = end.x - start.x;
    const vy = end.y - start.y;
    const len = Math.hypot(vx, vy) || 1;
    const nx = -vy / len;
    const ny = vx / len;
    const halfThick = 15;
    const pushOut = 18;

    const poly = [
      { x: start.x + nx * halfThick, y: start.y + ny * halfThick },
      { x: end.x + nx * halfThick, y: end.y + ny * halfThick },
      { x: end.x - nx * halfThick, y: end.y - ny * halfThick },
      { x: start.x - nx * halfThick, y: start.y - ny * halfThick },
    ];

    return {
      poly,
      offsetX: nx * pushOut,
      offsetY: ny * pushOut + 6,
      detached: true,
      eaten: false,
    };
  };

  const findHitDetachedSlice = (pt) => {
    for (let i = cutSlices.length - 1; i >= 0; i--) {
      const s = cutSlices[i];
      if (!s.detached || s.eaten) continue;
      const shiftedPoly = s.poly.map((p) => ({
        x: p.x + s.offsetX,
        y: p.y + s.offsetY,
      }));
      if (isPointInPoly(pt, shiftedPoly)) {
        return s;
      }
    }
    return null;
  };

  const handlePointerDown = (e) => {
    if (phase === "wish") return;
    const pt = getCanvasPoint(e);
    if (!pt) return;

    const hitSlice = findHitDetachedSlice(pt);
    if (hitSlice) {
      sliceDragOffsetRef.current = {
        x: pt.x - hitSlice.offsetX,
        y: pt.y - hitSlice.offsetY,
      };
      setDraggingSliceId(hitSlice.id);
      return;
    }

    if (interactionMode === "cut") {
      strokeRef.current = [pt];
      setActiveStroke([pt]);
    }
  };

  const handlePointerMove = (e) => {
    const pt = getCanvasPoint(e);
    if (!pt) return;

    if (draggingSliceId !== null) {
      setCutSlices((prev) =>
        prev.map((s) =>
          s.id === draggingSliceId
            ? {
                ...s,
                offsetX: pt.x - sliceDragOffsetRef.current.x,
                offsetY: pt.y - sliceDragOffsetRef.current.y,
              }
            : s
        )
      );

      if (checkSliceReachedEater(pt.clientX, pt.clientY)) {
        const eatenId = draggingSliceId;
        setDraggingSliceId(null);
        triggerSliceEaten(eatenId);
      }
      return;
    }

    if (interactionMode === "cut" && strokeRef.current.length > 0) {
      const last = strokeRef.current[strokeRef.current.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) > 4) {
        const nextStroke = [...strokeRef.current, pt];
        strokeRef.current = nextStroke;
        setActiveStroke(nextStroke);
      }
    }
  };

  const handlePointerUp = () => {
    if (draggingSliceId !== null) {
      setDraggingSliceId(null);
      return;
    }

    if (interactionMode === "cut" && strokeRef.current.length > 1) {
      const pts = strokeRef.current;
      strokeRef.current = [];
      setActiveStroke(null);

      const totalLen = pts.reduce((acc, p, idx) => {
        if (idx === 0) return 0;
        return acc + Math.hypot(p.x - pts[idx - 1].x, p.y - pts[idx - 1].y);
      }, 0);

      if (totalLen > 16) {
        const sliceObj = buildSingleSwipeSlice(pts);
        if (sliceObj) {
          const newId = Date.now() + Math.random();
          setCutSlices((prev) => [...prev, { ...sliceObj, id: newId }]);
          setPhase("done");
          setStatusHint("Slice separated! Drag it down to feed, or swipe again to cut more.");
          spawnCelebration();
        }
      }
    }
  };

  const handleResetCake = () => {
    setCandles(CANDLE_SPECS.map((c) => ({ ...c, lit: true, smokeStart: null })));
    setCutSlices([]);
    setActiveStroke(null);
    setDraggingSliceId(null);
    setHasEverEaten(false);
    setEatenCount(0);
    setEatToast("");
    setPhase("wish");
    setInteractionMode("cut");
    setStatusHint("Tap the flame on each candle to blow it out.");
  };

  const handleGiftClick = (gift) => {
    setSelectedGift(gift);
    if (gift.livingPortraitReveal || gift.lilyBouquetModal) {
      setReplayKey((k) => k + 1);
    }
    if (!openedIds.includes(gift.id)) {
      setOpenedIds((prev) => [...prev, gift.id]);
    }
  };

  const leftGifts = GIFTS.filter((g) => g.side === "left");
  const rightGifts = GIFTS.filter((g) => g.side === "right");
  const hasCutAnySlice = cutSlices.some((s) => s.detached);
  const activeDetachedCount = cutSlices.filter((s) => s.detached && !s.eaten).length;

  return (
    <div className="ref-scene-root">
      <style>{`
        .ref-scene-root {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 14px 12px 20px;
          background:
            linear-gradient(145deg, rgba(255, 246, 225, 0.35) 0%, transparent 45%),
            linear-gradient(180deg, #ead8c8 0%, #dfc3ae 52%, #d3b29b 100%);
          overflow-x: hidden;
          user-select: none;
          -webkit-user-select: none;
          font-family: Georgia, "Times New Roman", serif;
        }

        .bg-balloons-top {
          position: relative;
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          pointer-events: none;
          z-index: 5;
        }

        .bal-pair {
          display: flex;
          gap: 10px;
        }

        .bal-item {
          position: relative;
          width: 34px;
          height: 42px;
          border-radius: 50% 50% 45% 45%;
          background: radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.78), var(--bc));
          box-shadow: 0 6px 12px rgba(60, 32, 20, 0.16);
          animation: balFloat 3.4s ease-in-out infinite;
        }
        .bal-item::after {
          content: "";
          position: absolute;
          bottom: -15px;
          left: 50%;
          width: 1px;
          height: 15px;
          background: rgba(90, 52, 38, 0.38);
        }
        .bal-item:nth-child(2) {
          margin-top: 8px;
          animation-delay: 1s;
        }

        @keyframes balFloat {
          0%, 100% { transform: translateY(0) rotate(-2.5deg); }
          50% { transform: translateY(-6px) rotate(2.5deg); }
        }

        .top-guide-box {
          position: relative;
          z-index: 15;
          text-align: center;
          max-width: 580px;
          margin: 2px auto 6px;
        }

        .guide-main-title {
          margin: 0 0 5px;
          font-size: clamp(1.45rem, 4vw, 2.1rem);
          color: #6b1924;
          font-weight: 700;
        }

        .guide-sub-text {
          margin: 0 auto;
          display: inline-block;
          font-size: clamp(0.82rem, 2.2vw, 0.94rem);
          color: #492b23;
          background: rgba(255, 250, 245, 0.88);
          padding: 4px 14px;
          border-radius: 999px;
          border: 1px solid rgba(155, 36, 52, 0.25);
        }

        .cake-tool-row {
          margin-top: 8px;
          display: flex;
          justify-content: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .cake-tool-btn {
          border: 1px solid rgba(107, 25, 36, 0.35);
          background: rgba(255, 252, 248, 0.9);
          color: #5c1622;
          padding: 4px 12px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 700;
          cursor: pointer;
        }

        .cake-tool-btn.active {
          background: #9b182e;
          color: #ffffff;
          border-color: #9b182e;
        }

        .center-table-area {
          position: relative;
          width: 100%;
          max-width: 920px;
          margin: auto;
          padding: 24px 10px 16px;
          border-radius: 22px;
          background:
            radial-gradient(ellipse at 50% 35%, rgba(255, 255, 255, 0.72), transparent 68%),
            repeating-linear-gradient(
              115deg,
              rgba(170, 145, 130, 0.14) 0px,
              rgba(170, 145, 130, 0.14) 3px,
              transparent 3px,
              transparent 22px
            ),
            linear-gradient(180deg, #f4ede6 0%, #e4d8ce 100%);
          box-shadow:
            0 14px 30px rgba(55, 28, 18, 0.2),
            inset 0 2px 6px rgba(255, 255, 255, 0.85);
          display: grid;
          grid-template-columns: 1fr minmax(250px, 340px) 1fr;
          align-items: center;
          gap: 8px;
          z-index: 10;
        }

        @media (max-width: 640px) {
          .center-table-area {
            grid-template-columns: 78px 1fr 78px;
            padding: 16px 6px 12px;
            gap: 4px;
          }
        }

        .side-gifts-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          z-index: 12;
        }

        .gift-trigger-btn {
          background: none;
          border: none;
          padding: 3px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: transform 0.2s ease;
        }
        .gift-trigger-btn:hover,
        .gift-trigger-btn:active {
          transform: translateY(-4px) scale(1.05);
        }

        .gift-3d-box {
          position: relative;
          width: 58px;
          height: 48px;
          border-radius: 6px;
          background: var(--gbg);
          box-shadow: 0 8px 14px rgba(45, 22, 16, 0.24), inset 0 2px 3px rgba(255, 255, 255, 0.45);
        }

        @media (max-width: 640px) {
          .gift-3d-box {
            width: 48px;
            height: 40px;
          }
        }

        .gift-3d-lid {
          position: absolute;
          top: -6px;
          left: -2px;
          width: calc(100% + 4px);
          height: 11px;
          border-radius: 5px;
          background: var(--gbg);
          filter: brightness(1.06);
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.15);
        }

        .gift-rib-v {
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%);
          width: 9px;
          height: calc(100% + 6px);
          background: var(--grb);
          z-index: 2;
        }

        .gift-rib-h {
          position: absolute;
          top: 50%;
          left: 0;
          transform: translateY(-50%);
          width: 100%;
          height: 8px;
          background: var(--grb);
          z-index: 1;
        }

        .gift-bow-top {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.9rem;
          z-index: 3;
        }

        .gift-caption-tag {
          margin-top: 5px;
          font-size: 0.68rem;
          font-weight: 700;
          color: #492b23;
          background: rgba(255, 252, 248, 0.88);
          padding: 2px 7px;
          border-radius: 999px;
        }

        .cake-canvas-holder {
          position: relative;
          width: 100%;
          height: 245px;
          display: flex;
          align-items: center;
          justify-content: center;
          touch-action: none;
          cursor: ${interactionMode === "move" ? "grab" : "crosshair"};
        }

        .cake-canvas-el {
          width: 100%;
          height: 100%;
          display: block;
        }

        .cake-eater-stage {
          position: relative;
          width: 100%;
          max-width: 420px;
          margin: 10px auto 4px;
          padding: 10px 16px 12px;
          border-radius: 20px;
          background: rgba(255, 251, 246, 0.92);
          border: 1.5px solid rgba(155, 24, 46, 0.25);
          box-shadow: 0 8px 20px rgba(55, 28, 18, 0.14);
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 16;
          animation: eaterPopIn 0.35s ease-out;
        }

        @keyframes eaterPopIn {
          from { opacity: 0; transform: translateY(12px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .cake-eater-img {
          width: 112px;
          height: 112px;
          object-fit: contain;
          border-radius: 14px;
          transition: transform 0.2s ease;
        }

        .cake-eater-img.eating {
          transform: scale(1.06);
        }

        .cake-eater-caption {
          margin-top: 5px;
          font-size: 0.8rem;
          font-weight: 700;
          color: #6b1924;
          text-align: center;
        }

        .bottom-bar {
          position: relative;
          z-index: 15;
          text-align: center;
          margin-top: 6px;
        }

        .bottom-status-txt {
          margin: 0;
          font-size: 0.84rem;
          color: #492b23;
          font-weight: 600;
        }

        .next-step-btn {
          margin-top: 8px;
          background: linear-gradient(135deg, #c9184a, #800f2f);
          color: #ffffff;
          border: none;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(128, 15, 47, 0.35);
        }

        .gift-modal-bg {
          position: fixed;
          inset: 0;
          background: rgba(14, 10, 12, 0.82);
          backdrop-filter: blur(6px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
        }

        .gift-modal-panel {
          position: relative;
          width: 100%;
          max-width: 540px;
          max-height: 92dvh;
          overflow-y: auto;
          background: linear-gradient(180deg, #fffdfb 0%, #fdf0f3 100%);
          border-radius: 22px;
          padding: 24px 16px 20px;
          text-align: center;
          box-shadow: 0 22px 50px rgba(0, 0, 0, 0.5);
          border: 2px solid #f4acb7;
          box-sizing: border-box;
        }

        .gift-modal-panel.dark-stage {
          background: #000000;
          border-color: rgba(255, 255, 255, 0.16);
          color: #ffffff;
        }

        .gift-close-btn {
          position: sticky;
          float: right;
          top: 0;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: #ffe5ec;
          color: #9b182e;
          font-size: 1.15rem;
          font-weight: 800;
          cursor: pointer;
          z-index: 10;
        }

        .gift-modal-panel.dark-stage .gift-close-btn {
          background: rgba(255, 255, 255, 0.15);
          color: #ffffff;
        }

        .gift-modal-badge {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #9b182e;
          background: #ffe5ec;
          padding: 4px 12px;
          border-radius: 999px;
          margin-bottom: 8px;
        }

        .gift-modal-panel.dark-stage .gift-modal-badge {
          background: rgba(255, 255, 255, 0.14);
          color: #ffd6e5;
        }

        .gift-modal-h3 {
          margin: 0 0 10px;
          font-size: 1.32rem;
          color: #3a141e;
          clear: both;
        }

        .gift-modal-panel.dark-stage .gift-modal-h3 {
          color: #ffffff;
        }

        .full-note-photo {
          width: 100%;
          max-height: 68dvh;
          object-fit: contain;
          border-radius: 14px;
          background: #f6efe9;
          box-shadow: 0 10px 24px rgba(45, 18, 25, 0.2);
          display: block;
          margin: 0 auto 10px;
        }

        .replay-reveal-btn {
          margin-top: 10px;
          margin-bottom: 6px;
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.28);
          padding: 6px 16px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
        }

        .gift-modal-note {
          margin: 6px 0 0;
          font-size: 0.8rem;
          color: #9b182e;
          font-style: italic;
        }

        .gift-modal-panel.dark-stage .gift-modal-note {
          color: #b8b8c4;
        }

        .celebrate-drop {
          position: fixed;
          top: -16px;
          pointer-events: none;
          z-index: 75;
          animation: dropFall linear infinite;
        }

        .celebrate-drop.confetti {
          border-radius: 2px;
        }

        .celebrate-drop.snow {
          border-radius: 50%;
          background: radial-gradient(circle, #ffffff 35%, rgba(255, 255, 255, 0.15) 100%);
          box-shadow: 0 0 6px rgba(255, 255, 255, 0.9);
        }

        @keyframes dropFall {
          0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate3d(var(--dx), 106vh, 0) rotate(580deg); opacity: 0.85; }
        }
      `}</style>

      {particles.map((p) => (
        <span
          key={p.id}
          className={`celebrate-drop ${p.kind}`}
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: p.kind === "confetti" ? `${p.size * 0.62}px` : `${p.size}px`,
            backgroundColor: p.kind === "confetti" ? p.color : undefined,
            "--dx": `${p.drift}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      <div className="bg-balloons-top">
        <div className="bal-pair">
          <div className="bal-item" style={{ "--bc": "#ff8fab" }} />
          <div className="bal-item" style={{ "--bc": "#ffd166" }} />
        </div>
        <div className="bal-pair">
          <div className="bal-item" style={{ "--bc": "#c9184a" }} />
          <div className="bal-item" style={{ "--bc": "#f4acb7" }} />
        </div>
      </div>

      <div className="top-guide-box">
        {phase === "wish" && (
          <>
            <h2 className="guide-main-title">Make a Wish! ✨</h2>
            <p className="guide-sub-text">
              Tap the flame on each candle to blow it out (or swipe once to cut anytime).
            </p>
          </>
        )}

        {phase !== "wish" && (
          <>
            <h2 className="guide-main-title">
              {phase === "done" ? "Happy Birthday! 🎉❄️" : "Slice & Shape the Cake! 🔪"}
            </h2>
            <p className="guide-sub-text">{statusHint}</p>
          </>
        )}

        <div className="cake-tool-row">
          <button
            type="button"
            className={`cake-tool-btn ${interactionMode === "cut" ? "active" : ""}`}
            onClick={() => {
              setInteractionMode("cut");
              if (phase === "wish") setPhase("cut");
            }}
          >
            🔪 Cut / Loop
          </button>
          <button
            type="button"
            className={`cake-tool-btn ${interactionMode === "move" ? "active" : ""}`}
            onClick={() => setInteractionMode("move")}
          >
            ✋ Drag Slice
          </button>
          <button
            type="button"
            className="cake-tool-btn"
            onClick={handleResetCake}
          >
            ↻ Reset Cake
          </button>
        </div>
      </div>

      <div className="center-table-area">
        <div className="side-gifts-col">
          {leftGifts.map((gift) => {
            const opened = openedIds.includes(gift.id);
            return (
              <button
                key={gift.id}
                type="button"
                className="gift-trigger-btn"
                onClick={() => handleGiftClick(gift)}
              >
                <div
                  className="gift-3d-box"
                  style={{ "--gbg": gift.color, "--grb": gift.ribbon }}
                >
                  <span className="gift-bow-top">🎀</span>
                  <div className="gift-3d-lid" />
                  <div className="gift-rib-v" />
                  <div className="gift-rib-h" />
                </div>
                <span className="gift-caption-tag">
                  {opened ? "Opened ✓" : gift.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="cake-canvas-holder">
          <canvas
            ref={canvasRef}
            className="cake-canvas-el"
            onClick={handleCanvasClick}
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
          />
        </div>

        <div className="side-gifts-col">
          {rightGifts.map((gift) => {
            const opened = openedIds.includes(gift.id);
            return (
              <button
                key={gift.id}
                type="button"
                className="gift-trigger-btn"
                onClick={() => handleGiftClick(gift)}
              >
                <div
                  className="gift-3d-box"
                  style={{ "--gbg": gift.color, "--grb": gift.ribbon }}
                >
                  <span className="gift-bow-top">🎀</span>
                  <div className="gift-3d-lid" />
                  <div className="gift-rib-v" />
                  <div className="gift-rib-h" />
                </div>
                <span className="gift-caption-tag">
                  {opened ? "Opened ✓" : gift.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {hasCutAnySlice && (
        <div ref={eaterZoneRef} className="cake-eater-stage">
          <img
            src={hasEverEaten ? "/images/cake2 (1).webp" : "/images/cake (1).webp"}
            alt="Cake eating character"
            className={`cake-eater-img ${hasEverEaten ? "eating" : ""}`}
          />
          <div className="cake-eater-caption">
            {hasEverEaten
              ? `${eatToast} • Slices eaten: ${eatenCount} 🎉`
              : "Slide the cut cake slice down here to feed!"}
          </div>
        </div>
      )}

      <div className="bottom-bar">
        <p className="bottom-status-txt">
          {phase === "wish"
            ? `Candles lit: ${candles.filter((c) => c.lit).length} / ${candles.length} • Gifts opened: ${openedIds.length}/4`
            : `Slices active: ${activeDetachedCount} • Eaten: ${eatenCount} • Gifts opened: ${openedIds.length}/4`}
        </p>

        {phase === "done" && (onComplete || onNext) && (
          <button
            type="button"
            className="next-step-btn"
            onClick={() => (onComplete ? onComplete() : onNext())}
          >
            Continue Surprise 💖
          </button>
        )}
      </div>

      {selectedGift && selectedGift.droneShowModal && (
        <DroneShowFullscreen
          initialSrc={selectedGift.imageSrc}
          initialName={selectedGift.defaultName}
          onClose={() => setSelectedGift(null)}
        />
      )}

      {selectedGift && !selectedGift.droneShowModal && (
        <div className="gift-modal-bg" onClick={() => setSelectedGift(null)}>
          <div
            className={`gift-modal-panel ${
              selectedGift.livingPortraitReveal || selectedGift.lilyBouquetModal
                ? "dark-stage"
                : ""
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="gift-close-btn"
              onClick={() => setSelectedGift(null)}
              aria-label="Close"
            >
              ✕
            </button>
            <span className="gift-modal-badge">{selectedGift.badge}</span>
            <h3 className="gift-modal-h3">{selectedGift.title}</h3>

            {selectedGift.lilyBouquetModal ? (
              <>
                <LilyBouquetCanvas replayKey={replayKey} />
                <button
                  type="button"
                  className="replay-reveal-btn"
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  ↻ Replay Lily Bloom
                </button>
              </>
            ) : selectedGift.livingPortraitReveal && selectedGift.imageSrc ? (
              <>
                <LivingPortraitReveal
                  src={selectedGift.imageSrc}
                  replayKey={replayKey}
                />
                <button
                  type="button"
                  className="replay-reveal-btn"
                  onClick={() => setReplayKey((k) => k + 1)}
                >
                  ↻ Replay Reveal
                </button>
              </>
            ) : selectedGift.imageSrc ? (
              <img
                src={selectedGift.imageSrc}
                alt={selectedGift.title}
                className="full-note-photo"
              />
            ) : null}

            <p className="gift-modal-note">{selectedGift.note}</p>
          </div>
        </div>
      )}
    </div>
  );
}
