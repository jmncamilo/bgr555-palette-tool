'use client';

import { useRef, useState } from "react";
import { extractPNGPalette, packAsPNG, replacePNGPalette } from "@/lib/utils/misc";
import { analyzeBGR555Precision } from "@/lib/utils/colorBits";
import { MainButton } from "@/components/ui/main-button/MainButton";

export default function PaletteAnalyzerPage() {
  const [fileName, setFileName] = useState("Not selected file");
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState({ message: "", isError: false });
  const [bufferImage, setBufferImage] = useState<ArrayBuffer | null>(null);
  const [sourcePalette, setSourcePalette]= useState<number[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [paletteAnalyzed, setPaletteAnalyzed] = useState<{
    isExact: boolean;
    sourceRGB: number;
    quantizedRGB: number;
  }[]>([]);

  const analyzeFile = async (file: File) => {
    setFileName(file.name);
    setFeedback({ message: "", isError: false });
    setPaletteAnalyzed([]);
    setBufferImage(null);
    setSourcePalette(null);

    if (file.type !== "image/png" && !file.name.toLowerCase().endsWith(".png")) {
      setFeedback({
        message: "This file is not a PNG image. Please choose a PNG file.",
        isError: true,
      });
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const palette = extractPNGPalette(buffer);

      if (!palette) {
        throw new Error("MISSING_PALETTE");
      }

      setSourcePalette(palette);
      setBufferImage(buffer);
      const paletteAnalyzed = palette.map(analyzeBGR555Precision);
      setPaletteAnalyzed(paletteAnalyzed);
    } catch (error) {
      const message =
        error instanceof Error && error.message === "PNG is not indexed."
          ? "This PNG is not indexed. Please upload a PNG with an indexed color palette."
          : error instanceof Error && error.message === "Invalid PNG palette."
            ? "This PNG has an invalid color palette. Please choose a valid indexed PNG."
            : error instanceof Error &&
                (error.message === "Invalid PNG file." ||
                  error.message === "Invalid PNG chunk.")
              ? "This file is not a valid PNG or appears to be corrupted."
              : error instanceof Error && error.message === "MISSING_PALETTE"
                ? "No indexed color palette was found in this PNG."
                : "We couldn't read this file. Please try another indexed PNG.";

      setFeedback({ message, isError: true });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) void analyzeFile(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files[0];
    if (!file) return;

    void analyzeFile(file);
  };

  const handleClearFile = () => {
    setFileName("Not selected file");
    setFeedback({ message: "", isError: false });
    setBufferImage(null);
    setSourcePalette(null);
    setPaletteAnalyzed([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDownloadQuantized = () => {
    try {
      const newPalette: number[] = paletteAnalyzed.map(obj => obj.isExact ? obj.sourceRGB : obj.quantizedRGB);
      if (!bufferImage) throw new Error("There is no buffer image!");
      const bufferWithNewPalette = replacePNGPalette(bufferImage, newPalette);
      packAsPNG(bufferWithNewPalette);
      setFeedback({ message: "Your BGR555-ready PNG has been downloaded.", isError: false });
    } catch {
      setFeedback({
        message: "We couldn't create the quantized PNG. Please upload the image again and try once more.",
        isError: true,
      });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center flex-col">
      <header className="mb-6 max-w-xl px-4 text-center">
        <h1 className="text-3xl font-bold text-white">
          Get your palette ready for BGR555
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/70 sm:text-base">
          Upload an indexed PNG to check which colors are compatible and
          quantize those that cannot be represented exactly in BGR555.
        </p>
      </header>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          const nextTarget = event.relatedTarget;
          if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        className="flex h-[300px] w-[300px] flex-col items-center justify-between gap-[5px] rounded-[10px] bg-[rgba(240,255,255,0.7)] p-[10px] shadow-[4px_4px_30px_rgba(0,0,0,0.2)]"
      >

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`flex w-full flex-1 cursor-pointer flex-col items-center justify-center rounded-[10px] border-2 border-dashed p-0 text-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 hover:contrast-200 hover:bg-white/50 ${isDragging ? "border-blue-600 bg-blue-100/50" : "border-[royalblue]"}`}
        >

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
            {isDragging ? "Drop your PNG here!" : "Browse File to upload!"}
          </p>
        </button>

        <div className="flex h-[40px] w-full items-center justify-end rounded-[10px] border-none bg-[rgba(0,50,255,0.08)] p-[8px] text-black hover:bg-white/50 transition-colors">
          <label
            htmlFor="palette-file"
            className="flex min-w-0 flex-1 cursor-pointer items-center"
          >
            <svg
              fill="black"
              viewBox="0 0 32 32"
              className="h-6 w-6 shrink-0 rounded-full bg-[rgba(70,66,66,0.103)] p-[2px] shadow-[0_2px_30px_rgba(0,0,0,0.205)]"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M15.331 6H8.5v20h15V14.154h-8.169z" />
              <path d="M18.153 6h-.009v5.342H23.5v-.002z" />
            </svg>

            <p className="flex-1 overflow-hidden text-center text-ellipsis whitespace-nowrap">
              {fileName}
            </p>
          </label>

          <button
            type="button"
            onClick={handleClearFile}
            disabled={fileName === "Not selected file"}
            aria-label="Remove selected file"
            title="Remove selected file"
            className="ml-1 flex h-full shrink-0 cursor-pointer items-center border-0 bg-transparent p-0 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6 rounded-full bg-[rgba(70,66,66,0.103)] p-[2px] shadow-[0_2px_30px_rgba(0,0,0,0.205)]"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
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
          </button>
        </div>

        <input
          id="palette-file"
          type="file"
          accept="image/png"
          onChange={handleFileChange}
          ref={fileInputRef}
          className="hidden"
        />
      </div>
      {feedback.message && (
        <p
          role={feedback.isError ? "alert" : "status"}
          className={`mt-2 max-w-[300px] px-2 text-center text-sm ${
            feedback.isError ? "text-red-400" : "text-emerald-300"
          }`}
        >
          {feedback.message}
        </p>
      )}
      {!!paletteAnalyzed.length &&  (
        <>
          <h1 className="text-2xl pt-2.5 text-white font-bold">Analysis complete!</h1>
          <h1 className="text-2xl pt-2.5 text-green-300 font-bold">Colors matched: {paletteAnalyzed.filter(obj => obj.isExact).length}</h1>
          <h1 className="text-2xl pt-2.5 text-red-300 font-bold">Colors unmatched: {paletteAnalyzed.filter(obj => !obj.isExact).length}</h1>
          <p className="max-w-sm px-4 pt-3 text-center text-sm text-white/70">
            Quantize incompatible colors and download a PNG with a palette
            ready for conversion to BGR555.
          </p>
          <div className="py-4">
            <MainButton
              onClick={handleDownloadQuantized}
              icon={
                <svg
                  viewBox="0 0 28 28"
                  className="h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                >
                  <path d="M9.5 9.625l-0.906 2.906-0.875-2.906-2.906-0.906 2.906-0.875 0.875-2.938 0.906 2.938 2.906 0.875zM14.563 8.031l-0.438 1.469-0.5-1.469-1.438-0.469 1.438-0.438 0.5-1.438 0.438 1.438 1.438 0.438zM0.281 24l17.906-17.375c0.125-0.156 0.313-0.25 0.531-0.25 0.281-0.031 0.563 0.063 0.781 0.281 0.094 0.063 0.219 0.188 0.406 0.344 0.344 0.313 0.719 0.688 1 1.063 0.125 0.188 0.188 0.344 0.188 0.5 0.031 0.313-0.063 0.594-0.25 0.781l-17.906 17.438c-0.156 0.156-0.344 0.219-0.563 0.25-0.281 0.031-0.563-0.063-0.781-0.281-0.094-0.094-0.219-0.188-0.406-0.375-0.344-0.281-0.719-0.656-0.969-1.063-0.125-0.188-0.188-0.375-0.219-0.531-0.031-0.313-0.063-0.563 0.281-0.781zM14.656 11.375l1.313 1.344 4.156-4.031-1.313-1.375zM5.938 13.156l-0.406 1.438-0.438-1.438-1.438-0.469 1.438-0.438 0.438-1.469 0.406 1.469 1.5 0.438zM20.5 12.063l0.469 1.469 1.438 0.438-1.438 0.469-0.469 1.438-0.469-1.438-1.438-0.469 1.438-0.438z" />
                </svg>
              }
            >
              Quantize
            </MainButton>
          </div>
        </>
      )}
    </div>
  );
}