interface IceCubePresentProps {
  theme: 'crimson' | 'emerald';
  cracks?: number; // 0..5
  size?: 'sm' | 'md' | 'lg';
  tagName?: string;
  frozen?: boolean;
}

export function IceCubePresent({
  theme,
  cracks = 0,
  size = 'lg',
  tagName,
  frozen = true,
}: IceCubePresentProps) {
  return (
    <div className={`ice-cube-unit size-${size} theme-${theme} ${frozen ? 'is-frozen' : 'is-freed'}`}>
      {/* Soft cyan/gold ambient aura behind cube */}
      <div className="ice-cube-aura" aria-hidden="true" />

      {/* Outer translucent crystal ice block */}
      {frozen && (
        <div className="ice-shell" aria-hidden="true">
          {/* Fluffy white snowdrift cap resting on top of ice block */}
          <svg className="ice-snowcap-svg" viewBox="0 0 260 66" preserveAspectRatio="none">
            <defs>
              <linearGradient id={`snowCap-${theme}-${size}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="72%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#93c5fd" />
              </linearGradient>
            </defs>
            <path
              d="M8 46 C10 18, 42 8, 76 16 C104 2, 152 2, 182 15 C216 4, 248 16, 252 44 C254 58, 240 62, 228 54 C214 45, 200 62, 180 54 C162 46, 146 64, 124 52 C102 42, 86 60, 64 52 C44 44, 28 60, 16 54 C8 50, 7 50, 8 46 Z"
              fill={`url(#snowCap-${theme}-${size})`}
            />
          </svg>

          {/* Glossy translucent cube glass highlights & bubbles */}
          <div className="ice-glass-facet facet-left" />
          <div className="ice-glass-facet facet-right" />
          <div className="ice-glass-sheen" />
          <span className="ice-bubble b1" />
          <span className="ice-bubble b2" />
          <span className="ice-bubble b3" />
          <span className="ice-bubble b4" />

          {/* Progressive SVG spiderweb frost fracture cracks (stages 1..5) */}
          {cracks > 0 && (
            <svg className="ice-cracks-svg" viewBox="0 0 240 240" fill="none">
              {cracks >= 1 && (
                <path
                  d="M28 56 L78 96 L64 134 M78 96 L112 88"
                  stroke="#ffffff"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="crack-stroke"
                />
              )}
              {cracks >= 2 && (
                <path
                  d="M214 68 L162 104 L182 146 M162 104 L132 94"
                  stroke="#e0f2fe"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="crack-stroke"
                />
              )}
              {cracks >= 3 && (
                <path
                  d="M118 28 L124 88 L88 122 L110 166 M124 88 L156 128"
                  stroke="#ffffff"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="crack-stroke"
                />
              )}
              {cracks >= 4 && (
                <path
                  d="M36 196 L92 154 L144 176 L206 198 M92 154 L126 124 L172 150"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="crack-stroke"
                />
              )}
            </svg>
          )}
        </div>
      )}

      {/* Lush Pixar-style 3D Present Box glowing inside the ice block */}
      <div className={`movie-present theme-${theme}`}>
        {/* Sculpted gleaming golden satin bow */}
        <div className="mp-bow" aria-hidden="true">
          <span className="mp-loop mp-loop-l" />
          <span className="mp-loop mp-loop-r" />
          <span className="mp-tail mp-tail-l" />
          <span className="mp-tail mp-tail-r" />
          <span className="mp-knot" />
        </div>

        {/* Glossy bevelled lid */}
        <div className="mp-lid">
          <span className="mp-ribbon-v" />
          <span className="mp-lid-highlight" />
        </div>

        {/* Glossy bevelled present body */}
        <div className="mp-body">
          <span className="mp-body-sheen" />
          <span className="mp-ribbon-v" />
          <span className="mp-ribbon-h" />
          <span className="mp-crest" aria-hidden="true">
            {theme === 'crimson' ? '❄️' : '🔔'}
          </span>
          {tagName && (
            <span className="mp-tag">
              To: {tagName}
            </span>
          )}
        </div>
      </div>

      {/* Sparkle stars around the crystal ice cube */}
      <span className="pfg-sp pfg-sp-1" aria-hidden="true" />
      <span className="pfg-sp pfg-sp-2" aria-hidden="true" />
    </div>
  );
}
