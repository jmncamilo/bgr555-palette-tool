/**
 * Rounds the input value to the nearest integer and clamps it within
 * the inclusive range `[0, 31]`.
 *
 * @param value - The `numeric value` to round and constrain.
 * @returns The rounded value, bounded between `0` and `31`.
**/
export const clamp5 = (value: number): number =>
  Math.max(0, Math.min(31, Math.round(value)));