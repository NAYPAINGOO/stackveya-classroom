import JSZip from "jszip";
import { sanitizeWebsiteHtml, sanitizeCss } from "@/lib/website";

export async function buildStaticSiteZip(name: string, html: string, css: string): Promise<Uint8Array> {
  const safeHtml = sanitizeWebsiteHtml(html);
  const safeCss = sanitizeCss(css);
  const zip = new JSZip();
  // Constant, allowlisted paths only. Never interpolate user filenames or
  // create paths that could escape the extracted ZIP directory.
  zip.file("index.html", safeHtml);
  zip.file("styles.css", safeCss);
  zip.file("README.txt", `StackVeya static website export\n\nProject: ${name.slice(0, 100)}\n\n1. Open index.html in a browser.\n2. Keep styles.css alongside index.html.\n3. Test links, mobile layout, heading order and keyboard navigation.\n4. Upload both files to your chosen static hosting service.\n5. Verify the published URL and remove placeholder text.\n\nThis export contains only HTML and CSS, no proprietary runtime.\n`);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE", compressionOptions: { level: 6 } });
}
