'use client';

import { extractPNGPalette } from "@/lib/utils/misc";
import { analyzeBGR555Precision } from "@/lib/utils/colorBits";

export default function PaletteAnalyzerPage() {

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>)  => {
    const file = event.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();

    // try {
    //   const palette = extractPNGPalette(buffer);
    //   console.log(palette);
    //
    //   // Testing
    //   const index = palette[4];
    //   const testingIndex = analyzeBGR555Precision(index);
    //   console.log(testingIndex.isExact);
    // } catch (e) {
    //   console.log(e);
    // }
  };

  return (
    <div>
      <h1>Upload your image</h1>
      <input
        type="file"
        accept="image/png"
        onChange={handleFileChange}
      />
    </div>
  );
}