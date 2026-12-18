export function HelpIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 320"
      className="help-art col-start-2 row-start-1 w-full max-w-[25rem] justify-self-end sm:row-span-2"
      fill="none"
      stroke="black"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g stroke="currentColor" strokeWidth="1" opacity=".36">
        <ellipse cx="211" cy="168" rx="197" ry="104" transform="rotate(-24 211 168)" />
        <circle cx="207" cy="164" r="150" strokeDasharray="2 8" />
      </g>
      <g transform="rotate(-9 210 194)">
        <rect x="80" y="103" width="239" height="168" rx="24" className="fill-flux-orange" />
        <rect x="91" y="114" width="217" height="142" rx="14" fill="black" />
        <g transform="rotate(22 216 150)">
          <rect x="166" y="76" width="128" height="148" rx="12" className="fill-flux-pink" />
          <path d="M262 76v134" strokeWidth="18" />
        </g>
        <g className="help-receipt">
          <path
            d="M116 168V38l14 10 14-10 14 10 14-10 14 10 14-10 14 10 14-10 14 10 14-10v130Z"
            className="fill-flux-sand"
          />
          <path d="M137 74h46m-46 18h22m57-18h16m-23 18h23" />
          <path d="M137 111h98" strokeWidth="2" strokeDasharray="4 6" />
          <path d="M137 128h95" />
        </g>
        <path d="M80 126q0 20 24 20h201q24 0 24 24v89q0 24-24 24H104q-24 0-24-24Z" fill="black" />
        <path
          d="M80 126q0 16 24 16h196q24 0 24 24v87q0 24-24 24H104q-24 0-24-24Z"
          className="fill-flux-orange"
        />
        <path
          d="M96 157v93q0 12 12 12h190q12 0 12-12v-83q0-10-12-10Z"
          strokeWidth="2"
          strokeDasharray="4 6"
        />
        <path d="M339 190h-56a21 21 0 0 0 0 42h56Z" className="fill-flux-sand" />
        <circle cx="285" cy="211" r="6" fill="black" />
      </g>
      <g className="help-coin">
        <circle cx="95" cy="249" r="51" fill="black" />
        <circle cx="90" cy="244" r="51" className="fill-flux-lime" />
        <circle cx="90" cy="244" r="41" strokeWidth="2" />
        <path d="M74 222h32m-32 11h32m-25-11c24 0 24 23 0 23h-5l22 22" strokeWidth="5" />
      </g>
      <g transform="rotate(12 318 85)">
        <path d="M291 129l-2 25 29-19a54 54 0 1 0-27-6Z" className="fill-flux-violet" />
        <path d="M302 69c0-20 34-21 34-2 0 14-17 12-17 25m0 17v1" stroke="white" strokeWidth="9" />
      </g>
      <path
        d="M63 52Q65 81 92 82Q65 84 63 112Q61 84 34 82Q61 81 63 52Z"
        className="fill-flux-sand"
        strokeWidth="2"
      />
      <path
        d="M368 211Q369 232 389 233Q369 235 368 255Q366 235 346 233Q366 231 368 211Z"
        className="fill-flux-pink"
        strokeWidth="2"
      />
    </svg>
  );
}
