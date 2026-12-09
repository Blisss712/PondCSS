import { colorFor } from "../data/levels";

export default function Frog({ color, className = "" }) {
  const palette = colorFor(color);

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="50" cy="88" rx="28" ry="6" fill="#062a26" opacity="0.22" />

      <ellipse
        cx="22"
        cy="76"
        rx="13"
        ry="9"
        fill={palette.deep}
        transform="rotate(-24 22 76)"
      />
      <ellipse
        cx="78"
        cy="76"
        rx="13"
        ry="9"
        fill={palette.deep}
        transform="rotate(24 78 76)"
      />

      <circle cx="28" cy="37" r="16" fill={palette.deep} />
      <circle cx="72" cy="37" r="16" fill={palette.deep} />
      <circle cx="28" cy="36" r="14" fill={palette.base} />
      <circle cx="72" cy="36" r="14" fill={palette.base} />

      <ellipse cx="50" cy="59" rx="35" ry="27" fill={palette.deep} />
      <ellipse cx="50" cy="56" rx="34" ry="26" fill={palette.base} />

      <ellipse cx="50" cy="64" rx="20" ry="14" fill={palette.tint} opacity="0.58" />

      <circle cx="28" cy="36" r="9.5" fill="#fffdf5" />
      <circle cx="72" cy="36" r="9.5" fill="#fffdf5" />
      <circle cx="30" cy="37" r="4.6" fill="#12352c" />
      <circle cx="74" cy="37" r="4.6" fill="#12352c" />
      <circle cx="28.5" cy="34.6" r="1.5" fill="#ffffff" />
      <circle cx="72.5" cy="34.6" r="1.5" fill="#ffffff" />

      <circle cx="20" cy="57" r="4.5" fill={palette.glow} opacity="0.65" />
      <circle cx="80" cy="57" r="4.5" fill={palette.glow} opacity="0.65" />

      <circle cx="45" cy="50" r="1.3" fill={palette.deep} opacity="0.65" />
      <circle cx="55" cy="50" r="1.3" fill={palette.deep} opacity="0.65" />

      <path
        d="M36 59c4.5 6.5 11.5 9.5 14 9.5s9.5-3 14-9.5"
        fill="none"
        stroke="#12352c"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      <ellipse cx="24" cy="66" rx="5" ry="2.3" fill="#ff9d89" opacity="0.35" />
      <ellipse cx="76" cy="66" rx="5" ry="2.3" fill="#ff9d89" opacity="0.35" />
    </svg>
  );
}
