const uploadErrorMessages: Record<string, string> = {
  "PNG is not indexed.":
    "This PNG is not indexed. Please upload a PNG with an indexed color palette.",
  "Invalid PNG palette.":
    "This PNG has an invalid color palette. Please choose a valid indexed PNG.",
  "Invalid PNG file.":
    "This file is not a valid PNG or appears to be corrupted.",
  "Invalid PNG chunk.":
    "This file is not a valid PNG or appears to be corrupted.",
  MISSING_PALETTE: "No indexed color palette was found in this PNG.",
  UNKNOWN: "We couldn't read this file. Please try another indexed PNG.",
};

export const paletteAnalyzerMessages = {
  invalidFileType: "This file is not a PNG image. Please choose a PNG file.",
  downloadSuccess: "Your BGR555-ready PNG has been downloaded.",
  downloadError:
    "We couldn't create the quantized PNG. Please upload the image again and try once more.",
};

export const getUploadErrorMessage = (error: unknown): string => {
  const errorKey = error instanceof Error ? error.message : "UNKNOWN";
  return uploadErrorMessages[errorKey] ?? uploadErrorMessages.UNKNOWN;
};
