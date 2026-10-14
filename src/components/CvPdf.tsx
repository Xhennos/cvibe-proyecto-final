import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CvDocument } from "@/lib/types";
import { wrapCvPdfText } from "@/lib/cvPdfText";

const preserveWholeWord = (word: string): string[] => [word];

function renderableText(text: string, heading: boolean): string {
  const font = Font.getFont({ fontFamily: "Helvetica", fontWeight: heading ? 700 : 400 }).data;
  if (!font) throw new Error("La fuente del PDF no está disponible.");
  const fontSize = heading ? 11 : 10;
  return wrapCvPdfText(text, (value) => font.layout(value).advanceWidth * fontSize / font.unitsPerEm, 595.28 - 80 - 1);
}

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#111" },
  section: { marginBottom: 12 },
  heading: { fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 6 },
  line: { minHeight: 14, lineHeight: 1.4 },
});

export default function CvPdf({ document }: { document: CvDocument }) {
  if (document.pdfUnavailableReason) throw new Error(document.pdfUnavailableReason);
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {document.sections.map((section) => (
          <View key={section.id} style={styles.section} wrap>
            {section.heading && <Text style={styles.heading} minPresenceAhead={14} hyphenationCallback={preserveWholeWord}>{renderableText(section.heading.text, true)}</Text>}
            {section.lines.map((line) => <Text key={line.id} style={styles.line} hyphenationCallback={preserveWholeWord}>{renderableText(line.text, false)}</Text>)}
          </View>
        ))}
      </Page>
    </Document>
  );
}
