import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

export async function exportElementToPdf(
  element: HTMLElement,
  fileName: string
): Promise<void> {
  const safeFileName = fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`;

  const dataUrl = await toPng(element, {
    quality: 0.98,
    pixelRatio: 2,
    backgroundColor: "#ffffff",
    cacheBust: true,
    skipFonts: false,
  });

  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("PDF görseli oluşturulamadı."));
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
  const marginX = 10;
  const marginY = 10;
  const usableWidth = pageWidth - marginX * 2;
  const usableHeight = pageHeight - marginY * 2;

  const imgTotalHeightMm = (img.height * usableWidth) / img.width;
  let heightLeft = imgTotalHeightMm;
  let positionY = marginY;

  pdf.addImage(
    dataUrl,
    "PNG",
    marginX,
    positionY,
    usableWidth,
    imgTotalHeightMm,
    undefined,
    "FAST"
  );
  heightLeft -= usableHeight;

  while (heightLeft > 1) {
    positionY -= usableHeight;
    pdf.addPage();
    pdf.addImage(
      dataUrl,
      "PNG",
      marginX,
      positionY,
      usableWidth,
      imgTotalHeightMm,
      undefined,
      "FAST"
    );
    heightLeft -= usableHeight;
  }

  pdf.save(safeFileName);
}

export function slugifyPdfFilename(code: string, title: string): string {
  const trMap: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "I",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "C",
    Ğ: "G",
    Ö: "O",
    Ş: "S",
    Ü: "U",
  };
  const clean = `${code}-${title}`
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => trMap[ch] || ch)
    .replace(/[^a-zA-Z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return `${clean || "OMU-Ders-Kaynagi"}.pdf`;
}
