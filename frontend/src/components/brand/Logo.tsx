/**
 * The Mend-x mark, redrawn as flat shapes so it stays sharp at any size and
 * works in one colour. The M takes the text colour; the X arm takes `accent`.
 */
export function LogoMark({ accent = "var(--mx-brand)" }: { accent?: string }) {
  return (
    <svg viewBox="0 0 320 252" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M0 22 111 120 210 40V250L141 193A44 44 0 1 0 74 193L0 252Z" />
      <path fill="currentColor" d="M86 112H126V165L106 178 86 165Z" />
      <path fill={accent} d="M219 35 253 0H320L220 136 320 250H253L219 215Z" />
    </svg>
  );
}

export default function Logo({ accent }: { accent?: string }) {
  return (
    <>
      <LogoMark accent={accent} />
      <b>MEND-X</b>
    </>
  );
}
