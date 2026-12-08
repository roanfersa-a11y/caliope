/** Shared glossy copper action used for primary creation actions. */
import type { ButtonHTMLAttributes } from "react";

const bubblePattern = [
  { x: 4, y: 16, size: 5 },
  { x: 9, y: 63, size: 3 },
  { x: 18, y: 39, size: 6 },
  { x: 27, y: 8, size: 3 },
  { x: 31, y: 72, size: 5 },
  { x: 42, y: 29, size: 4 },
  { x: 49, y: 57, size: 6 },
  { x: 59, y: 13, size: 4 },
  { x: 65, y: 75, size: 3 },
  { x: 72, y: 42, size: 5 },
  { x: 81, y: 18, size: 3 },
  { x: 87, y: 66, size: 4 },
  { x: 94, y: 34, size: 3 }
] as const;

function PixelPattern(props: { copy: "first" | "second" }) {
  return (
    <span
      className={`new-project-pixel-pattern new-project-pixel-pattern-${props.copy} absolute inset-y-0 w-1/2`}
    >
      {bubblePattern.map((bubble, index) => (
        <i
          className="new-project-bubble"
          key={index}
          style={{
            left: `${bubble.x}%`,
            top: `${bubble.y}%`,
            width: bubble.size,
            height: bubble.size
          }}
        />
      ))}
    </span>
  );
}

export function BubbleActionButton({
  children,
  className = "",
  type = "button",
  ...buttonProps
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...buttonProps}
      className={`group relative inline-flex items-center justify-center overflow-hidden border border-[#f6d7b0]/30 bg-[#c47a30] text-[#1a1614] shadow-[0_0_18px_rgb(227_154_74_/_0.22),0_8px_22px_rgb(0_0_0_/_0.28)] outline-none transition duration-200 hover:scale-[1.01] hover:brightness-110 hover:shadow-[0_0_24px_rgb(227_154_74_/_0.34),0_10px_26px_rgb(0_0_0_/_0.32)] focus-visible:ring-2 focus-visible:ring-[#f0c089] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0b0d] active:scale-[0.99] disabled:pointer-events-none disabled:opacity-45 ${className}`}
      data-bubble-action-button
      type={type}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0.02)_38%,rgba(90,48,16,0.18)_100%),radial-gradient(ellipse_at_center,rgba(246,215,176,0.96)_0%,rgba(227,154,74,0.98)_60%,rgba(176,106,36,1)_100%)]"
      />
      <span aria-hidden="true" className="new-project-pixel-viewport absolute inset-0 overflow-hidden">
        <span className="new-project-pixel-belt absolute inset-y-0 left-0 w-[200%]">
          <PixelPattern copy="first" />
          <PixelPattern copy="second" />
        </span>
      </span>
      <span className="relative z-10 inline-flex items-center justify-center gap-2 drop-shadow-[0_1px_2px_rgba(58,36,18,0.28)]">
        {children}
      </span>
    </button>
  );
}
