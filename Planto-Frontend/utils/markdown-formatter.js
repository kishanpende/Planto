import { Text, View } from "react-native"

// Parse markdown text and return React Native components
export const parseMarkdown = (text, styles = {}) => {
  if (!text) return null

  // Split text into paragraphs
  const paragraphs = text.split(/\n\n+/)

  return paragraphs.map((paragraph, index) => {
    // Check for headers
    const h1Match = paragraph.match(/^# (.+)$/m)
    const h2Match = paragraph.match(/^## (.+)$/m)
    const h3Match = paragraph.match(/^### (.+)$/m)

    if (h1Match) {
      return (
        <Text key={`h1-${index}`} style={styles.h1 || { fontSize: 24, fontWeight: "bold", marginVertical: 10 }}>
          {h1Match[1]}
        </Text>
      )
    }

    if (h2Match) {
      return (
        <Text key={`h2-${index}`} style={styles.h2 || { fontSize: 20, fontWeight: "bold", marginVertical: 8 }}>
          {h2Match[1]}
        </Text>
      )
    }

    if (h3Match) {
      return (
        <Text key={`h3-${index}`} style={styles.h3 || { fontSize: 18, fontWeight: "bold", marginVertical: 6 }}>
          {h3Match[1]}
        </Text>
      )
    }

    // Check for bullet points
    if (paragraph.match(/^[-*] /m)) {
      const bulletPoints = paragraph.split(/\n/).filter((line) => line.match(/^[-*] /))

      return (
        <View key={`list-${index}`}>
          {bulletPoints.map((point, pointIndex) => {
            const bulletText = point.replace(/^[-*] /, "")
            return (
              <View
                key={`bullet-${pointIndex}`}
                style={styles.bulletContainer || { flexDirection: "row", marginBottom: 8 }}
              >
                <Text style={styles.bullet || { fontSize: 16, marginRight: 8 }}>•</Text>
                <Text style={[styles.text, styles.bulletText || { flex: 1 }]}>
                  {parseBoldItalic(bulletText, styles)}
                </Text>
              </View>
            )
          })}
        </View>
      )
    }

    // Check for numbered lists
    if (paragraph.match(/^\d+\. /m)) {
      const numberedPoints = paragraph.split(/\n/).filter((line) => line.match(/^\d+\. /))

      return (
        <View key={`numbered-list-${index}`}>
          {numberedPoints.map((point, pointIndex) => {
            const match = point.match(/^(\d+)\. (.*)/)
            if (match) {
              const [, number, text] = match
              return (
                <View
                  key={`numbered-${pointIndex}`}
                  style={styles.bulletContainer || { flexDirection: "row", marginBottom: 8 }}
                >
                  <Text style={styles.bullet || { fontSize: 16, marginRight: 8, minWidth: 20 }}>{number}.</Text>
                  <Text style={[styles.text, styles.bulletText || { flex: 1 }]}>{parseBoldItalic(text, styles)}</Text>
                </View>
              )
            }
            return null
          })}
        </View>
      )
    }

    // Regular paragraph
    return (
      <Text key={`p-${index}`} style={[styles.text, styles.paragraph || { marginBottom: 12 }]}>
        {parseBoldItalic(paragraph, styles)}
      </Text>
    )
  })
}

// Parse bold and italic text
const parseBoldItalic = (text, styles = {}) => {
  if (!text) return null

  // Split by bold markers
  const boldSplit = text.split(/\*\*|__/)

  if (boldSplit.length === 1) {
    // No bold text, return plain text
    return text
  }

  // Process bold and regular text
  const result = []
  let isBold = false

  boldSplit.forEach((part, index) => {
    if (part) {
      if (isBold) {
        result.push(
          <Text key={`bold-${index}`} style={styles.bold || { fontWeight: "bold" }}>
            {part}
          </Text>,
        )
      } else {
        result.push(part)
      }
    }
    isBold = !isBold
  })

  return result
}

export default {
  parseMarkdown,
}
