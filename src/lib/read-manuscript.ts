/* Turns a dropped file into chapter text, in the browser. The file itself is never uploaded. */
export async function readManuscript(file: File): Promise<{ title: string; body: string }> {
  const kind = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (file.size > 20 * 1024 * 1024) throw new Error("This file is over 20 MB. Remove its pictures and try again.");
  const name = file.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ").trim();
  if (kind === "txt" || kind === "md") {
    const text = (await file.text()).replace(/^\uFEFF/, "").replace(/\r/g, "");
    const head = text.match(/^\s*#\s+(.+)\n/);
    let body = (head ? text.replace(head[0], "") : text).trim();
    // Plain text often has one line per paragraph and no empty lines.
    if (kind === "txt" && !/\n\s*\n/.test(body)) body = body.replace(/\n/g, "\n\n");
    return { title: head?.[1].trim() ?? name, body };
  }
  if (kind !== "docx") throw new Error("Use a Word file (.docx), .txt or .md. For Google Docs or an old .doc, download or save it as .docx first.");
  const { convertToHtml } = await import("mammoth");
  const { value } = await convertToHtml({ arrayBuffer: await file.arrayBuffer() }).catch(() => {
    throw new Error("This Word file couldn't be read. Open it, save it again as .docx and retry.");
  });
  const doc = new DOMParser().parseFromString(value, "text/html");
  const inline = (n: Node): string => {
    if (n.nodeType === 3) return n.textContent ?? "";
    const tag = n.nodeName;
    if (tag === "BR") return "\n";
    if (tag === "IMG") return "";
    const t = [...n.childNodes].map(inline).join("");
    const mark = tag === "STRONG" ? "**" : tag === "EM" ? "_" : "";
    return mark && t.trim() ? t.replace(/^(\s*)([\s\S]*?)(\s*)$/, `$1${mark}$2${mark}$3`) : t;
  };
  let title = "";
  const parts: string[] = [];
  doc.body.querySelectorAll("h1,h2,h3,h4,p,li").forEach((e) => {
    if (e.parentElement?.closest("li")) return;
    const t = inline(e).trim();
    if (!t) return;
    if (!title && !parts.length && /^H\d$/.test(e.tagName)) title = t.replace(/\*\*|_/g, "");
    else parts.push(/^H\d$/.test(e.tagName) && !t.startsWith("**") ? `**${t}**` : t);
  });
  return { title: title || name, body: parts.join("\n\n") };
}
