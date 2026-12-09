/**
 * Story IDs look like `SSS-7K2Q`: 4 characters from an alphabet without
 * look-alikes (no 0/O, 1/I/L, 5/S, 8/B, Z), so they are easy to read out on a call.
 * apps-script/Code.gs uses the same alphabet and logic; keep them in sync.
 */
export const ID_ALPHABET = "234679ACDEFGHJKMNPQRTUVWXY";
export const ID_PREFIX = "SSS-";
export const ID_LENGTH = 4;
export const ID_PATTERN = new RegExp(`^${ID_PREFIX}[${ID_ALPHABET}]{${ID_LENGTH}}$`);

export function generateId(random: () => number = Math.random): string {
  let s = ID_PREFIX;
  for (let i = 0; i < ID_LENGTH; i++) s += ID_ALPHABET[Math.floor(random() * ID_ALPHABET.length)];
  return s;
}

/** Returns an id not in `existing`. Throws after `maxTries` collisions. */
export function uniqueId(existing: Set<string>, random: () => number = Math.random, maxTries = 50): string {
  for (let i = 0; i < maxTries; i++) {
    const id = generateId(random);
    if (!existing.has(id)) return id;
  }
  throw new Error("Could not generate a unique id");
}
