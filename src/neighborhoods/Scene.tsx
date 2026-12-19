export default function Scene() {
  return (
    <svg
      viewBox="0 0 800 560"
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#9acac9" />
          <stop offset=".72" stopColor="#ffe4bb" />
        </linearGradient>
        <g id="palm" fill="#174b46">
          <path d="M-7 0Q30 -170 0 -302Q40 -205 9 0Z" />
          {[-90, -62, -36, -12, 16, 39, 64, 88, 112, 140, 170, 210].map(
            (a, i) => (
              <path
                key={a}
                transform={
                  "translate(0 -292) rotate(" +
                  a +
                  ") scale(" +
                  (i % 2 ? 0.78 : 1) +
                  ")"
                }
                d="M0 0Q40 -95 133 -48Q102 -54 87 -47L90 -55L80 -45L74 -44L78 -53L65 -41L46 -33L54 -48Z"
              />
            ),
          )}
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0H800V560H0Z" />
      <circle fill="#ffefc1" cx="302" cy="212" r="105" />
      <path
        fill="#719d85"
        d="M0 400Q40 280 96 360Q130 300 200 370Q240 290 360 360H800V470H0Z"
      />
      <use href="#palm" transform="translate(175 427) scale(.58)" />
      <use href="#palm" transform="translate(108 435) scale(.86)" />
      <path fill="#fffae8" d="M242 430V285H414V189H800V430Z" />
      <path fill="#c39264" d="M374 431V307H800V431Z" />
      <path
        fill="#295453"
        d="M450 215H800V291H450ZM264 330H366V415H264ZM449 333H800V417H449Z"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          fill={i % 3 ? "#648783" : "#f6c489"}
          d={"M" + (456 + 41 * i) + " 219h36v68h-36z m0 119h36v74h-36z"}
        />
      ))}
      <path
        fill="#fff5db"
        d="M390 179H800V204H390ZM213 283H800V311H213ZM596 206H620V419H596Z"
      />
      <path fill="#213f3f" d="M390 199H800V210H390ZM213 305H800V319H213Z" />
      <use href="#palm" transform="translate(708 444) scale(1.17)" />
      <path
        fill="#417965"
        d="M0 470V389Q62 335 105 411Q207 375 250 428H636Q678 374 715 412Q742 344 800 371V470Z"
      />
      <path fill="#f6ddba" d="M0 448H800V560H0Z" />
      <path fill="#479492" d="M0 460H800V560H0Z" />
      {Array.from({ length: 38 }, (_, i) => (
        <path
          key={i}
          stroke={i % 2 ? "#96cfbd" : "#266e6b"}
          strokeWidth="3"
          d={
            "M" +
            ((i * 173) % 800) +
            " " +
            (466 + ((i * 13) % 93)) +
            "h" +
            (35 + ((i * 13) % 150))
          }
        />
      ))}
    </svg>
  );
}
