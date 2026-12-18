import React from "react";

// Fine lines follow the same curve family, like a banknote engraving.
export const Engraving = React.memo(function Engraving() {
  return (
    <svg
      className="at-engraving"
      viewBox="0 0 1600 430"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="thread">
          {[
            [0, 0.64],
            [0.17, 0.38],
            [0.34, 0.05],
            [0.5, 0],
            [0.66, 0.05],
            [0.83, 0.36],
            [1, 0.7],
          ].map(([offset, opacity]) => (
            <stop
              key={offset}
              offset={offset}
              stopColor="#88adff"
              stopOpacity={opacity}
            />
          ))}
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#thread)" strokeWidth=".72">
        {Array.from({ length: 45 }, (_, i) => {
          const a = i / 44;
          return (
            <path
              key={i}
              d={`M-20 ${90 + 313 * a} C220 ${65 + 535 * a}, 338 ${600 - 470 * a}, 750 420 S1200 ${80 + 520 * a}, 1340 ${224 + 126 * a} S1540 ${-26 + 365 * a}, 1620 ${58 + 247 * a}`}
            />
          );
        })}
      </g>
    </svg>
  );
});

export function TileIcon({ kind }) {
  const uid = React.useId();
  const color = (i) => "url(#" + uid + i + ")";
  return (
    <svg
      className="at-illustration"
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill="none"
      strokeWidth="1"
    >
      <defs>
        {[
          ["#ffdf91", "#ffa92e", "#ed7905"],
          ["#fff4ba", "#f99818", "#dc6700"],
          ["#d2ebff", "#99c3ff", "#6593ec"],
          ["#73c1ff", "#3f76ff", "#1b43d2"],
          ["#c3acff", "#9a69ff", "#5c33d2"],
          ["#ffebac", "#ffc657", "#eaa13e"],
        ].map((tones, i) => (
          <linearGradient key={i} id={uid + i} x2=".68" y2="1">
            {tones.map((c, j) => (
              <stop key={c} offset={j / 2} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {kind === "basics" ? (
        <g transform="rotate(-14 32 32)">
          <ellipse
            cx="34"
            cy="34"
            rx="23"
            ry="25"
            fill={color(1)}
            stroke="#e8870f"
          />
          <ellipse
            cx="30"
            cy="31"
            rx="23"
            ry="25"
            fill={color(0)}
            stroke="#ffce6d"
          />
          <ellipse
            cx="30"
            cy="31"
            rx="19.5"
            ry="21.5"
            stroke="#ffeaab"
            strokeWidth="2.5"
            strokeDasharray="1.25 1.4"
          />
          <ellipse
            cx="30"
            cy="31"
            rx="17"
            ry="19"
            fill={color(1)}
            stroke="#ffefb7"
          />
          <path d="M22 19H38V23H32V41H28V23H22Z" fill="#fff" />
          <ellipse
            cx="30"
            cy="29"
            rx="12"
            ry="2.4"
            stroke="#fff"
            strokeWidth="1.5"
          />
        </g>
      ) : kind === "address" ? (
        <g>
          <g transform="rotate(-11 27 33)">
            <path
              d="M11 16L23 11L36 17L49 12V49L36 54L23 48L11 53Z"
              stroke="#82adff"
              fill={color(2)}
            />
            <path d="M23 11L36 17V54L23 48Z" fill="#f4f9ff" opacity=".75" />
            <path
              d="M11 39L23 27L36 31L49 24M19 51L30 39L49 44"
              stroke="white"
              strokeWidth="2.5"
            />
          </g>
          <path
            d="M41 44Q25 30 25 21A16 16 0 0 1 57 21Q57 30 41 44Z"
            fill={color(3)}
            stroke="#508aff"
          />
          <circle cx="41" cy="21" r="6" fill="white" />
        </g>
      ) : (
        <g transform="rotate(12 32 32)">
          <rect
            x="10"
            y="14"
            width="36"
            height="46"
            rx="7"
            transform="rotate(-22 28 37)"
            fill="#d7c9fc"
            stroke="#b8a0fa"
          />
          <path
            d="M20 13Q20 6 27 6H43L56 19V47Q56 54 49 54H27Q20 54 20 47Z"
            fill={color(4)}
            stroke="#865ae8"
          />
          <path d="M43 6V15Q43 19 47 19H56" fill="#d4bdff" />
          <rect
            x="27"
            y="26"
            width="22"
            height="19"
            rx="4"
            fill={color(5)}
            stroke="#ffdd85"
          />
          <path
            d="M35 26V31H41V26M35 45V40H41V45M27 32H33V39H27M49 32H43V39H49"
            stroke="#b37427"
          />
        </g>
      )}
    </svg>
  );
}
