"use client";
import React, { useState, useRef, useCallback, useEffect } from "react";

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
  const [turnProgress, setTurnProgress] = useState(0); // 0 -> 1 smooth auto turn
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

  const triggerAutoPageTurn = useCallback(() => {
    if (isTurning || currentIndex >= GALLERY_PHOTOS.length - 1) return;

    setIsTurning(true);
    const startTime = performance.now();
    const duration = 760; // Smooth page-turn duration in ms

    const step = (now) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      // Smooth cubic ease-in-out for natural paper motion
      const eased =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      setTurnProgress(eased);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setCurrentIndex((prev) => {
          const nextIdx = Math.min(GALLERY_PHOTOS.length - 1, prev + 1);
          if (nextIdx >= GALLERY_PHOTOS.length - 1) {
            setHasSeenLastPhoto(true);
          }
          return nextIdx;
        });
        setTurnProgress(0);
        setIsTurning(false);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [currentIndex, isTurning]);

  const handleOpenBook = () => {
    setIsBookOpen(true);
    setCurrentIndex(0);
    setTurnProgress(0);
    setIsTurning(false);
    if (GALLERY_PHOTOS.length <= 1) {
      setHasSeenLastPhoto(true);
    }
  };

  const handlePageTouchOrClick = () => {
    if (!isBookOpen || isTurning) return;
    if (currentIndex < GALLERY_PHOTOS.length - 1) {
      triggerAutoPageTurn();
    } else {
      setHasSeenLastPhoto(true);
    }
  };

  const handleNextClick = () => {
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
    if (typeof onContinue === "function") return onContinue();
  };

  const activePhoto = GALLERY_PHOTOS[currentIndex];
  const nextPhoto =
    currentIndex < GALLERY_PHOTOS.length - 1
      ? GALLERY_PHOTOS[currentIndex + 1]
      : null;

  // Smooth paper flip angle, bend & next-page reveal
  const flipAngle = -turnProgress * 168;
  const pageCurveLift = Math.sin(turnProgress * Math.PI) * 24;
  const nextPageScale = 0.955 + turnProgress * 0.045;
  const nextPageBrightness = 0.88 + turnProgress * 0.12;
  const sheetOpacity = turnProgress > 0.82 ? Math.max(0, 1 - (turnProgress - 0.82) / 0.18) : 1;

  return (
    <section className="pg-gallery-root">
      <style>{`
        .pg-gallery-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 26px 16px 40px;
          background:
            radial-gradient(circle at 15% 15%, rgba(255, 212, 224, 0.55) 0%, transparent 45%),
            radial-gradient(circle at 86% 80%, rgba(248, 222, 192, 0.65) 0%, transparent 50%),
            linear-gradient(160deg, #fcf6f3 0%, #f5e8e1 55%, #ebd9ce 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: "Georgia", "Times New Roman", serif;
          overflow-x: hidden;
          user-select: none;
          -webkit-user-select: none;
        }

        .pg-bg-dots {
          position: fixed;
          inset: 0;
          pointer-events: none;
          background-image:
            radial-gradient(rgba(165, 92, 110, 0.12) 1px, transparent 1px),
            radial-gradient(rgba(180, 140, 95, 0.12) 1px, transparent 1px);
          background-size: 34px 34px;
          background-position: 0 0, 17px 17px;
          z-index: 0;
        }

        .pg-header {
          position: relative;
          z-index: 2;
          text-align: center;
          margin-bottom: 18px;
          max-width: 520px;
        }

        .pg-kicker {
          margin: 0 0 6px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #9e4356;
        }

        .pg-title {
          margin: 0 0 6px;
          font-size: clamp(1.6rem, 4.5vw, 2.25rem);
          font-weight: 600;
          color: #381922;
        }

        .pg-subtitle {
          margin: 0;
          font-size: clamp(0.86rem, 2.2vw, 0.98rem);
          color: #6c4a52;
          font-style: italic;
        }

        /* Cover Book */
        .pg-cover-btn {
          position: relative;
          z-index: 2;
          width: min(88vw, 365px);
          aspect-ratio: 3 / 3.9;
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
          border-radius: 6px 20px 20px 6px;
          background: linear-gradient(140deg, #6c2235 0%, #491422 58%, #2f0b14 100%);
          box-shadow:
            0 24px 48px rgba(48, 14, 23, 0.28),
            inset 10px 0 18px rgba(0, 0, 0, 0.35);
          display: flex;
          padding: 22px 18px 22px 26px;
          box-sizing: border-box;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .pg-cover-btn:hover .pg-cover-card {
          transform: translateY(-5px);
          box-shadow: 0 30px 56px rgba(48, 14, 23, 0.34);
        }

        .pg-cover-rings {
          position: absolute;
          left: 7px;
          top: 14px;
          bottom: 14px;
          width: 14px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }

        .pg-cover-ring {
          width: 14px;
          height: 7px;
          border-radius: 999px;
          background: linear-gradient(90deg, #d7b26e, #fff0c2, #b68c46);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
        }

        .pg-cover-inner {
          width: 100%;
          height: 100%;
          border: 1.5px solid rgba(246, 210, 140, 0.65);
          border-radius: 6px 14px 14px 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 22px 14px;
          box-sizing: border-box;
          background: radial-gradient(circle at 50% 35%, rgba(255, 224, 170, 0.08), transparent 70%);
        }

        .pg-cover-badge {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.68rem;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #f3ce86;
        }

        .pg-cover-center {
          text-align: center;
        }

        .pg-cover-icon {
          font-size: 2.1rem;
          display: block;
          margin-bottom: 10px;
        }

        .pg-cover-h3 {
          margin: 0 0 10px;
          font-size: clamp(1.48rem, 4.5vw, 1.95rem);
          line-height: 1.2;
          color: #fff6e5;
          font-weight: 600;
        }

        .pg-cover-p {
          margin: 0;
          font-size: 0.9rem;
          line-height: 1.5;
          color: rgba(255, 236, 204, 0.88);
          font-style: italic;
        }

        .pg-cover-pill {
          padding: 9px 18px;
          border-radius: 999px;
          background: rgba(246, 210, 140, 0.16);
          border: 1px solid rgba(246, 210, 140, 0.55);
          color: #ffebc2;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.04em;
        }

        /* Scrapbook Stage */
        .pg-book-container {
          position: relative;
          z-index: 2;
          width: min(92vw, 405px);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pg-counter-pill {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #793646;
          background: rgba(255, 255, 255, 0.82);
          border: 1px solid rgba(158, 67, 86, 0.22);
          padding: 4px 14px;
          border-radius: 999px;
          margin-bottom: 12px;
        }

        .pg-scrapbook-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 4.8;
          border-radius: 8px 18px 18px 8px;
          background: #fff9f4;
          padding: 12px 12px 12px 24px;
          box-sizing: border-box;
          box-shadow:
            0 24px 48px rgba(56, 21, 31, 0.22),
            0 4px 12px rgba(56, 21, 31, 0.12);
          border: 1px solid rgba(180, 134, 118, 0.35);
          perspective: 1700px;
          overflow: hidden;
          cursor: pointer;
          -webkit-tap-highlight-color: transparent;
        }

        .pg-spiral-spine {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 18px;
          background: linear-gradient(90deg, rgba(70, 22, 35, 0.24), rgba(255, 255, 255, 0.5), rgba(70, 22, 35, 0.12));
          display: flex;
          flex-direction: column;
          justify-content: space-evenly;
          align-items: center;
          padding: 10px 0;
          z-index: 30;
          pointer-events: none;
        }

        .pg-spiral-coil {
          width: 14px;
          height: 5px;
          border-radius: 999px;
          background: linear-gradient(90deg, #8e8682, #f7f4f2, #6e6662);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
        }

        .pg-sheet {
          position: absolute;
          inset: 12px 12px 12px 24px;
          border-radius: 4px 14px 14px 4px;
          overflow: hidden;
          background: #fdf8f4;
          box-shadow: 0 8px 20px rgba(32, 14, 19, 0.14);
        }

        .pg-sheet-under {
          z-index: 1;
          transform-origin: center center;
        }

        .pg-sheet-top {
          z-index: 10;
          transform-origin: left center;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .pg-sheet-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          pointer-events: none;
        }

        .pg-page-curl-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(22, 8, 12, 0.34) 0%,
            rgba(255, 255, 255, 0.16) 45%,
            rgba(22, 8, 12, 0.22) 100%
          );
          pointer-events: none;
        }

        .pg-caption-text {
          margin-top: 12px;
          min-height: 24px;
          text-align: center;
          font-size: 0.92rem;
          color: #4b252f;
          font-style: italic;
        }

        .pg-next-action {
          margin-top: 18px;
          z-index: 5;
          animation: pgRiseIn 0.4s ease-out forwards;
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

        @keyframes pgRiseIn {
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

      <div className="pg-bg-dots" aria-hidden="true" />

      <div className="pg-header">
        <p className="pg-kicker">MEMORY SCRAPBOOK</p>
        <h2 className="pg-title">Sweet Moments Captured</h2>
        <p className="pg-subtitle">
          {!isBookOpen
            ? "A little scrapbook holds sweet memories waiting just for you..."
            : currentIndex < GALLERY_PHOTOS.length - 1
            ? "Touch the page to turn smoothly to the next memory"
            : "Every sweet moment revealed ✨"}
        </p>
      </div>

      {!isBookOpen ? (
        <button
          type="button"
          className="pg-cover-btn"
          onClick={handleOpenBook}
          aria-label="Open Sweet Moments Captured scrapbook"
        >
          <div className="pg-cover-card">
            <div className="pg-cover-rings" aria-hidden="true">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="pg-cover-ring" />
              ))}
            </div>

            <div className="pg-cover-inner">
              <span className="pg-cover-badge">10 SWEET MEMORIES</span>

              <div className="pg-cover-center">
                <span className="pg-cover-icon">📖✨</span>
                <h3 className="pg-cover-h3">Sweet Moments Captured</h3>
                <p className="pg-cover-p">
                  Something special is tucked inside every page — tap once and watch each moment unfold...
                </p>
              </div>

              <span className="pg-cover-pill">Touch to Open →</span>
            </div>
          </div>
        </button>
      ) : (
        <div className="pg-book-container">
          <div className="pg-counter-pill">
            Page {currentIndex + 1} of {GALLERY_PHOTOS.length}
          </div>

          <div
            className="pg-scrapbook-stage"
            onClick={handlePageTouchOrClick}
            role="button"
            tabIndex={0}
            aria-label="Touch to turn page"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handlePageTouchOrClick();
              }
            }}
          >
            <div className="pg-spiral-spine" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="pg-spiral-coil" />
              ))}
            </div>

            {/* Next photo revealed smoothly underneath as top page turns */}
            {nextPhoto && (
              <div
                className="pg-sheet pg-sheet-under"
                style={{
                  transform: `scale(${nextPageScale})`,
                  filter: `brightness(${nextPageBrightness})`,
                }}
              >
                <img
                  src={nextPhoto.src}
                  alt={nextPhoto.caption}
                  className="pg-sheet-img"
                  draggable={false}
                />
              </div>
            )}

            {/* Current top page auto-turning smoothly on touch */}
            {activePhoto && (
              <div
                className="pg-sheet pg-sheet-top"
                style={{
                  opacity: sheetOpacity,
                  transform: `translateY(${-pageCurveLift}px) rotateY(${flipAngle}deg)`,
                }}
              >
                <img
                  src={activePhoto.src}
                  alt={activePhoto.caption}
                  className="pg-sheet-img"
                  draggable={false}
                />
                {turnProgress > 0 && (
                  <div
                    className="pg-page-curl-shade"
                    style={{ opacity: Math.min(1, Math.sin(turnProgress * Math.PI) * 1.15) }}
                  />
                )}
              </div>
            )}
          </div>

          <div className="pg-caption-text">
            {turnProgress > 0.55 && nextPhoto
              ? nextPhoto.caption
              : activePhoto?.caption}
          </div>

          {hasSeenLastPhoto && (
            <div className="pg-next-action">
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
