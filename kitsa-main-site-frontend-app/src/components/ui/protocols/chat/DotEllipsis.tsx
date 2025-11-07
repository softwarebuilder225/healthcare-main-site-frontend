import React from "react";

export function DotEllipsis({
  size = 6,
  color = "currentColor",
  className = "",
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  const dotStyle: React.CSSProperties = {
    width: size,
    height: size,
    backgroundColor: color,
  };

  return (
    <span
      className={`inline-flex items-center gap-1 align-middle leading-none ${className}`}
      role="status"
      aria-label="loading"
      style={{ lineHeight: 1, verticalAlign: "middle" }}
    >
      <span className="sr-only">Loading</span>
      <span className="dot" style={dotStyle} />
      <span className="dot" style={{ ...dotStyle, animationDelay: "0.2s" }} />
      <span className="dot" style={{ ...dotStyle, animationDelay: "0.4s" }} />
      <style jsx>{`
        .dot {
          display: inline-block;
          border-radius: 9999px;
          opacity: 0.35;
          transform: translateY(0);
          vertical-align: middle;
          animation: dot-bounce 1.4s infinite ease-in-out both;
        }
        @keyframes dot-bounce {
          0%, 80%, 100% {
            transform: translateY(0);
            opacity: 0.35;
          }
          40% {
            transform: translateY(-3px);
            opacity: 1;
          }
        }
      `}</style>
    </span>
  );
}