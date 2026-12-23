import type { ReactNode } from "react";
import {
  Document,
  Link,
  Page,
  pdf,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type { JSONContent } from "@tiptap/react";
import { pdfSafe } from "../utils/pdf-text";

/**
 * Turns the editor document (Tiptap JSON) into react-pdf elements: headings, paragraphs with marks,
 * lists, quotes, code, and rules. Add a case to `block` when the editor gets a new node type.
 */

const styles = StyleSheet.create({
  page: {
    padding: 48,
    paddingBottom: 60,
    fontFamily: "Helvetica",
    fontSize: 10.5,
    color: "#1f1f1f",
  },
  // Not on the page: react-pdf re-applies an inherited `lineHeight` to the page number and pushes it off the page.
  // `lineHeight` is worked out from the `fontSize` in the same style, so keep both here.
  body: { fontSize: 10.5, lineHeight: 1.5 },
  pageNumber: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    textAlign: "right",
    fontSize: 8,
    color: "#737373",
  },
  // No `lineHeight` on text that holds nested text: react-pdf would multiply it. `body` sets it once.
  p: { marginBottom: 5 },
  h1: {
    fontSize: 20,
    lineHeight: 1.25,
    fontFamily: "Helvetica-Bold",
    marginTop: 10,
    marginBottom: 5,
  },
  h2: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    marginTop: 10,
    marginBottom: 5,
  },
  h3: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    marginTop: 9,
    marginBottom: 4,
  },
  listItem: { flexDirection: "row", marginBottom: 2 },
  marker: { width: 22, textAlign: "right", paddingRight: 5, color: "#525252" },
  done: { color: "#737373", textDecoration: "line-through" },
  list: { marginBottom: 5 },
  nested: { marginTop: 2, marginLeft: 6 },
  quote: {
    borderLeft: "2 solid #d4d4d4",
    paddingLeft: 9,
    marginBottom: 5,
    color: "#525252",
  },
  code: {
    backgroundColor: "#f5f5f5",
    padding: 7,
    marginBottom: 5,
    fontFamily: "Courier",
    fontSize: 9,
  },
  rule: { borderBottom: "0.75 solid #d4d4d4", marginVertical: 8 },
});

const HIGHLIGHTS: Record<string, string> = {
  yellow: "#fef08a",
  green: "#bbf7d0",
  blue: "#bfdbfe",
  pink: "#fbcfe8",
  purple: "#e9d5ff",
};

type Align = "left" | "center" | "right" | "justify";

function align(node: JSONContent): { textAlign?: Align } {
  const value = node.attrs?.textAlign as string | null | undefined;
  return value === "center" || value === "right" || value === "justify"
    ? { textAlign: value }
    : {};
}

function isEmptyParagraph(node: JSONContent) {
  return node.type === "paragraph" && !(node.content ?? []).length;
}

function markStyle(marks: NonNullable<JSONContent["marks"]>) {
  const has = (type: string) => marks.some((mark) => mark.type === type);
  const bold = has("bold");
  const italic = has("italic");
  const decoration = [
    has("underline") || has("link") ? "underline" : "",
    has("strike") ? "line-through" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const highlight = marks.find((mark) => mark.type === "highlight");
  const color = String(highlight?.attrs?.color ?? "");
  const background = highlight
    ? (Object.entries(HIGHLIGHTS).find(([name]) => color.includes(name))?.[1] ??
      "#fef08a")
    : has("code")
      ? "#f0f0f0"
      : undefined;
  // The family is only set by a mark; plain text inherits it (bold headings and table headers).
  const family = has("code")
    ? "Courier"
    : bold && italic
      ? "Helvetica-BoldOblique"
      : bold
        ? "Helvetica-Bold"
        : italic
          ? "Helvetica-Oblique"
          : undefined;
  return {
    ...(family ? { fontFamily: family } : {}),
    ...(decoration ? { textDecoration: decoration as "underline" } : {}),
    ...(background ? { backgroundColor: background } : {}),
    ...(has("link") ? { color: "#1d4ed8" } : {}),
  };
}

function inline(nodes: JSONContent[] | undefined): ReactNode[] {
  return (nodes ?? []).map((node, index) => {
    if (node.type === "hardBreak") return <Text key={index}>{"\n"}</Text>;
    const text = pdfSafe(node.text ?? "");
    const marks = node.marks ?? [];
    const link = marks.find((mark) => mark.type === "link");
    return link && typeof link.attrs?.href === "string" ? (
      <Link key={index} src={link.attrs.href} style={{ color: "#1d4ed8" }}>
        <Text style={markStyle(marks)}>{text}</Text>
      </Link>
    ) : (
      <Text key={index} style={markStyle(marks)}>
        {text}
      </Text>
    );
  });
}

function list(node: JSONContent, nested: boolean, key: number): ReactNode {
  const items = node.content ?? [];
  return (
    <View key={key} style={nested ? styles.nested : styles.list}>
      {items.map((item, index) => {
        const marker =
          node.type === "orderedList"
            ? `${Number(node.attrs?.start ?? 1) + index}.`
            : node.type === "taskList"
              ? item.attrs?.checked
                ? "[x]"
                : "[ ]"
              : "•";
        return (
          <View key={index} style={styles.listItem}>
            <Text style={styles.marker}>{marker}</Text>
            <View style={{ flex: 1 }}>
              {(item.content ?? []).map((child, childIndex) =>
                child.type === "paragraph" ? (
                  <Text
                    key={childIndex}
                    style={[
                      align(child),
                      item.attrs?.checked ? styles.done : {},
                    ]}
                  >
                    {inline(child.content)}
                  </Text>
                ) : (
                  block(child, childIndex, true)
                ),
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function block(node: JSONContent, key: number, nested = false): ReactNode {
  switch (node.type) {
    case "paragraph":
      return isEmptyParagraph(node) ? null : (
        <Text key={key} style={[styles.p, align(node)]}>
          {inline(node.content)}
        </Text>
      );
    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      return (
        <Text
          key={key}
          minPresenceAhead={36}
          style={[
            level === 1 ? styles.h1 : level === 2 ? styles.h2 : styles.h3,
            align(node),
          ]}
        >
          {inline(node.content)}
        </Text>
      );
    }
    case "bulletList":
    case "orderedList":
    case "taskList":
      return list(node, nested, key);
    case "blockquote":
      return (
        <View key={key} style={styles.quote}>
          {(node.content ?? []).map((child, index) =>
            block(child, index, true),
          )}
        </View>
      );
    case "codeBlock":
      return (
        <View key={key} style={styles.code}>
          <Text>
            {pdfSafe(
              (node.content ?? []).map((child) => child.text ?? "").join(""),
            )
              // react-pdf trims plain spaces at the start of a line.
              .replaceAll("\t", "  ")
              .replace(/^ +/gm, (spaces) => "\u00a0".repeat(spaces.length))}
          </Text>
        </View>
      );
    case "horizontalRule":
      return <View key={key} style={styles.rule} />;
    default:
      return null;
  }
}

/** An A4 PDF of the document. Import this module lazily: react-pdf is large. */
export function createRichTextPdf(title: string, content: JSONContent) {
  return pdf(
    <Document title={title}>
      <Page size="A4" style={styles.page}>
        <View style={styles.body}>
          {(content.content ?? []).map((node, index) => block(node, index))}
        </View>
        <View fixed style={styles.pageNumber}>
          <Text
            render={({ pageNumber, totalPages }) =>
              `${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>,
  ).toBlob();
}
