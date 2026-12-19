import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

/*
 * Renders a note's Markdown. Raw HTML is never rendered (react-markdown's default), and unsafe link
 * protocols are stripped. Used by the public note page (server, zero JS) and the admin preview (client).
 * Styles: .note-body in globals.css.
 */

const components: Components = {
  a({ href, children }) {
    const external = href?.startsWith("http");
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  img({ src, alt }) {
    if (typeof src !== "string") return null;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} loading="lazy" decoding="async" />;
  },
  table({ children }) {
    return (
      <div className="note-table">
        <table>{children}</table>
      </div>
    );
  },
};

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="note-body" dir="auto">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[[rehypeHighlight, { detect: false }]]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
