function Svg({ children, size = 18, strokeWidth = 1.8, className, ...rest }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    >
      {children}
    </svg>
  );
}

export function RootMark({ size = 34, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="19" fill="currentColor" />
      <g
        fill="none"
        stroke="#0b1006"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.88"
      >
        <path d="M32 12.5 18.5 22 46 22.5 32 12.5M18.5 22 26.5 34 40 34 46 22.5M18.5 22 13 45.5M18.5 22 25 49.5M46 22.5 51 45.5M46 22.5 40 49.5M26.5 34 13 45.5 25 49.5 26.5 34M26.5 34 40 49.5 51 45.5 40 34M25 49.5 40 49.5 32 56.5 25 49.5" />
      </g>
      <g fill="#0b1006">
        <circle cx="32" cy="12.5" r="3.4" />
        <circle cx="18.5" cy="22" r="3.1" />
        <circle cx="46" cy="22.5" r="3.1" />
        <circle cx="26.5" cy="34" r="3" />
        <circle cx="40" cy="34" r="3" />
        <circle cx="13" cy="45.5" r="3" />
        <circle cx="51" cy="45.5" r="3" />
        <circle cx="25" cy="49.5" r="3" />
        <circle cx="40" cy="49.5" r="3" />
        <circle cx="32" cy="56.5" r="2.6" />
      </g>
    </svg>
  );
}

export function ArrowDown({ size = 18, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </Svg>
  );
}

export function ArrowUp({ size = 18, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Svg>
  );
}

export function ArrowUpRight({ size = 16, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ArrowRight({ size = 16, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function Download({ size = 17, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M5 20h14" />
    </Svg>
  );
}

export function Refresh({ size = 17, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M20 11a8 8 0 0 0-14.6-3.6L4 9M4 4v5h5M4 13a8 8 0 0 0 14.6 3.6L20 15M20 20v-5h-5" />
    </Svg>
  );
}

export function Close({ size = 18, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function Menu({ size = 20, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function Search({ size = 17, className }) {
  return (
    <Svg size={size} className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  );
}

export function Bell({ size = 18, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="M18 8.5a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 14.5 18 8.5Z" />
      <path d="M10 20a2.2 2.2 0 0 0 4 0" />
    </Svg>
  );
}

export function ChevronDown({ size = 16, className }) {
  return (
    <Svg size={size} className={className}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function Check({ size = 15, className }) {
  return (
    <Svg size={size} strokeWidth={2.2} className={className}>
      <path d="m5 12.5 4.2 4.2L19 6.8" />
    </Svg>
  );
}

export function Sparkle({ size = 14, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M12 1.8c.65 5.45 4.75 9.55 10.2 10.2-5.45.65-9.55 4.75-10.2 10.2C11.35 16.75 7.25 12.65 1.8 12 7.25 11.35 11.35 7.25 12 1.8Z" />
    </svg>
  );
}

export function Github({ size = 18, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}
