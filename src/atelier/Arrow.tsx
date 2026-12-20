export function Arrow({ angle = -45 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="engravedArrow"
      style={{ transform: "rotate(" + angle + "deg)" }}
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}
