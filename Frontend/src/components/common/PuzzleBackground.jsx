
import React, { useEffect, useRef } from "react";
import "../../Background.css"

const COLORS = [
  "#6D8517",
  "#A8E980",
  "#F8DA45",
  "#3F5B0B",
];

const PIECES = [
  { top: "9%", left: "8%", size: 76, color: 0, delay: "0s", duration: "22s" },
  { top: "19%", left: "82%", size: 92, color: 1, delay: "-5s", duration: "25s" },
  { top: "65%", left: "12%", size: 105, color: 2, delay: "-9s", duration: "24s" },
  { top: "78%", left: "76%", size: 70, color: 3, delay: "-3s", duration: "21s" },
  { top: "43%", left: "48%", size: 54, color: 0, delay: "-12s", duration: "26s" },
  { top: "7%", left: "62%", size: 48, color: 2, delay: "-7s", duration: "23s" },
  { top: "51%", left: "91%", size: 82, color: 1, delay: "-11s", duration: "25s" },
  { top: "88%", left: "39%", size: 85, color: 3, delay: "-4s", duration: "24s" },
  { top: "33%", left: "25%", size: 60, color: 2, delay: "-14s", duration: "27s" },
  { top: "72%", left: "58%", size: 65, color: 0, delay: "-8s", duration: "22s" },
  { top: "28%", left: "96%", size: 45, color: 3, delay: "-6s", duration: "25s" },
  { top: "93%", left: "9%", size: 50, color: 1, delay: "-10s", duration: "23s" },
];

function PuzzlePiece({ piece }) {
  return (
    <div
      className="puzzle-piece-wrapper"
      data-depth="1"
      style={{
        top: piece.top,
        left: piece.left,
        width: piece.size,
        height: piece.size,
      }}
    >
      <svg
        className="puzzle-piece"
        viewBox="0 0 100 100"
        style={{
            color: COLORS[piece.color],
            animationDelay: piece.delay,
            animationDuration: piece.duration,
        }}
        aria-hidden="true"
        >
        <path
          d="
            M10 10
            H40
            C40 -2 60 -2 60 10
            H90
            V40
            C102 40 102 60 90 60
            V90
            H60
            C60 78 40 78 40 90
            H10
            V60
            C22 60 22 40 10 40
            Z
          "
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

function PuzzleBackground() {
  const backgroundRef = useRef(null);

  useEffect(() => {
    const background = backgroundRef.current;

    if (!background) return;

    const wrappers = background.querySelectorAll(
      ".puzzle-piece-wrapper"
    );

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const finePointer = window.matchMedia(
      "(pointer: fine)"
    );

    let animationFrame = null;

    const resetPieces = () => {
      wrappers.forEach((piece) => {
        piece.style.transform = "translate3d(0, 0, 0)";
      });
    };

    const handlePointerMove = (event) => {
      if (reducedMotion.matches || !finePointer.matches) return;

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = requestAnimationFrame(() => {
        const pointerX = event.clientX;
        const pointerY = event.clientY;

        wrappers.forEach((piece) => {
          const rect = piece.getBoundingClientRect();

          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;

          const diffX = centerX - pointerX;
          const diffY = centerY - pointerY;

          const distance = Math.sqrt(
            diffX * diffX + diffY * diffY
          );

          const maxDistance = 260;
          const maxMovement = 9;

          if (distance < maxDistance && distance > 0) {
            const strength =
              (1 - distance / maxDistance) * maxMovement;

            const moveX = (diffX / distance) * strength;
            const moveY = (diffY / distance) * strength;

            piece.style.transform = `
              translate3d(${moveX}px, ${moveY}px, 0)
            `;
          } else {
            piece.style.transform =
              "translate3d(0, 0, 0)";
          }
        });
      });
    };

    const handlePointerLeave = () => {
      resetPieces();
    };

    if (!reducedMotion.matches && finePointer.matches) {
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("blur", handlePointerLeave);
      document.addEventListener("mouseleave", handlePointerLeave);
    }

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeave);
      document.removeEventListener("mouseleave", handlePointerLeave);

      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      resetPieces();
    };
  }, []);

  return (
    <div
      ref={backgroundRef}
      className="puzzle-background"
      aria-hidden="true"
    >
      {PIECES.map((piece, index) => (
        <PuzzlePiece key={index} piece={piece} />
      ))}
    </div>
  );
}

export default PuzzleBackground;
