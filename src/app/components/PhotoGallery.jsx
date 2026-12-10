"use client";
import React, { useState, useRef, useCallback, useEffect } from "react";

const COVER_IMAGE = "/images/1796908063109.jpg";

const GALLERY_PHOTOS = [
  { src: "/images/pic1.jpg", caption: "Moment 01 • Where the story begins" },
  { src: "/images/pic2.jpg", caption: "Moment 02 • A little spark of joy" },
  { src: "/images/pic4.jpeg", caption: "Moment 03 • Caught in golden light" },
  { src: "/images/IMG-20240119-WA0003.jpg", caption: "Moment 04 • A memory worth keeping" },
  { src: "/images/pic3.jpg", caption: "Moment 05 • Pure warmth & smiles" },
  { src: "/images/IMG-20240119-WA0004.jpg", caption: "Moment 06 • Quietly unforgettable" },
  { src: "/images/IMG-20240119-WA0009.jpg", caption: "Moment 07 • A frame full of heart" },
  { src: "/images/pic5.jpg", caption: "Moment 08 • Soft & timeless" },
  { src: "/images/pic6 (1).jpg", caption: "Moment 09 • One of a kind" },
  { src: "/images/pic8.jpg", caption: "Moment 10 • Always a favorite" },
];

function SilkPageSheet({
  src,
  alt,
  progress = 0,
  isTop = false,
  scale = 1,
  brightness = 1,
  onClick,
}) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [imgReady, setImgReady] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      imgRef.current = img;
      setImgReady(true);
    };
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !imgReady) return;

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Draw image fitted cleanly into a square/portrait frame with cover crop
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) * 0.5;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) * 0.5;
    }

    if (!isTop) {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(scale, scale);
      ctx.filter = `brightness(${brightness})`;
      ctx.drawImage(img, sx, sy, sw, sh, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return;
    }

    // Silk / cloth-like horizontal & vertical wave deformation as page turns
    const slices = 44;
    const sliceW = w / slices;
    const p = Math.max(0, Math.min(1, progress));
    const waveAmp = Math.sin(p * Math.PI) * 14;
    const foldShiftX = -p * w * 0.92;
    const foldLiftY = Math.sin(p * Math.PI) * 18;

    ctx.save();
    for (let i = 0; i < slices; i++) {
      const u = i / slices; // 0 (spine/left) -> 1 (outer edge/right)
      const srcX = sx + u * sw;
      const srcSliceW = sw / slices;

      // Cloth wave & foreshortening toward left edge during turn
      const compressX = 1 - p * 0.72 * (1 - u * 0.35);
      const dstX = foldShiftX + u * w * compressX;
      const silkWaveY =
        Math.sin(u * Math.PI * 2.4 + p * Math.PI * 2.2) * waveAmp +
        Math.sin(u * Math.PI) * (-foldLiftY);
      const dstSliceW = Math.max(1.5, sliceW * compressX + 1.1);

      ctx.drawImage(
        img,
        srcX,
        sy,
        srcSliceW,
        sh,
        dstX,
        silkWaveY,
        dstSliceW,
        h
      );

      // Subtle silk highlight & crease shading along cloth ripples
      if (p > 0.01) {
        const rippleLight = Math.cos(u * Math.PI * 2.4 + p * Math.PI * 2.2);
        ctx.fillStyle =
          rippleLight > 0
            ? `rgba(255, 250, 245, ${rippleLight * 0.14 * Math.sin(p * Math.PI)})`
            : `rgba(18, 12, 16, ${Math.abs(rippleLight) * 0.22 * Math.sin(p * Math.PI)})`;
        ctx.fillRect(dstX, silkWaveY, dstSliceW, h);
      }
    }
    ctx.restore();
  }, [progress, isTop, scale, brightness, imgReady]);

  const topOpacity =
    isTop && progress > 0.84
      ? Math.max(0, 1 - (progress - 0.84) / 0.16)
      : 1;

  return (
    <div
      className={`pg-silk-layer ${isTop ? "pg-silk-top" : "pg-silk-under"}`}
      style={{ opacity: topOpacity }}
      onClick={onClick}
    >
      <canvas
        ref={canvasRef}
        width={420}
        height={480}
        className="pg-silk-canvas"
      />
    </div>
  );
}

export default function PhotoGallery({ onNext, onComplete, onContinue }) {
  // index -1 = cover (/images/1796908063109.jpg), index 0..9 = GALLERY_PHOTOS
  const [pageIndex, setPageIndex] = useState(-1);
  const [turnProgress, setTurnProgress] = useState(0);
  const [isTurning, setIsTurning] = useState(false);
  const [hasSeenLastPhoto, setHasSeenLastPhoto] = useState(false);

  const rafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const lastPhotoIdx = GALLERY_PHOTOS.length - 1;

  const startSilkTurn = useCallback(() => {
    if (isTurning || pageIndex >= lastPhotoIdx) return;

    setIsTurning(true);
    const startTime = performance.now();
    const duration = 820;

    const step = (now) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      // Silk-like smooth ease-in-out
      const eased =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      setTurnProgress(eased);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setPageIndex((prev) => {
          const next = Math.min(lastPhotoIdx, prev + 1);
          if (next >= lastPhotoIdx) {
            setHasSeenLastPhoto(true);
          }
          return next;
        });
        setTurnProgress(0);
        setIsTurning(false);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [isTurning, pageIndex, lastPhotoIdx]);

  const handleTouchPage = () => {
    if (isTurning) return;
    if (pageIndex < lastPhotoIdx) {
      startSilkTurn();
    } else {
      setHasSeenLastPhoto(true);
    }
  };

  const handleNextClick = () => {
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
    if (typeof onContinue === "function") return onContinue();
  };

  const currentItem =
    pageIndex === -1
      ? { src: COVER_IMAGE, caption: "Cover • Tap to turn the silk page inside" }
      : GALLERY_PHOTOS[pageIndex];

  const nextItem =
    pageIndex < lastPhotoIdx ? GALLERY_PHOTOS[pageIndex + 1] : null;

  const underScale = 0.965 + turnProgress * 0.035;
  const underBrightness = 0.88 + turnProgress * 0.12;

  return (
    <section className="pg-gallery-root">
      <style>{`
        .pg-gallery-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 26px 16px 44px;
          background:
            radial-gradient(circle at 50% 44%, rgba(255, 255, 255, 0.14) 0%, rgba(45, 42, 46, 0.55) 48%, rgba(10, 10, 12, 0.96) 100%),
            linear-gradient(180deg, #1b1a1e 0%, #100f12 100%);
          color: #f3efe9;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: "Georgia", "Times New Roman", serif;
          overflow-x: hidden;
          user-select: none;
          -webkit-user-select: none;
        }

        .pg-spotlight-vignette {
          position: fixed;
          inset: 0;
          pointer-events: none;
          background: radial-gradient(
            circle at 50% 48%,
            transparent 24%,
            rgba(0, 0, 0, 0.58) 62%,
            rgba(0, 0, 0, 0.92) 100%
          );
          z-index: 1;
        }

        .pg-header {
          position: relative;
          z-index: 3;
          text-align: center;
          margin-bottom: 16px;
          max-width: 520px;
        }

        .pg-kicker {
          margin: 0 0 6px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(240, 232, 224, 0.72);
        }

        .pg-title {
          margin: 0 0 6px;
          font-size: clamp(1.55rem, 4.4vw, 2.2rem);
          font-weight: 600;
          color: #f7f3ee;
          letter-spacing: 0.02em;
        }

        .pg-subtitle {
          margin: 0;
          font-size: clamp(0.86rem, 2.2vw, 0.96rem);
          color: rgba(235, 226, 218, 0.78);
          font-style: italic;
        }

        .pg-book-wrap {
          position: relative;
          z-index: 3;
          width: min(90vw, 390px);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pg-status-badge {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #ebe4dc;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.16);
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 12px;
        }

        .pg-silk-book-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.55;
          border-radius: 6px;
          background: #18171a;
          padding: 10px;
          box-sizing: border-box;
          box-shadow:
            0 28px 65px rgba(0, 0, 0, 0.85),
            0 0 42px rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.16);
          overflow: hidden;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .pg-silk-layer {
          position: absolute;
          inset: 10px;
          border-radius: 4px;
          overflow: hidden;
        }

        .pg-silk-under {
          z-index: 1;
        }

        .pg-silk-top {
          z-index: 10;
        }

        .pg-silk-canvas {
          width: 100%;
          height: 100%;
          display: block;
          pointer-events: none;
        }

        .pg-caption {
          margin-top: 12px;
          min-height: 24px;
          text-align: center;
          font-size: 0.9rem;
          color: rgba(244, 238, 232, 0.88);
          font-style: italic;
        }

        .pg-next-wrap {
          margin-top: 18px;
          z-index: 4;
          animation: pgAppear 0.4s ease-out forwards;
        }

        .pg-next-btn {
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 999px;
          padding: 12px 34px;
          background: linear-gradient(135deg, #d8d1c7, #a89f94);
          color: #141316;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.96rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          cursor: pointer;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .pg-next-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(255, 255, 255, 0.18);
        }

        @keyframes pgAppear {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="pg-spotlight-vignette" aria-hidden="true" />

      <div className="pg-header">
        <p className="pg-kicker">SILK MEMORY BOOK</p>
        <h2 className="pg-title">Sweet Moments Captured</h2>
        <p className="pg-subtitle">
          {pageIndex === -1
            ? "Tap the cover to peel back the silk page..."
            : pageIndex < lastPhotoIdx
            ? "Touch the page to turn with a smooth silk wave"
            : "All moments revealed ✨"}
        </p>
      </div>

      <div className="pg-book-wrap">
        <div className="pg-status-badge">
          {pageIndex === -1
            ? `Cover • ${GALLERY_PHOTOS.length} Moments Inside`
            : `Page ${pageIndex + 1} of ${GALLERY_PHOTOS.length}`}
        </div>

        <div
          className="pg-silk-book-frame"
          onClick={handleTouchPage}
          role="button"
          tabIndex={0}
          aria-label="Touch to turn silk page"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleTouchPage();
            }
          }}
        >
          {nextItem && (
            <SilkPageSheet
              key={`under-${pageIndex + 1}`}
              src={nextItem.src}
              alt={nextItem.caption}
              isTop={false}
              scale={underScale}
              brightness={underBrightness}
            />
          )}

          {currentItem && (
            <SilkPageSheet
              key={`top-${pageIndex}`}
              src={currentItem.src}
              alt={currentItem.caption}
              progress={turnProgress}
              isTop={true}
            />
          )}
        </div>

        <div className="pg-caption">
          {turnProgress > 0.52 && nextItem
            ? nextItem.caption
            : currentItem?.caption}
        </div>

        {hasSeenLastPhoto && (
          <div className="pg-next-wrap">
            <button
              type="button"
              className="pg-next-btn"
              onClick={handleNextClick}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
