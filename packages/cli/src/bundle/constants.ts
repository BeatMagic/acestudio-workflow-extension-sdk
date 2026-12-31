/**
 * `pack` stamps every entry with a fixed modified-at so the same input tree
 * always produces the same bytes. The value is below the zip format's 1980
 * floor and clamps to it — the timestamp carries no information, the signed
 * content does.
 */
export const PACK_MODIFIED_AT = 0;

export const BUNDLE_EXTENSION = ".aceworkflow";
