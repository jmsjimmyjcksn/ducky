export type Semver = {
  major: number;
  minor: number;
  patch: number;
};

/** Parse a dotted version such as `1.0.0`. Extra labels after the patch are ignored. */
export function parseSemver(value: string): Semver | null {
  const trimmed = value.trim().replace(/^v/i, '');
  const match = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(trimmed);
  if (!match) {
    return null;
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

/** Negative when `left` is older, 0 when equal, positive when `left` is newer. Null if either side is invalid. */
export function compareSemver(left: string, right: string): number | null {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) {
    return null;
  }
  if (a.major !== b.major) {
    return a.major - b.major;
  }
  if (a.minor !== b.minor) {
    return a.minor - b.minor;
  }
  return a.patch - b.patch;
}
