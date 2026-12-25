export function NorthPoleScene() {
  return (
    <div className="northpole-backdrop" aria-hidden="true">
      {/* Luminous glacial sky & aurora ribbons */}
      <div className="aurora-band aurora-1" />
      <div className="aurora-band aurora-2" />
      <div className="north-star-glow" />

      {/* Layered jagged snow-capped alpine mountains (matching Break The Ice palette) */}
      <svg
        className="mountains-svg"
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMax slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#1d4ed8" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#0f2d7a" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="mtnMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.85" />
            <stop offset="32%" stopColor="#2563eb" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#102d7c" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="mtnSnowCap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="iceFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="28%" stopColor="#1d4ed8" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#091d59" stopOpacity="1" />
          </linearGradient>
          <radialGradient id="valleyGlow" cx="50%" cy="62%" r="46%">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.52" />
            <stop offset="50%" stopColor="#2563eb" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0c2461" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Central glacial horizon glow */}
        <rect x="0" y="0" width="1440" height="620" fill="url(#valleyGlow)" />

        {/* Far alpine mountain range */}
        <path
          d="M0 430 L145 210 L265 325 L415 165 L560 315 L715 225 L860 320 L1035 155 L1190 295 L1335 190 L1440 285 L1440 620 L0 620 Z"
          fill="url(#mtnFar)"
        />

        {/* Mid jagged peaks with icy highlight ridges */}
        <path
          d="M-20 470 L110 250 L215 380 L355 245 L490 390 L640 315 L795 385 L945 260 L1085 375 L1255 220 L1460 400 L1460 620 L-20 620 Z"
          fill="url(#mtnMid)"
        />
        {/* Crisp sunlit snow ridges on left/right peaks */}
        <path d="M110 250 L158 320 L124 312 L100 335 L68 318 Z" fill="url(#mtnSnowCap)" />
        <path d="M355 245 L408 320 L372 308 L345 335 L312 314 Z" fill="url(#mtnSnowCap)" />
        <path d="M945 260 L995 330 L962 320 L934 342 L904 318 Z" fill="url(#mtnSnowCap)" />
        <path d="M1255 220 L1315 305 L1275 294 L1242 322 L1206 298 Z" fill="url(#mtnSnowCap)" />

        {/* Subtle distant North Pole evergreen treeline + warm village lights */}
        <g opacity="0.55" fill="#0b2669">
          <path d="M180 435 L196 392 L212 435 Z M210 438 L224 402 L238 438 Z M240 440 L258 386 L276 440 Z" />
          <path d="M1155 438 L1173 386 L1191 438 Z M1190 436 L1206 396 L1222 436 Z M1224 440 L1242 390 L1260 440 Z" />
        </g>
        <g fill="#fef08a" opacity="0.82">
          <circle cx="222" cy="432" r="2.2" />
          <circle cx="234" cy="434" r="1.8" />
          <circle cx="252" cy="433" r="2.3" />
          <circle cx="1176" cy="433" r="2.2" />
          <circle cx="1198" cy="434" r="1.9" />
          <circle cx="1215" cy="431" r="2.4" />
        </g>

        {/* Sweeping snowy glacier valley floor */}
        <path
          d="M0 442 Q260 412 520 442 T1060 434 T1440 445 L1440 620 L0 620 Z"
          fill="url(#iceFloor)"
        />
        <path
          d="M0 452 Q310 426 620 454 T1240 446 T1440 456"
          fill="none"
          stroke="rgba(224, 242, 254, 0.55)"
          strokeWidth="3"
        />
      </svg>

      {/* Soft swirling frost mist along the lower edge */}
      <div className="frost-mist-bottom" />
    </div>
  );
}
