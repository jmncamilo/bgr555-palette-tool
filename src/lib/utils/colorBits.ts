/**
 * Converts a 5-bit color channel (`0–31`) to 8-bit (`0–255`) using bit replication.
 *
 * @see {@link ../../docs/color-formats.md} for details on the binary math.
 * @param c5 - 5-bit channel value (`0` to `31`).
 * @returns Scaled 8-bit value (`0` to `255`), equivalent to `Math.round(c5 * 255 / 31)`.
**/
export const to8Bit = (c5: number): number =>
  (c5 << 3) | (c5 >> 2);


/**
 * Truncates an 8-bit unsigned color channel `(0–255)` to a 5-bit value `(0–31)`
 * using a logical right shift.
 *
 * @param c8 - The 8-bit color channel value `(0–255)`.
 * @returns The truncated 5-bit value `(0–31)`.
**/
export const to5Bit = (c8: number): number =>
  c8 >>> 3;


/**
 * Packs three 5-bit color channels (`0–31`) into a 16-bit BGR555 integer.
 * Layout: `0 BBBBB GGGGG RRRRR` (bit 15 reserved).
 *
 * @param r5 - 5-bit red channel (`0–31`).
 * @param g5 - 5-bit green channel (`0–31`).
 * @param b5 - 5-bit blue channel (`0–31`).
 * @returns 16-bit `BGR555` color value.
**/
export const packBGR555 = (
  r5: number,
  g5: number,
  b5: number
): number => {
  return (b5 << 10) | (g5 << 5) | r5;
};


/**
 * Unpacks a 16-bit `BGR555` integer into its three 5-bit color channels (`0–31`).
 * Uses the `0x1F` (`0b11111`) bitmask to isolate each 5-bit channel.
 *
 * @param value - 16-bit BGR555 color value.
 * @returns Object containing the 5-bit `r5`, `g5`, and `b5` channels (`0–31`).
**/
export const unpackBGR555 = (value: number) => ({
  r5: value & 0x1F,
  g5: (value >> 5) & 0x1F,
  b5: (value >> 10) & 0x1F
});


/**
 * Packs RGB channels into a 24-bit `RGB888` integer.
 * @param r - Red channel (0-255).
 * @param g - Green channel (0-255).
 * @param b - Blue channel (0-255).
 * @returns 24-bit `RGB888` color value.
**/
export const packRGB = (r: number, g: number, b: number): number =>
  (r << 16) | (g << 8) | b;


/**
 * Unpacks a 24-bit `RGB888` integer into 8-bit RGB channels (`0–255`).
 * @param value - Packed `RGB888` integer.
 * @returns Object containing the 8-bit `r`, `g`, and `b` channels (`0–255`).
**/
export const unpackRGB = (value: number) => ({
  r: (value >> 16) & 0xFF,
  g: (value >> 8) & 0xFF,
  b: value & 0xFF
});


/**
 * Converts an `RGB888` color by channels into a packed `BGR555` 16-bit integer.
 *
 * @param r8 - Red channel `(0–255)`.
 * @param g8 - Green channel `(0–255)`.
 * @param b8 - Blue channel `(0–255)`.
 * @returns The packed `BGR555` color as a `16-bit integer`.
**/
export const rgbToBGR555 = (r8: number, g8: number, b8: number): number => {
  const r5 = to5Bit(r8);
  const g5 = to5Bit(g8);
  const b5 = to5Bit(b8);

  return packBGR555(r5, g5, b5);
};


/**
 * Converts a `BGR555` color integer into a packed `RGB888` 24-bit integer.
 * @param value - Packed `BGR555` integer.
 * @returns The packed `RGB888` color as a `24-bit integer`.
**/
export const bgr555ToRGB = (value: number): number => {
  const { r5, g5, b5 } = unpackBGR555(value);

  const r8 = to8Bit(r5);
  const g8 = to8Bit(g5);
  const b8 = to8Bit(b5);

  return packRGB(r8, g8, b8);
};


/**
 * Analyzes the precision of converting an `RGB888` color to `BGR555`.
 *
 * Converts the source `RGB888` color to `BGR555` and reconstructs it back
 * to `RGB888` to determine whether the original color can be represented exactly.
 *
 * @param rgb888 - Original packed `RGB888` 24-bit `integer` color.
 * @returns Conversion analysis containing the exactness result,
 * the original `RGB888` color, and the reconstructed `RGB888` color.
**/
export const analyzeBGR555Precision = (rgb888: number): { isExact: boolean; sourceRGB: number; quantizedRGB: number; } => {
  const originalRGB = unpackRGB(rgb888);
  const bgr555 = rgbToBGR555(originalRGB.r, originalRGB.g, originalRGB.b);
  const newRGB = bgr555ToRGB(bgr555);
  const reconstructedRGB = unpackRGB(newRGB);
  const isExact = reconstructedRGB.r === originalRGB.r && reconstructedRGB.g === originalRGB.g && reconstructedRGB.b === originalRGB.b;

  return {
    isExact,
    sourceRGB: rgb888,
    quantizedRGB: newRGB
  };
};


/**
 * Quantizes an RGB888 palette to BGR555 precision while preserving color positions.
 *
 * Exact colors retain their original RGB888 values; others are replaced with
 * their BGR555-quantized RGB888 equivalents.
 *
 * @param palette - Packed RGB888 colors (1–256 entries).
 * @returns A new palette preserving the original order and indices.
 * @throws {TypeError} If `palette` is not an array.
 * @throws {RangeError} If the palette length is outside the 1–256 range.
**/
export const quantizePaletteByPosition = (palette: number[]): number[] => {
  if (!Array.isArray(palette)) throw new TypeError('An array of numbers was expected.');

  if (!palette.length || palette.length > 256) throw new RangeError('Palette length must be between 1 and 256 colors.');

  return palette.map(color => {
    const { isExact, quantizedRGB, sourceRGB } = analyzeBGR555Precision(color);
    return isExact ? sourceRGB : quantizedRGB;
  });
};