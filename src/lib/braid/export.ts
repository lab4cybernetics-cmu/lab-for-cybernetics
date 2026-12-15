import type { BraidAnswer } from "./answer";

/**
 * Builds the Word file for "Download question and answer".
 * The docx library is loaded only when someone clicks Download, so it does
 * not add to the size of the page everyone else loads.
 */
export async function buildDocx(title: string, question: string, result: BraidAnswer): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun, ExternalHyperlink, HeadingLevel } = await import("docx");

  const label = (text: string) => new TextRun({ text, bold: true });
  const link = (text: string, url: string) =>
    new ExternalHyperlink({
      link: url,
      children: [new TextRun({ text, style: "Hyperlink", color: "1155CC", underline: {} })],
    });

  const body: InstanceType<typeof Paragraph>[] = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(title)] }),
    new Paragraph({ spacing: { after: 160 }, children: [label("Question: "), new TextRun(question)] }),
    new Paragraph({ spacing: { after: 240 }, children: [label("Answer: "), new TextRun(result.answer)] }),
  ];

  if (result.citations.length > 0) {
    body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Sources")] }));
    result.citations.forEach((c, i) => {
      body.push(
        new Paragraph({
          spacing: { before: 160 },
          children: [label(`${i + 1}. `), new TextRun({ text: `“${c.quote}”`, italics: true })],
        }),
        new Paragraph({
          indent: { left: 360 },
          children: [
            new TextRun({
              text: `${c.speaker}, ${c.symposium}, ${c.timestamp}${c.section ? `, ${c.section}` : ""}`,
              color: "555555",
            }),
          ],
        }),
        new Paragraph({
          indent: { left: 360 },
          children: [
            link("Transcript", c.doc_url),
            ...(c.video_url ? [new TextRun("  ·  "), link("Video", c.video_url)] : []),
          ],
        })
      );
    });
  }

  body.push(
    new Paragraph({
      spacing: { before: 360 },
      children: [
        new TextRun({
          text: "From Braid, the Re-Braiding symposium archive assistant. Transcripts are machine-transcribed and lightly edited; check the linked source before quoting anyone.",
          italics: true,
          color: "777777",
          size: 18,
        }),
      ],
    })
  );

  const doc = new Document({
    title,
    creator: "Braid",
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [{ children: body }],
  });
  return Packer.toBlob(doc);
}
