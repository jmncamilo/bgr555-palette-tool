import { packRGB } from "./colorBits";

/**
 * Rounds the input value to the nearest integer and clamps it within
 * the inclusive range `[0, 31]`.
 *
 * @param value - The `numeric value` to round and constrain.
 * @returns The rounded value, bounded between `0` and `31`.
**/
export const clamp5 = (value: number): number =>
  Math.max(0, Math.min(31, Math.round(value)));


/**
 * Extracts the `PLTE` color palette from an indexed PNG (up to 256 colors).
 * @param buffer - PNG file data as an `ArrayBuffer`.
 * @returns Array of packed `RGB888` 24-bit integers.
 */
export const extractPNGPalette = (buffer: ArrayBuffer): number[] => {
  const data = new DataView(buffer);
  const palette: number[] = [];

  // PNG signature
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];

  for (let i = 0; i < signature.length; i++) {
    if (data.getUint8(i) !== signature[i]) {
      throw new Error("Invalid PNG file.");
    }
  }

  let offset = 8;
  let isIndexed = false;

  while (offset + 12 <= buffer.byteLength) {
    const length = data.getUint32(offset);
    const type = String.fromCharCode(
      ...new Uint8Array(buffer, offset + 4, 4)
    );

    // Offset immediately after the chunk type (start of chunk data)
    const chunkOffset = offset + 8;

    if (chunkOffset + length + 4 > buffer.byteLength) {
      throw new Error("Invalid PNG chunk.");
    }

    if (type === "IHDR") {
      const colorType = data.getUint8(chunkOffset + 9); // Reads color type in the nine (9) byte IHDR structure
      isIndexed = colorType === 3; // Value (3) means indexed-color
    }

    if (type === "PLTE") {
      if (!isIndexed) {
        throw new Error("PNG is not indexed.");
      }

      if (length === 0 || length % 3 !== 0 || length > 768) {
        throw new Error("Invalid PNG palette.");
      }

      for (let i = 0; i < length; i += 3) {
        const r = data.getUint8(chunkOffset + i);
        const g = data.getUint8(chunkOffset + i + 1);
        const b = data.getUint8(chunkOffset + i + 2);

        palette.push(packRGB(r, g, b));
      }

      return palette;
    }

    if (type === "IEND") break;

    offset += length + 12;
  }

  throw new Error("PNG palette (PLTE) not found.");
};