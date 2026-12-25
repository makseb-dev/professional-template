const IMAGE_KEY_RE =
  /(image|img|thumb|thumbnail|logo|avatar|banner|photo|picture|cover|media)/i;

export function isImageFieldKey(key: string): boolean {
  return IMAGE_KEY_RE.test(key);
}
