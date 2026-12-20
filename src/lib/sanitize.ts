/**
 * Input & SVG Sanitization utilities.
 * Strips scripts, event handlers, foreignObject, and external links from SVG uploads.
 */

export function sanitizeText(input: string, maxLength = 500): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeFilename(filename: string): string {
  const base = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return base || "artwork";
}

export function sanitizeSvgContent(rawSvg: string): { safe: boolean; sanitized: string; reason?: string } {
  if (!rawSvg || !rawSvg.includes("<svg")) {
    return { safe: false, sanitized: "", reason: "File does not contain a valid <svg> root element." };
  }

  let cleaned = rawSvg
    // Strip script tags and contents
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    // Strip foreignObject
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    // Strip iframe/object/embed
    .replace(/<(iframe|object|embed|applet)[\s\S]*?>[\s\S]*?<\/\1>/gi, "")
    // Strip inline event handlers like onclick=..., onload=...
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // Neutralize javascript: URIs
    .replace(/(href|xlink:href)\s*=\s*["']\s*javascript:[^"']*["']/gi, "")
    // Neutralize external http(s) references in href/xlink:href
    .replace(/(href|xlink:href)\s*=\s*["']\s*https?:[^"']*["']/gi, "");

  if (/<script/i.test(cleaned) || /javascript:/i.test(cleaned)) {
    return { safe: false, sanitized: "", reason: "SVG contains disallowed executable content." };
  }

  return { safe: true, sanitized: cleaned };
}
