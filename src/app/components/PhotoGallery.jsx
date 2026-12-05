"use client";
import React, { useState, useRef, useCallback } from "react";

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

export default function PhotoGallery({ onNext, onComplete, onContinue }) {
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [turnProgress, setTurnProgress] = useState(0); // 0 to 1
  const [isDragging, setIsDragging] = useState(false);
  const [hasSeenLastPhoto, setHasSeenLastPhoto] = useState(false);

  const dragStartXRef = useRef(null);
  const movedDuringDragRef = useRef(false);
  const bookStageRef = useRef(null);

  const finishTurnToNext = useCallback(() => {
    setTurnProgress(0);
    setCurrentIndex((prev) => {
      const next = Math.min(GALLERY_PHOTOS.length - 1, prev + 1);
      if (next >= GALLERY_PHOTOS.length - 1) {
        setHasSeenLastPhoto(true);
      }
      return next;
    });
  }, []);

  const handleOpenBook = () => {
    setIsBookOpen(true);
    setCurrentIndex(0);
    setTurnProgress(0);
    if (GALLERY_PHOTOS.length <= 1) {
      setHasSeenLastPhoto(true);
    }
  };

  const animateTurnComplete = useCallback(() => {
    let start = null;
    const duration = 360;
    const initialP = turnProgress;

    const step = (ts) => {
      if (!start) start = ts;
      const elapsed = ts - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextP = initialP + (1 - initialP) * eased;
      setTurnProgress(nextP);

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        finishTurnToNext();
      }
    };

    requestAnimationFrame(step);
  }, [turnProgress, finishTurnToNext]);

  const animateTurnCancel = useCallback(() => {
    let start = null;
    const duration = 240;
    const initialP = turnProgress;

    const step = (ts) => {
      if (!start) start = ts;
      const elapsed = ts - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setTurnProgress(initialP * (1 - eased));

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setTurnProgress(0);
      }
    };

    requestAnimationFrame(step);
  }, [turnProgress]);

  const getClientX = (e) => {
    if (e.touches && e.touches.length > 0) return e.touches[0].clientX;
    if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0].clientX;
    return e.clientX;
  };

  const handlePointerDown = (e) => {
    if (!isBookOpen) return;
    if (currentIndex >= GALLERY_PHOTOS.length - 1) return;
    dragStartXRef.current = getClientX(e);
    movedDuringDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const x = getClientX(e);
    const deltaX = dragStartXRef.current - x;
    if (Math.abs(deltaX) > 6) {
      movedDuringDragRef.current = true;
    }
    const stageWidth = bookStageRef.current?.clientWidth || 320;
    const rawProgress = Math.max(0, Math.min(1, deltaX / (stageWidth * 0.65)));
    setTurnProgress(rawProgress);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (!movedDuringDragRef.current) {
      dragStartXRef.current = null;
      if (currentIndex < GALLERY_PHOTOS.length - 1) {
        animateTurnComplete();
      }
      return;
    }

    dragStartXRef.current = null;
    if (turnProgress > 0.28) {
      animateTurnComplete();
    } else {
      animateTurnCancel();
    }
  };

  const handleNextClick = () => {
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
    if (typeof onContinue === "function") return onContinue();
  };

  const activePhoto = GALLERY_PHOTOS[currentIndex];
  const underPhoto =
    currentIndex < GALLERY_PHOTOS.length - 1
      ? GALLERY_PHOTOS[currentIndex + 1]
      : null;

  const topPageAngle = -turnProgress * 155;
  const topPageShiftX = -turnProgress * 28;
  const topPageOpacity = Math.max(0.18, 1 - turnProgress * 0.72);
  const underRevealScale = 0.965 + turnProgress * 0.035;

  return (
    <section className="pg-gallery-root">
      <style>{`
        .pg-gallery-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 28px 16px 40px;
          background:
            radial-gradient(circle at 18% 12%, rgba(255, 214, 224, 0.55) 0%, transparent 45%),
            radial-gradient(circle at 85% 82%, rgba(250, 224, 195, 0.65) 0%, transparent 50%),
            linear-gradient(160deg, #fdf7f4 0%, #f7ece6 52%, #efe0d6 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: "Georgia", "Times New Roman", serif;
          overflow-x: hidden;
          user-select: none;
          -webkit-user-select: none;
        }

        .pg-ambient-glow {
          position: fixed;
          inset: 0;
          pointer-events: none;
          background-image:
            radial-gradient(rgba(180, 110, 125, 0.12) 1px, transparent 1px),
            radial-gradient(rgba(195, 155, 105, 0.12) 1px, transparent 1px);
          background-size: 36px 36px;
          background-position: 0 0, 18px 18px;
          z-index: 0;
        }

        .pg-header {
          position: relative;
          z-index: 2;
          text-align: center;
          margin-bottom: 20px;
          max-width: 520px;
        }

        .pg-kicker {
          margin: 0 0 6px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #a44a5c;
        }

        .pg-title {
          margin: 0 0 6px;
          font-size: clamp(1.65rem, 4.5vw, 2.3rem);
          font-weight: 600;
          color: #3b1c24;
        }

        .pg-subtitle {
          margin: 0;
          font-size: clamp(0.86rem, 2.2vw, 0.98rem);
          color: #6f4e56;
          font-style: italic;
        }

        /* Closed Album Cover */
        .pg-cover-btn {
          position: relative;
          z-index: 2;
          width: min(88vw, 370px);
          aspect-ratio: 3 / 3.85;
          border: none;
          padding: 0;
          background: transparent;
          cursor: pointer;
          perspective: 1400px;
          -webkit-tap-highlight-color: transparent;
        }

        .pg-cover-card {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 8px 22px 22px 8px;
          background:
            linear-gradient(135deg, #6e2336 0%, #4a1523 58%, #330c16 100%);
          box-shadow:
            0 24px 48px rgba(49, 15, 24, 0.28),
            inset 10px 0 18px rgba(0, 0, 0, 0.35),
            inset -2px 0 6px rgba(255, 223, 168, 0.22);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 28px 24px;
          box-sizing: border-box;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease;
        }

        .pg-cover-btn:hover .pg-cover-card {
          transform: translateY(-6px) rotateY(-4deg);
          box-shadow:
            0 30px 56px rgba(49, 15, 24, 0.34),
            inset 10px 0 18px rgba(0, 0, 0, 0.35);
        }

        .pg-cover-spine {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 22px;
          border-radius: 8px 0 0 8px;
          background: linear-gradient(90deg, rgba(255, 228, 178, 0.22), rgba(0, 0, 0, 0.45));
          border-right: 1px solid rgba(244, 206, 138, 0.25);
        }

        .pg-cover-frame {
          width: 100%;
          height: 100%;
          border: 1.5px solid rgba(247, 212, 145, 0.65);
          border-radius: 6px 16px 16px 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 24px 16px;
          box-sizing: border-box;
          background: radial-gradient(circle at 50% 35%, rgba(255, 226, 175, 0.08), transparent 70%);
        }

        .pg-cover-tag {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.68rem;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #f4cf87;
        }

        .pg-cover-main {
          text-align: center;
        }

        .pg-cover-emblem {
          font-size: 2.2rem;
          display: block;
          margin-bottom: 10px;
          filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.35));
        }

        .pg-cover-heading {
          margin: 0 0 10px;
          font-size: clamp(1.5rem, 4.6vw, 2rem);
          line-height: 1.2;
          color: #fff6e5;
          font-weight: 600;
        }

        .pg-cover-teaser {
          margin: 0;
          font-size: 0.9rem;
          line-height: 1.5;
          color: rgba(255, 236, 204, 0.88);
          font-style: italic;
        }

        .pg-cover-cta {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 18px;
          border-radius: 999px;
          background: rgba(247, 212, 145, 0.16);
          border: 1px solid rgba(247, 212, 145, 0.55);
          color: #ffebc2;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        /* Open Album Stage */
        .pg-book-shell {
          position: relative;
          z-index: 2;
          width: min(92vw, 410px);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pg-page-counter {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #7c3a49;
          background: rgba(255, 255, 255, 0.78);
          border: 1px solid rgba(164, 74, 92, 0.22);
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 12px;
        }

        .pg-book-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.75;
          border-radius: 10px 20px 20px 10px;
          background: #fffaf6;
          padding: 12px 12px 12px 18px;
          box-sizing: border-box;
          box-shadow:
            0 22px 46px rgba(58, 23, 33, 0.22),
            0 4px 12px rgba(58, 23, 33, 0.12),
            inset 12px 0 16px -10px rgba(72, 34, 44, 0.28);
          border: 1px solid rgba(185, 138, 122, 0.35);
          perspective: 1800px;
          overflow: hidden;
          touch-action: pan-y;
          cursor: pointer;
        }

        .pg-book-binding {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 14px;
          background: linear-gradient(
            90deg,
            rgba(74, 24, 37, 0.32) 0%,
            rgba(255, 255, 255, 0.45) 55%,
            rgba(74, 24, 37, 0.16) 100%
          );
          z-index: 30;
          pointer-events: none;
        }

        .pg-page-layer {
          position: absolute;
          inset: 12px 12px 12px 18px;
          border-radius: 6px 14px 14px 6px;
          overflow: hidden;
          background: #f9f2ec;
          box-shadow: 0 6px 18px rgba(35, 15, 20, 0.12);
        }

        .pg-under-page {
          z-index: 1;
          transform-origin: center center;
          transition: transform 0.05s linear;
        }

        .pg-top-page {
          z-index: 10;
          transform-origin: left center;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .pg-page-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          pointer-events: none;
        }

        .pg-crease-shadow {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 44px;
          background: linear-gradient(
            90deg,
            rgba(20, 8, 12, 0.36) 0%,
            rgba(20, 8, 12, 0.08) 55%,
            transparent 100%
          );
          pointer-events: none;
        }

        .pg-caption-bar {
          margin-top: 12px;
          min-height: 24px;
          text-align: center;
          font-size: 0.92rem;
          color: #4c2630;
          font-style: italic;
        }

        .pg-next-wrap {
          margin-top: 18px;
          z-index: 5;
          animation: pgFadeUp 0.4s ease-out forwards;
        }

        .pg-next-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 34px;
          background: linear-gradient(135deg, #c9184a, #800f2f);
          color: #ffffff;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.98rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(128, 15, 47, 0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .pg-next-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 28px rgba(128, 15, 47, 0.36);
        }

        @keyframes pgFadeUp {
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

      <div className="pg-ambient-glow" aria-hidden="true" />

      <div className="pg-header">
        <p className="pg-kicker">MEMORY KEEPSAKE</p>
        <h2 className="pg-title">Sweet Moments Captured</h2>
        <p className="pg-subtitle">
          {!isBookOpen
            ? "A little book holds the sweetest frames waiting just for you..."
            : currentIndex < GALLERY_PHOTOS.length - 1
            ? "Tap or swipe the page gently to turn to the next moment"
            : "Every captured moment revealed ✨"}
        </p>
      </div>

      {!isBookOpen ? (
        <button
          type="button"
          className="pg-cover-btn"
          onClick={handleOpenBook}
          aria-label="Open Sweet Moments Captured album"
        >
          <div className="pg-cover-card">
            <div className="pg-cover-spine" />
            <div className="pg-cover-frame">
              <span className="pg-cover-tag">PRIVATE ALBUM • 10 MOMENTS</span>

              <div className="pg-cover-main">
                <span className="pg-cover-emblem">📖✨</span>
                <h3 className="pg-cover-heading">Sweet Moments Captured</h3>
                <p className="pg-cover-teaser">
                  Something special is tucked inside every page — tap to open and see what unfolds...
                </p>
              </div>

              <span className="pg-cover-cta">Touch to Open Album →</span>
            </div>
          </div>
        </button>
      ) : (
        <div className="pg-book-shell">
          <div className="pg-page-counter">
            Page {currentIndex + 1} of {GALLERY_PHOTOS.length}
          </div>

          <div
            ref={bookStageRef}
            className="pg-book-stage"
            onMouseDown={handlePointerDown}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDown}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
          >
            <div className="pg-book-binding" />

            {/* Under page revealed smoothly as top page turns */}
            {underPhoto && (
              <div
                className="pg-page-layer pg-under-page"
                style={{
                  transform: `scale(${underRevealScale})`,
                }}
              >
                <img
                  src={underPhoto.src}
                  alt={underPhoto.caption}
                  className="pg-page-img"
                  draggable={false}
                />
              </div>
            )}

            {/* Top turning page */}
            {activePhoto && (
              <div
                className="pg-page-layer pg-top-page"
                style={{
                  transform: `translateX(${topPageShiftX}px) rotateY(${topPageAngle}deg)`,
                  opacity: topPageOpacity,
                }}
              >
                <img
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  className="pg-page-img"
                  draggable={false}
                />
                <div
                  className="pg-crease-shadow"
                  style={{ opacity: Math.min(1, turnProgress * 1.4) }}
                />
              </div>
            )}
          </div>

          <div className="pg-caption-bar">
            {turnProgress > 0.5 && underPhoto
              ? underPhoto.caption
              : activePhoto?.caption}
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
      )}
    </section>
  );
}
