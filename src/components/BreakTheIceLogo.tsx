interface BreakTheIceLogoProps {
  compact?: boolean;
}

export function BreakTheIceLogo({ compact = false }: BreakTheIceLogoProps) {
  return (
    <div className={`bti-logo-wrap ${compact ? 'is-compact' : ''}`} aria-label="Break The Ice">
      <div className="bti-plaque">
        {/* Fluffy white snow caps perched across the top of the plaque */}
        <svg
          className="bti-snow-cap-svg"
          viewBox="0 0 420 46"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M14 34 C22 10, 62 6, 94 18 C118 4, 168 4, 198 19 C232 6, 286 4, 318 18 C348 8, 392 12, 408 34 C412 40, 402 44, 390 42 C368 38, 344 44, 318 40 C286 35, 256 44, 214 39 C174 34, 144 44, 108 39 C72 34, 42 44, 22 40 C12 38, 10 38, 14 34 Z"
            fill="#ffffff"
          />
          <path
            d="M22 36 C56 32, 92 38, 134 34 C178 30, 226 38, 276 33 C326 28, 366 36, 398 35"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>

        <span className="bti-wordmark">
          <span className="bti-word-white">BREAK THE </span>
          <span className="bti-word-ice">ICE</span>
        </span>

        {/* Hanging crystal icicles below the plaque */}
        <svg
          className="bti-icicles-svg"
          viewBox="0 0 420 26"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M24 0 L34 18 L44 0 M72 0 L80 24 L89 0 M142 0 L149 14 L156 0 M210 0 L218 22 L226 0 M284 0 L292 16 L300 0 M344 0 L354 25 L364 0 M384 0 L390 13 L396 0"
            fill="url(#icicleGrad)"
          />
          <defs>
            <linearGradient id="icicleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
