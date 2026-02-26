import SlugifyLib from "slugify";

export function slugify(text: string): string {
  return SlugifyLib(text, {
    lower: true,
    strict: true,
    trim: true,
  });
}
