import mammoth from "mammoth";
// pdf-parse ships as CJS with no types-friendly default export path; import via require-style default.
import pdfParse from "pdf-parse";

export type ParsableFileType = "pdf" | "docx";

export function detectFileType(fileName: string, mimeType: string): ParsableFileType | null {
  if (mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf")) return "pdf";
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    fileName.toLowerCase().endsWith(".docx")
  ) {
    return "docx";
  }
  return null;
}

export async function parseDocument(buffer: Buffer, fileType: ParsableFileType): Promise<string> {
  if (fileType === "pdf") {
    const result = await pdfParse(buffer);
    return result.text.trim();
  }
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}
