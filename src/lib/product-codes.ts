export function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toCodeToken(value: string, length: number, fallback: string): string {
  const cleaned = value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, "");
  const words = cleaned.split(/[\s-]+/).filter(Boolean);
  if (words.length === 0) return fallback.slice(0, length).padEnd(length, "X");

  if (words.length >= 2 && length >= 3) {
    const initials = words.map((w) => w[0]).join("");
    if (initials.length >= length) return initials.slice(0, length);
  }
  const merged = words.join("");
  if (merged.length >= length) return merged.slice(0, length);
  return merged.padEnd(length, "X");
}

export function normalizeSku(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildSkuBase(brandSlug: string, categorySlug: string, name: string): string {
  const brandCode = toCodeToken(brandSlug, 3, "GEN");
  const catCode = toCodeToken(categorySlug, 3, "PRT");
  const nameCode = toCodeToken(name, 3, "ITM");
  return `${brandCode}-${catCode}-${nameCode}`;
}

export function generateUniqueSlug(
  baseValue: string,
  existingSlugs: Iterable<string>
): string {
  const taken = new Set(Array.from(existingSlugs, (s) => s.trim().toLowerCase()));
  const base = toSlug(baseValue) || "auto-part";
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function generateUniqueSku(
  brandSlug: string,
  categorySlug: string,
  name: string,
  existingSkus: Iterable<string>
): string {
  const taken = new Set(Array.from(existingSkus, (s) => normalizeSku(s)));
  const prefix = buildSkuBase(brandSlug, categorySlug, name);
  let num = 101;
  while (taken.has(`${prefix}-${num}`)) {
    num += 1;
  }
  return `${prefix}-${num}`;
}

export function csvCell(value: unknown): string {
  const text = String(value ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}
