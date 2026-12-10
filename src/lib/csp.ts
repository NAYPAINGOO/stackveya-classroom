import { allowedFrameOrigins } from "../content/tool-integrations";

/**
 * Content-Security-Policy for every page. Deliberately narrow: it restricts which
 * origins may be framed (frame-src), forbids framing StackVeya itself, plugins and
 * <base> hijacking. Script/style/connect directives are NOT set here because
 * Next.js inline bootstrapping would need nonces; adding them requires a tested
 * nonce setup (see docs/TOOL_PLAYGROUND.md, "CSP").
 * Uses a relative import because next.config.ts does not resolve the "@/" alias.
 */
export function contentSecurityPolicy(): string {
  return [
    `frame-src 'self' ${allowedFrameOrigins.join(" ")}`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
  ].join("; ");
}
