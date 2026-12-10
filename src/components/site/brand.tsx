import Link from "next/link";

/** StackVeya logo: three stacked layers (frontend / backend / database) in brand colours. */
export function LogoGlyph({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#213147" />
      <path d="M20 9 31 14.5 20 20 9 14.5Z" fill="#E4B4A1" />
      <path d="M11.5 19.2 20 23.4l8.5-4.2L31 20.5 20 26 9 20.5Z" fill="#9DA79C" />
      <path d="M11.5 25.2 20 29.4l8.5-4.2L31 26.5 20 32 9 26.5Z" fill="#AE6F58" />
    </svg>
  );
}

export function BrandMark({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="StackVeya home">
      <LogoGlyph />
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>
        Stack<span className={light ? "text-peach" : "text-terracotta-dark"}>Veya</span>
      </span>
    </Link>
  );
}
