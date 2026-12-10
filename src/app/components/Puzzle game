"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";

const PUZZLE_IMAGES = [
  { id: "p1", src: "/images/puzzle 1.jpg", label: "Memory 1" },
  { id: "p2", src: "/images/puzzle 2.jpg", label: "Memory 2" },
  { id: "p3", src: "/images/pazzle3.jpg", label: "Memory 3" },
  { id: "p4", src: "/images/puzzle4 .jpg", label: "Memory 4" },
];

const TEASER_LABELS = [
  "guess who?",
  "peek inside",
  "look closer",
  "flip me",
  "take a peek",
  "your turn",
  "one more",
  "found her?",
];

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDeck() {
  const pairs = [];
  PUZZLE_IMAGES.forEach((img, idx) => {
    pairs.push({
      uid: `${img.id}-a-${Math.random().toString(36).slice(2, 7)}`,
      pairId: img.id,
      src: img.src,
      label: img.label,
      teaser: TEASER_LABELS[idx * 2] || "flip me",
      tone: idx % 2 === 0 ? "cream" : "pink",
    });
    pairs.push({
      uid: `${img.id}-b-${Math.random().toString(36).slice(2, 7)}`,
      pairId: img.id,
      src: img.src,
      label: img.label,
      teaser: TEASER_LABELS[idx * 2 + 1] || "peek inside",
      tone: idx % 2 === 0 ? "pink" : "cream",
    });
  });

  // Ensure teasers match the screenshot feel cleanly after shuffle
  const shuffled = shuffleArray(pairs);
  return shuffled.map((card, i) => ({
    ...card,
    teaser: TEASER_LABELS[i % TEASER_LABELS.length],
  }));
}

export default function PuzzleGame({ onOpenLetter, onNext, onComplete }) {
  const [cards, setCards] = useState(() => buildDeck());
  const [flippedUids, setFlippedUids] = useState([]);
  const [matchedPairIds, setMatchedPairIds] = useState([]);
  const [statusNote, setStatusNote] = useState("Flip two cards to find a matching pair ♡");
  const [isChecking, setIsChecking] = useState(false);
  const [showVerifiedScreen, setShowVerifiedScreen] = useState(false);

  const totalPairs = PUZZLE_IMAGES.length;
  const allMatched = matchedPairIds.length === totalPairs;

  const resetGame = useCallback(() => {
    setCards(buildDeck());
    setFlippedUids([]);
    setMatchedPairIds([]);
    setIsChecking(false);
    setShowVerifiedScreen(false);
    setStatusNote("Flip two cards to find a matching pair ♡");
  }, []);

  const handleCardClick = (card) => {
    if (isChecking || showVerifiedScreen) return;
    if (flippedUids.includes(card.uid)) return;
    if (matchedPairIds.includes(card.pairId)) return;

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setIsChecking(true);
      const [firstUid, secondUid] = nextFlipped;
      const firstCard = cards.find((c) => c.uid === firstUid);
      const secondCard = cards.find((c) => c.uid === secondUid);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        setTimeout(() => {
          setMatchedPairIds((prev) => {
            const updated = prev.includes(firstCard.pairId)
              ? prev
              : [...prev, firstCard.pairId];
            if (updated.length === totalPairs) {
              setStatusNote("All pairs found! Tap Verify ♡");
            } else {
              setStatusNote("Sweet match! Keep going ♡");
            }
            return updated;
          });
          setFlippedUids([]);
          setIsChecking(false);
        }, 420);
      } else {
        setStatusNote("Not a match — try again ♡");
        setTimeout(() => {
          setFlippedUids([]);
          setIsChecking(false);
        }, 780);
      }
    }
  };

  const handleVerifyClick = () => {
    if (allMatched) {
      setShowVerifiedScreen(true);
    } else {
      setStatusNote(`Find all ${totalPairs} matching pairs first ♡`);
    }
  };

  const handleLetterClick = () => {
    if (typeof onOpenLetter === "function") return onOpenLetter();
    if (typeof onNext === "function") return onNext();
    if (typeof onComplete === "function") return onComplete();
  };

  // Arrange 8 cards into 9 grid cells with center cell [4] showing X/4 pairs found
  const gridSlots = useMemo(() => {
    const slots = [];
    let cardCursor = 0;
    for (let i = 0; i < 9; i++) {
      if (i === 4) {
        slots.push({ type: "center", key: "center-counter" });
      } else {
        const card = cards[cardCursor];
        cardCursor += 1;
        slots.push({ type: "card", card, key: card ? card.uid : `slot-${i}` });
      }
    }
    return slots;
  }, [cards]);

  useEffect(() => {
    if (allMatched) {
      setStatusNote("All pairs found! Tap Verify ♡");
    }
  }, [allMatched]);

  return (
    <section className="pgz-root">
      <style>{`
        .pgz-root {
          position: relative;
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 36px 14px 56px;
          background:
            radial-gradient(circle at 12% 14%, rgba(255, 255, 255, 0.55) 0%, transparent 32%),
            radial-gradient(circle at 88% 85%, rgba(255, 165, 202, 0.5) 0%, transparent 38%),
            linear-gradient(155deg, #ffd6e6 0%, #f7b7d0 52%, #eaa0be 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: "Trebuchet MS", "Comic Sans MS", system-ui, sans-serif;
          color: #24191e;
          overflow-x: hidden;
        }

        /* Decorative corner accents inspired by the reference */
        .pgz-deco-bow {
          position: fixed;
          top: 12px;
          right: 12px;
          font-size: clamp(2.1rem, 6vw, 3.2rem);
          transform: rotate(12deg);
          filter: drop-shadow(0 6px 12px rgba(155, 48, 92, 0.25));
          pointer-events: none;
          z-index: 1;
        }

        .pgz-deco-bouquet {
          position: fixed;
          bottom: 14px;
          left: 14px;
          font-size: clamp(2rem, 6vw, 3.1rem);
          filter: drop-shadow(0 6px 12px rgba(155, 48, 92, 0.22));
          pointer-events: none;
          z-index: 1;
        }

        .pgz-deco-heart {
          position: fixed;
          bottom: 18px;
          right: 18px;
          font-size: clamp(1.8rem, 5vw, 2.6rem);
          color: #ffffff;
          filter: drop-shadow(0 4px 10px rgba(165, 45, 95, 0.25));
          pointer-events: none;
          z-index: 1;
        }

        .pgz-window-shell {
          position: relative;
          z-index: 3;
          width: min(95vw, 680px);
          border-radius: 22px;
          background: #fff9f2;
          border: 3px solid #23181d;
          box-shadow:
            0 18px 0 rgba(35, 24, 29, 0.14),
            0 26px 52px rgba(92, 24, 52, 0.24);
          padding: 0 18px 18px;
          box-sizing: border-box;
        }

        /* Cute mascot badge on top-left */
        .pgz-mascot-badge {
          position: absolute;
          top: -28px;
          left: 24px;
          width: 64px;
          height: 54px;
          border-radius: 22px 22px 14px 14px;
          background: #ffffff;
          border: 2.5px solid #23181d;
          box-shadow: 0 5px 0 rgba(35, 24, 29, 0.14);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.8rem;
          z-index: 6;
          pointer-events: none;
        }

        /* Pink gingham tape on top-right */
        .pgz-washi-tape {
          position: absolute;
          top: -14px;
          right: 68px;
          width: 82px;
          height: 24px;
          transform: rotate(16deg);
          border-radius: 4px;
          background-color: #f8b4cf;
          background-image:
            linear-gradient(45deg, rgba(255, 255, 255, 0.55) 25%, transparent 25%),
            linear-gradient(-45deg, rgba(255, 255, 255, 0.55) 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.55) 75%),
            linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.55) 75%);
          background-size: 10px 10px;
          background-position: 0 0, 0 5px, 5px -5px, -5px 0;
          border: 1.5px solid rgba(35, 24, 29, 0.35);
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.12);
          z-index: 6;
          pointer-events: none;
        }

        /* Sage-green window title bar */
        .pgz-titlebar {
          margin: 0 -18px 16px;
          padding: 10px 16px 10px 98px;
          background: #d7e3b6;
          border-bottom: 2.5px solid #23181d;
          border-radius: 19px 19px 0 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .pgz-window-title {
          margin: 0;
          font-size: clamp(1.1rem, 3.2vw, 1.55rem);
          font-weight: 800;
          color: #1f161a;
          letter-spacing: -0.01em;
        }

        .pgz-win-controls {
          display: flex;
          gap: 6px;
        }

        .pgz-win-btn {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          border: 2px solid #23181d;
          background: #fff9f2;
          font-size: 0.78rem;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
        }

        .pgz-subhead-wrap {
          text-align: center;
          margin-bottom: 14px;
        }

        .pgz-find-line {
          margin: 0 0 2px;
          font-size: clamp(0.84rem, 2.2vw, 1rem);
          font-weight: 700;
          color: #23181d;
        }

        .pgz-script-title {
          margin: 2px 0 4px;
          font-family: "Brush Script MT", "Lucida Handwriting", "Segoe Script", cursive;
          font-size: clamp(1.35rem, 4vw, 1.95rem);
          font-weight: 600;
          color: #b83268;
          line-height: 1.15;
        }

        .pgz-hint-line {
          margin: 0;
          font-size: 0.76rem;
          color: #6b5860;
        }

        /* 3x3 Grid */
        .pgz-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 10px;
        }

        .pgz-cell-card {
          position: relative;
          aspect-ratio: 16 / 10.5;
          border-radius: 12px;
          border: 2px solid #23181d;
          padding: 0;
          cursor: pointer;
          overflow: hidden;
          box-shadow: 0 4px 0 rgba(35, 24, 29, 0.12);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .pgz-cell-card:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 0 rgba(35, 24, 29, 0.16);
        }

        .pgz-cell-card.tone-cream {
          background: #fff7eb;
        }

        .pgz-cell-card.tone-pink {
          background: #fbe1eb;
        }

        .pgz-cell-card.revealed {
          background: #ffffff;
        }

        .pgz-teaser-text {
          font-family: "Georgia", "Times New Roman", serif;
          font-style: italic;
          font-size: clamp(0.78rem, 2.2vw, 1.02rem);
          color: #261b20;
          padding: 6px;
          display: inline-block;
        }

        .pgz-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          animation: pgzPopIn 0.28s ease-out;
        }

        .pgz-match-tick {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 22px;
          height: 22px;
          border-radius: 999px;
          background: #f5b8d0;
          border: 1.5px solid #23181d;
          color: #ffffff;
          font-size: 0.72rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
        }

        .pgz-center-counter {
          aspect-ratio: 16 / 10.5;
          border-radius: 12px;
          border: 2px solid #23181d;
          background: #e5eec8;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.45);
        }

        .pgz-counter-num {
          font-size: clamp(1rem, 2.8vw, 1.35rem);
          font-weight: 900;
          color: #23181d;
          line-height: 1.1;
        }

        .pgz-counter-sub {
          font-size: 0.68rem;
          font-weight: 700;
          color: #4d5832;
          margin-top: 2px;
        }

        .pgz-status-note {
          text-align: center;
          font-size: 0.78rem;
          font-weight: 600;
          color: #5a4850;
          margin: 6px 0 10px;
          min-height: 20px;
        }

        .pgz-footer-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-top: 4px;
        }

        .pgz-restart-link {
          border: none;
          background: none;
          padding: 4px 6px;
          font-size: 0.82rem;
          font-weight: 700;
          color: #2c2025;
          text-decoration: underline;
          cursor: pointer;
        }

        .pgz-verify-btn {
          flex: 0 1 280px;
          padding: 9px 22px;
          border-radius: 999px;
          border: 2px solid #23181d;
          background: #d7e3b6;
          color: #1f161a;
          font-size: 0.9rem;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 3px 0 #23181d;
          transition: transform 0.15s ease, background 0.2s ease;
        }

        .pgz-verify-btn.ready {
          background: #c5e07d;
        }

        .pgz-verify-btn:hover {
          transform: translateY(-1px);
        }

        /* Love Verified Celebration Card */
        .pgz-verified-panel {
          border-radius: 14px;
          border: 2px solid #23181d;
          background: #fff8ee;
          padding: 28px 20px 24px;
          text-align: center;
          margin-bottom: 10px;
          animation: pgzPopIn 0.35s ease-out;
        }

        .pgz-verified-pill {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 999px;
          background: #fbd3e4;
          color: #a8285c;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .pgz-verified-heart {
          font-size: 1.6rem;
          color: #9e3b55;
          margin-bottom: 6px;
        }

        .pgz-verified-heading {
          margin: 0 0 12px;
          font-family: "Georgia", "Times New Roman", serif;
          font-size: clamp(1.5rem, 4.4vw, 2.2rem);
          font-weight: 600;
          color: #23181d;
        }

        .pgz-verified-msg {
          margin: 0 auto 20px;
          max-width: 520px;
          font-size: clamp(0.86rem, 2.2vw, 0.98rem);
          line-height: 1.6;
          color: #3c2d34;
        }

        .pgz-play-again-btn {
          padding: 8px 22px;
          border-radius: 999px;
          border: 2px solid #23181d;
          background: #d7e3b6;
          color: #1f161a;
          font-size: 0.85rem;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 3px 0 #23181d;
          transition: transform 0.15s ease;
        }

        .pgz-play-again-btn:hover {
          transform: translateY(-1px);
        }

        /* Bottom Letter Option */
        .pgz-letter-option-wrap {
          position: relative;
          z-index: 3;
          margin-top: 22px;
          display: flex;
          flex-direction: column;
          align-items: center;
          animation: pgzPopIn 0.45s ease-out;
        }

        .pgz-letter-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 13px 30px;
          border-radius: 999px;
          border: 2.5px solid #23181d;
          background: linear-gradient(135deg, #ff7aa8, #d93872);
          color: #ffffff;
          font-size: 0.98rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          cursor: pointer;
          box-shadow:
            0 5px 0 #23181d,
            0 12px 24px rgba(180, 35, 88, 0.35);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .pgz-letter-btn:hover {
          transform: translateY(-2px);
          box-shadow:
            0 7px 0 #23181d,
            0 16px 28px rgba(180, 35, 88, 0.42);
        }

        @keyframes pgzPopIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(6px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>

      <div className="pgz-deco-bow" aria-hidden="true">🎀</div>
      <div className="pgz-deco-bouquet" aria-hidden="true">💐</div>
      <div className="pgz-deco-heart" aria-hidden="true">♡</div>

      <div className="pgz-window-shell">
        <div className="pgz-mascot-badge" aria-hidden="true">🐱</div>
        <div className="pgz-washi-tape" aria-hidden="true" />

        <div className="pgz-titlebar">
          <h2 className="pgz-window-title">Perfect Match ♡</h2>
          <div className="pgz-win-controls" aria-hidden="true">
            <span className="pgz-win-btn">−</span>
            <span className="pgz-win-btn">□</span>
            <span className="pgz-win-btn">×</span>
          </div>
        </div>

        <div className="pgz-subhead-wrap">
          <p className="pgz-find-line">Find the matching pictures of</p>
          <p className="pgz-script-title">the prettiest girl alive ♡</p>
          <p className="pgz-hint-line">Flip two cards to find a matching pair ♡</p>
        </div>

        {!showVerifiedScreen ? (
          <>
            <div className="pgz-grid">
              {gridSlots.map((slot) => {
                if (slot.type === "center") {
                  return (
                    <div key={slot.key} className="pgz-center-counter">
                      <span className="pgz-counter-num">
                        {matchedPairIds.length}/{totalPairs}
                      </span>
                      <span className="pgz-counter-sub">pairs found</span>
                    </div>
                  );
                }

                const { card } = slot;
                const isMatched = matchedPairIds.includes(card.pairId);
                const isFlipped = flippedUids.includes(card.uid);
                const isOpen = isMatched || isFlipped;

                return (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => handleCardClick(card)}
                    disabled={isOpen || isChecking}
                    className={`pgz-cell-card ${
                      isOpen ? "revealed" : `tone-${card.tone}`
                    }`}
                    aria-label={isOpen ? card.label : card.teaser}
                  >
                    {isOpen ? (
                      <>
                        <img
                          src={card.src}
                          alt={card.label}
                          className="pgz-card-img"
                        />
                        {isMatched && (
                          <span className="pgz-match-tick" aria-hidden="true">
                            ✓
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="pgz-teaser-text">{card.teaser}</span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="pgz-status-note">{statusNote}</p>
          </>
        ) : (
          <div className="pgz-verified-panel">
            <span className="pgz-verified-pill">LOVE VERIFIED ♡</span>
            <div className="pgz-verified-heart" aria-hidden="true">♡</div>
            <h3 className="pgz-verified-heading">It&apos;s always been you ♡</h3>
            <p className="pgz-verified-msg">
              Every time I looked for the prettiest girl alive, every picture led
              me back to you. And even without this game, I&apos;d choose you
              again and again.
            </p>
            <button
              type="button"
              className="pgz-play-again-btn"
              onClick={resetGame}
            >
              Play again ↻
            </button>
          </div>
        )}

        <div className="pgz-footer-bar">
          <button
            type="button"
            className="pgz-restart-link"
            onClick={resetGame}
          >
            Restart ↻
          </button>

          <button
            type="button"
            onClick={handleVerifyClick}
            className={`pgz-verify-btn ${allMatched ? "ready" : ""}`}
          >
            Verify ♡
          </button>
        </div>
      </div>

      {/* Bottom Letter Option */}
      {allMatched && (
        <div className="pgz-letter-option-wrap">
          <button
            type="button"
            className="pgz-letter-btn"
            onClick={handleLetterClick}
          >
            <span>💌</span>
            <span>Read Letter</span>
          </button>
        </div>
      )}
    </section>
  );
}

