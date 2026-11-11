const HAS_SCHEME_WITH_SLASHES = /^[a-z][a-z0-9+.-]*:\/\//i;
const SCHEME_PREFIX = /^([a-z][a-z0-9+.-]*):/i;

/**
 * Devuelve una URL externa segura (solo http/https) o null.
 * Evita que un enlace guardado como "javascript:..." o "data:..." se
 * ejecute al hacer clic. Los dominios sin esquema ("udg.mx/becas") se
 * normalizan a https.
 */
export const safeExternalUrl = (value) => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (!HAS_SCHEME_WITH_SLASHES.test(trimmed)) {
    const scheme = trimmed.match(SCHEME_PREFIX);
    // "javascript:alert(1)", "data:..." → rechazado; "udg.mx:8080/x" → dominio.
    if (scheme && !scheme[1].includes(".")) return null;
    candidate = `https://${trimmed}`;
  }

  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
};
