"use client";
import React, { useState } from "react";

export default function Letter({ onBack, onRestart }) {
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);

  return (
    <section className="ltr-root">
      <style>{`
        .ltr-root {
          min-height: 100dvh;
          width: 100%;
          box-sizing: border-box;
          padding: 36px 16px 56px;
          background:
            radial-gradient(circle at 20% 15%, rgba(255, 224, 235, 0.75) 0%, transparent 45%),
            radial-gradient(circle at 85% 85%, rgba(252, 224, 196, 0.75) 0%, transparent 50%),
            linear-gradient(155deg, #fff6f8 0%, #fce8ef 55%, #f6dce6 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: "Georgia", "Times New Roman", serif;
          color: #361923;
        }

        .ltr-envelope-btn {
          border: none;
          background: transparent;
          padding: 0;
          cursor: pointer;
          width: min(90vw, 360px);
          aspect-ratio: 4 / 2.7;
          border-radius: 16px;
          background: linear-gradient(145deg, #ff9ebb, #e45b88);
          box-shadow: 0 20px 42px rgba(145, 36, 74, 0.25);
          border: 2px solid rgba(255, 255, 255, 0.75);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .ltr-envelope-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 26px 48px rgba(145, 36, 74, 0.32);
        }

        .ltr-envelope-icon {
          font-size: 2.5rem;
          margin-bottom: 8px;
        }

        .ltr-envelope-label {
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.96rem;
          font-weight: 700;
          letter-spacing: 0.04em;
        }

        .ltr-paper-card {
          width: min(92vw, 560px);
          background: #fffdf9;
          border-radius: 18px;
          padding: 32px 26px;
          box-sizing: border-box;
          box-shadow: 0 22px 50px rgba(72, 22, 40, 0.14);
          border: 1px solid rgba(196, 122, 148, 0.28);
          animation: ltrFadeIn 0.45s ease-out;
        }

        .ltr-kicker {
          margin: 0 0 8px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #b5436b;
        }

        .ltr-heading {
          margin: 0 0 18px;
          font-size: clamp(1.5rem, 4vw, 2rem);
          color: #361923;
        }

        .ltr-body {
          margin: 0 0 14px;
          font-size: clamp(0.95rem, 2.4vw, 1.05rem);
          line-height: 1.75;
          color: #4a2834;
        }

        .ltr-sign {
          margin-top: 22px;
          font-style: italic;
          font-weight: 600;
          color: #8f2d50;
        }

        .ltr-actions {
          margin-top: 24px;
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          justify-content: center;
        }

        .ltr-btn {
          border: none;
          border-radius: 999px;
          padding: 10px 24px;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          background: #fbe3ec;
          color: #7c2444;
          border: 1px solid rgba(176, 66, 106, 0.3);
        }

        @keyframes ltrFadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      {!isEnvelopeOpen ? (
        <button
          type="button"
          className="ltr-envelope-btn"
          onClick={() => setIsEnvelopeOpen(true)}
        >
          <span className="ltr-envelope-icon" aria-hidden="true">💌</span>
          <span className="ltr-envelope-label">Tap to Open Your Letter</span>
        </button>
      ) : (
        <article className="ltr-paper-card">
          <p className="ltr-kicker">A LITTLE NOTE FOR YOU</p>
          <h2 className="ltr-heading">From My Heart ♡</h2>
          <p className="ltr-body">
            Every moment, every photo, and every little memory here exists because
            you make ordinary days feel truly special.
          </p>
          <p className="ltr-body">
            Thank you for being my favorite person, my sweetest smile, and my
            constant happiness.
          </p>
          <p className="ltr-sign">Always yours ♡</p>

          <div className="ltr-actions">
            {typeof onBack === "function" && (
              <button type="button" className="ltr-btn" onClick={onBack}>
                Back
              </button>
            )}
            {typeof onRestart === "function" && (
              <button type="button" className="ltr-btn" onClick={onRestart}>
                Start Over
              </button>
            )}
          </div>
        </article>
      )}
    </section>
  );
}
