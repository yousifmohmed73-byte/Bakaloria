import {
  Document, Packer, Paragraph, TextRun, AlignmentType, PageBreak
} from "docx";
import { saveAs } from "file-saver";

export async function exportResearchToWord(research) {
  const children = [];

  // الغلاف
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 1200, after: 400 },
      children: [new TextRun({ text: "مشروع البحث", bold: true, size: 44, font: "Traditional Arabic" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: research.topic, bold: true, size: 36, font: "Traditional Arabic" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 800 },
      children: [new TextRun({ text: `المادة: ${research.subjectName}`, size: 30, font: "Traditional Arabic" })],
    }),
    ...research.team.map((name, i) =>
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `${i + 1}- ${name}`, size: 28, font: "Traditional Arabic" })],
      })
    ),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 400 },
      children: [new TextRun({ text: `المشرف: ${research.supervisor}`, size: 28, font: "Traditional Arabic" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: `المدرسة والإدارة: ${research.school}`, size: 28, font: "Traditional Arabic" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: `تاريخ بدء المشروع: ${research.startDate}`, size: 28, font: "Traditional Arabic" })],
    }),
    new Paragraph({ children: [new PageBreak()] })
  );

  // المحتوى
  const lines = (research.content || "").split("\n").filter(Boolean);
  for (const line of lines) {
    const isHeading = /^\s*(\d+[-.)]|[أ-ي][-.)]|المقدمة|الخاتمة|المراجع|المحتويات)/.test(line);
    children.push(
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        spacing: { after: 140, line: 360 },
        children: [
          new TextRun({
            text: line.replace(/\*\*/g, ""),
            bold: isHeading,
            size: isHeading ? 32 : 28,
            font: "Traditional Arabic",
          }),
        ],
      })
    );
  }

  const doc = new Document({ sections: [{ properties: {}, children }] });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${research.topic}.docx`);
}
