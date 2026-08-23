import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { TailoredCv } from "@/lib/types";
import { buildCvProfile } from "@/lib/cvProfile";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica", color: "#111" },
  h1: { fontSize: 13, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  section: { marginBottom: 12 },
  label: { fontSize: 8, color: "#666", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  summary: { lineHeight: 1.5 },
  role: { fontSize: 11, fontFamily: "Helvetica-Bold" },
  company: { fontSize: 9, color: "#555", marginBottom: 3 },
  bullet: { flexDirection: "row", marginBottom: 2 },
  bulletDot: { width: 10 },
  bulletText: { flex: 1, lineHeight: 1.4 },
  divider: { borderBottomWidth: 1, borderBottomColor: "#ddd", marginVertical: 8 },
});

export default function CvPdf({ cv, sourceText = "" }: { cv: TailoredCv; sourceText?: string }) {
  const preservedSections = sourceText
    ? buildCvProfile(sourceText).sections.filter(
        (section) => !["Perfil", "Experiencia laboral"].includes(section.title) && section.body.length > 0
      )
    : [];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.h1}>Currículum Vitae</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>Resumen Profesional</Text>
          <Text style={styles.summary}>{cv.professional_summary}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.label}>Experiencia</Text>
          {cv.optimized_experience.map((exp, i) => (
            <View key={i} style={{ marginBottom: 10 }}>
              <Text style={styles.role}>{exp.role}</Text>
              <Text style={styles.company}>{exp.company}</Text>
              {exp.bullet_points.map((b, j) => (
                <View key={j} style={styles.bullet}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{b}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
        {preservedSections.map((section) => (
          <View key={section.title} style={styles.section} wrap>
            <Text style={styles.label}>{section.title}</Text>
            {section.body.map((line, i) => (
              <Text key={`${section.title}-${i}`} style={styles.bulletText}>{line}</Text>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
