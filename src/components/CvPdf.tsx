import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { CvDocument } from "@/lib/types";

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
            {section.heading && <Text style={styles.heading} minPresenceAhead={14}>{section.heading.text}</Text>}
            {section.lines.map((line) => <Text key={line.id} style={styles.line}>{line.text}</Text>)}
          </View>
        ))}
      </Page>
    </Document>
  );
}
