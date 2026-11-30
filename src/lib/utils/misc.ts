import { packRGB, unpackRGB } from "./colorBits";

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
 * Finds a specific chunk in a PNG file and returns its metadata.
 *
 * Validates the PNG signature and traverses its chunks until the requested
 * `targetType` is found or the `IEND` chunk is reached.
 *
 * @param buffer - PNG file data as an `ArrayBuffer`.
 * @param targetType - Four-character PNG chunk type to locate (e.g. `PLTE`, `IHDR`).
 * @returns An object containing the chunk type, offsets, data length,
 * and CRC position, or `undefined` if the chunk is not found.
 */
export const findPNGChunk = (buffer: ArrayBuffer, targetType: string): {
  type: string;
  offset: number;
  length: number;
  dataOffset: number;
  crcOffset: number;
} | undefined => {
  if (targetType.length !== 4) {
    throw new Error("Invalid PNG chunk type.");
  }

  const data = new DataView(buffer);

  // PNG signature
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];

  for (let i = 0; i < signature.length; i++) {
    if (data.getUint8(i) !== signature[i]) {
      throw new Error("Invalid PNG file.");
    }
  }

  let offset = 8;

  while (offset + 12 <= buffer.byteLength) {
    const length = data.getUint32(offset);
    const type = String.fromCharCode(
      ...new Uint8Array(buffer, offset + 4, 4)
    );

    // End of chunk type and start of chunk data.
    const dataOffset = offset + 8;

    if (dataOffset + length + 4 > buffer.byteLength) {
      throw new Error("Invalid PNG chunk.");
    }

    if (type === targetType) {
      return {
        type,
        offset,
        length,
        dataOffset,
        crcOffset: dataOffset + length
      };
    }

    if (type === "IEND") break;

    offset += length + 12;
  }

  return undefined;
};


/**
 * Extracts the `PLTE` color palette from an indexed PNG (up to 256 colors).
 *
 * @param buffer - PNG file data as an `ArrayBuffer`.
 * @returns Array of packed `RGB888` 24-bit integers, or `undefined`
 * if the required PNG chunks are not found.
 */
export const extractPNGPalette = (buffer: ArrayBuffer): number[] | undefined => {
  const data = new DataView(buffer);
  const palette: number[] = [];

  const ihdrChunk = findPNGChunk(buffer, "IHDR");
  if (!ihdrChunk) return undefined;

  const colorType = data.getUint8(ihdrChunk.dataOffset + 9);
  const isIndexed = colorType === 3;

  if (!isIndexed) {
    throw new Error("PNG is not indexed.");
  }

  const plteChunk = findPNGChunk(buffer, "PLTE");
  if (!plteChunk) return undefined;

  if (plteChunk.length === 0 || plteChunk.length % 3 !== 0 || plteChunk.length > 768) {
    throw new Error("Invalid PNG palette.");
  }

  for (let i = 0; i < plteChunk.length; i += 3) {
    const r = data.getUint8(plteChunk.dataOffset + i);
    const g = data.getUint8(plteChunk.dataOffset + i + 1);
    const b = data.getUint8(plteChunk.dataOffset + i + 2);

    palette.push(packRGB(r, g, b));
  }

  return palette;
};


/**
 * Calculates the CRC-32 checksum of a PNG chunk.
 *
 * The checksum includes the `chunk type` and `chunk data`,
 * excluding the `length` and `CRC` fields.
 *
 * @param type - Four-character PNG chunk type.
 * @param chunkData - Chunk data as a `Uint8Array`.
 * @returns Unsigned 32-bit CRC value.
 */
export const calculatePNGCRC = (type: string, chunkData: Uint8Array): number => {
  let crc = 0xFFFFFFFF;

  const updateCRC = (byte: number) => {
    crc ^= byte;

    for (let i = 0; i < 8; i++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
    }
  };

  for (let i = 0; i < type.length; i++) {
    updateCRC(type.charCodeAt(i));
  }

  for (const byte of chunkData) {
    updateCRC(byte);
  }

  return (crc ^ 0xFFFFFFFF) >>> 0;
};


/**
 * Replaces the `PLTE` palette of an indexed PNG with a new RGB888 palette.
 *
 * Preserves the original PNG structure and chunk sizes by requiring
 * the replacement palette to contain the same number of colors.
 * Recalculates the `PLTE` CRC after replacing its data.
 *
 * @param buffer - Original PNG file data as an `ArrayBuffer`.
 * @param newPalette - Replacement colors packed as `RGB888` 24-bit integers.
 * @returns A new `ArrayBuffer` containing the modified PNG.
 * @throws If the PNG is not indexed, the palette is invalid,
 * or the replacement palette has a different number of colors.
 */
export const replacePNGPalette = (buffer: ArrayBuffer, newPalette: number[]): ArrayBuffer => {
  if (newPalette.length === 0 || newPalette.length > 256 || newPalette.some(
      color => !Number.isInteger(color) || color < 0 || color > 0xFFFFFF
    )
  ) {
    throw new Error("Invalid replacement palette.");
  }

  const ihdrChunk = findPNGChunk(buffer, "IHDR");

  if (!ihdrChunk) throw new Error("PNG IHDR chunk not found.");

  const originalData = new DataView(buffer);
  const colorType = originalData.getUint8(ihdrChunk.dataOffset + 9);

  if (colorType !== 3) throw new Error("PNG is not indexed.");

  const plteChunk = findPNGChunk(buffer, "PLTE");

  if (!plteChunk) throw new Error("PNG palette (PLTE) not found.");

  if (plteChunk.length === 0 || plteChunk.length % 3 !== 0 || plteChunk.length > 768
  ) {
    throw new Error("Invalid PNG palette.");
  }

  if (newPalette.length !== plteChunk.length / 3) throw new Error("Replacement palette must have the same number of colors.");

  // Create a copy to preserve the original PNG
  const result = buffer.slice(0);
  const data = new DataView(result);

  // Replace PLTE color data
  for (let i = 0; i < newPalette.length; i++) {
    const { r, g, b } = unpackRGB(newPalette[i]);
    const offset = plteChunk.dataOffset + i * 3;

    data.setUint8(offset, r);
    data.setUint8(offset + 1, g);
    data.setUint8(offset + 2, b);
  }

  // Calculate CRC using the updated chunk data
  const chunkData = new Uint8Array(
    result,
    plteChunk.dataOffset,
    plteChunk.length
  );

  const crc = calculatePNGCRC("PLTE", chunkData);

  // Write the new CRC in big-endian byte order
  data.setUint32(plteChunk.crcOffset, crc);

  return result;
};



/**
 * Packages binary data into a PNG Blob and triggers its download.
 *
 * @param buffer - Binary data representing the PNG image.
 * @remarks Uses `URL.createObjectURL()` and `URL.revokeObjectURL()`.
 * Must only be executed in a browser environment.
 */
export const packAsPNG = (buffer: ArrayBuffer): void => {
  const blob = new Blob([buffer], { type: 'image/png' });
  const objectURL = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = objectURL;
  anchor.download = 'image.png';

  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
};