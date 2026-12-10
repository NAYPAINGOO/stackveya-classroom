/**
 * Figma embed helpers. Only Figma's documented embed format is produced:
 *   https://embed.figma.com/{design|proto|board}/:file_key?embed-host=stackveya
 * (https://developers.figma.com/docs/embeds/embed-figma-file/)
 * Any other URL — including other hosts that merely contain "figma" — is rejected.
 */
export const FIGMA_EMBED_HOST = "stackveya";
const KINDS = ["design", "proto", "board"] as const;
export type FigmaKind = (typeof KINDS)[number];
export type FigmaLink = { kind: FigmaKind; fileKey: string; nodeId: string | null; fileUrl: string; embedUrl: string };

export function parseFigmaUrl(input: string): { ok: true; link: FigmaLink } | { ok: false; error: string } {
  const raw = input.trim();
  if (!raw) return { ok: false, error: "Paste a Figma link first." };
  if (raw.length > 2000) return { ok: false, error: "That link is too long." };
  let url: URL;
  try { url = new URL(raw); } catch { return { ok: false, error: "That is not a valid link." }; }
  if (url.protocol !== "https:") return { ok: false, error: "Figma links must start with https://." };
  if (url.username || url.password || url.port) return { ok: false, error: "That link is not a standard Figma link." };
  if (url.hostname !== "www.figma.com" && url.hostname !== "figma.com") return { ok: false, error: "Only links from figma.com can be previewed." };
  const [kind, fileKey] = url.pathname.split("/").filter(Boolean);
  if (!KINDS.includes(kind as FigmaKind)) return { ok: false, error: "Use a Figma design, prototype or FigJam board link (figma.com/design/…, /proto/… or /board/…)." };
  if (!fileKey || !/^[A-Za-z0-9]{10,64}$/.test(fileKey)) return { ok: false, error: "The Figma file key in the link looks wrong." };
  const rawNode = url.searchParams.get("node-id");
  const nodeId = rawNode && /^\d+[-:]\d+$/.test(rawNode) ? rawNode : null;
  const embed = new URL(`https://embed.figma.com/${kind}/${fileKey}`);
  embed.searchParams.set("embed-host", FIGMA_EMBED_HOST);
  if (nodeId) embed.searchParams.set("node-id", nodeId);
  return { ok: true, link: { kind: kind as FigmaKind, fileKey, nodeId, fileUrl: `https://www.figma.com/${kind}/${fileKey}${nodeId ? `?node-id=${encodeURIComponent(nodeId)}` : ""}`, embedUrl: embed.toString() } };
}
