'use client';

import { useState } from "react";
import {extractPNGPalette, packAsPNG, replacePNGPalette} from "@/lib/utils/misc";
import { analyzeBGR555Precision } from "@/lib/utils/colorBits";
import { MainButton } from "@/components/ui/main-button/MainButton";

export default function PaletteAnalyzerPage() {
  const [fileName, setFileName] = useState("Not selected file");
  const [bufferImage, setBufferImage] = useState<ArrayBuffer | null>(null);
  const [sourcePalette, setSourcePalette]= useState<number[] | null>(null);
  const [paletteAnalyzed, setPaletteAnalyzed] = useState<{
    isExact: boolean;
    sourceRGB: number;
    quantizedRGB: number;
  }[]>([]);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      setBufferImage(buffer);

      const palette = extractPNGPalette(buffer);

      if (!palette) throw new Error("Error extracting the palette.");

      setSourcePalette(palette);

      console.log(palette);

      // Analyzing the whole palette
      const paletteAnalyzed = palette.map(analyzeBGR555Precision);
      setPaletteAnalyzed(paletteAnalyzed);

    } catch (error) {
      setBufferImage(null);
      console.error(error);
    }
  };

  const handleDownloadQuantized = () => {
    try {
      const newPalette: number[] = paletteAnalyzed.map(obj => obj.isExact ? obj.sourceRGB : obj.quantizedRGB);
      if (!bufferImage) throw new Error("There is no buffer image!");
      const bufferWithNewPalette = replacePNGPalette(bufferImage, newPalette);
      packAsPNG(bufferWithNewPalette);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center flex-col">
      <div className="flex h-[300px] w-[300px] flex-col items-center justify-between gap-[5px] rounded-[10px] bg-[rgba(240,255,255,0.7)] p-[10px] shadow-[4px_4px_30px_rgba(0,0,0,0.2)]">

        <div className="flex w-full flex-1 flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-[royalblue]">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[100px]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7 10V9C7 6.23858 9.23858 4 12 4C14.7614 4 17 6.23858 17 9V10C19.2091 10 21 11.7909 21 14C21 15.4806 20.1956 16.8084 19 17.5M7 10C4.79086 10 3 11.7909 3 14C3 15.4806 3.8044 16.8084 5 17.5M7 10C7.43285 10 7.84965 10.0688 8.24006 10.1959M12 12V21M12 12L15 15M12 12L9 15"
              stroke="black"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <p className="text-center text-black">
            Browse File to upload!
          </p>
        </div>

        <label
          htmlFor="palette-file"
          className="flex h-[40px] w-full cursor-pointer items-center justify-end rounded-[10px] border-none bg-[rgba(0,50,255,0.08)] p-[8px] text-black"
        >
          <svg
            fill="black"
            viewBox="0 0 32 32"
            className="h-[130%] rounded-full bg-[rgba(70,66,66,0.103)] p-[2px] shadow-[0_2px_30px_rgba(0,0,0,0.205)]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M15.331 6H8.5v20h15V14.154h-8.169z" />
            <path d="M18.153 6h-.009v5.342H23.5v-.002z" />
          </svg>

          <p className="flex-1 overflow-hidden text-center text-ellipsis whitespace-nowrap">
            {fileName}
          </p>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[130%] rounded-full bg-[rgba(70,66,66,0.103)] p-[2px] shadow-[0_2px_30px_rgba(0,0,0,0.205)]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.16565 10.1534C5.07629 8.99181 5.99473 8 7.15975 8H16.8402C18.0053 8 18.9237 8.9918 18.8344 10.1534L18.142 19.1534C18.0619 20.1954 17.193 21 16.1479 21H7.85206C6.80699 21 5.93811 20.1954 5.85795 19.1534L5.16565 10.1534Z"
              stroke="black"
              strokeWidth="2"
            />
            <path
              d="M19.5 5H4.5"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M10 3C10 2.44772 10.4477 2 11 2H13C13.5523 2 14 2.44772 14 3V5H10V3Z"
              stroke="black"
              strokeWidth="2"
            />
          </svg>
        </label>

        <input
          id="palette-file"
          type="file"
          accept="image/png"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {!!paletteAnalyzed.length &&  (
        <>
          <h1 className="text-2xl pt-2.5 text-white font-bold">Analysis complete!</h1>
          <h1 className="text-2xl pt-2.5 text-green-300 font-bold">Colors matched: {paletteAnalyzed.filter(obj => obj.isExact).length}</h1>
          <h1 className="text-2xl pt-2.5 text-red-300 font-bold">Colors unmatched: {paletteAnalyzed.filter(obj => !obj.isExact).length}</h1>
          <MainButton onClick={handleDownloadQuantized}>Quantize</MainButton>
        </>
      )}
    </div>
  );
}