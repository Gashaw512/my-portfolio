import React from "react";

export function slugifyHeading(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function extractHeadings(markdown) {
  const counts = {};
  let inFence = false;
  return String(markdown || "").split(/\r?\n/).reduce((headings, line) => {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      return headings;
    }
    if (inFence) return headings;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (match) {
      const title = match[2].replace(/\*\*/g, "").replace(/\*/g, "").replace(/`/g, "");
      const baseId = slugifyHeading(title) || "section";
      counts[baseId] = (counts[baseId] || 0) + 1;
      const id = counts[baseId] === 1 ? baseId : `${baseId}-${counts[baseId]}`;
      headings.push({ level: match[1].length, title, id });
    }
    return headings;
  }, []);
}

function safeHref(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function inlineParts(source) {
  const pattern = /(~~[^~]+~~|\*\*[^*]+\*\*|\*[^*]+\*|\`[^`]+\`|!?\[[^\]]*\]\([^\s)]+(?:\s+["'][^"']*["'])?\))/g;
  const pieces = [];
  let last = 0;
  let match;
  while ((match = pattern.exec(source))) {
    if (match.index > last) pieces.push(source.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`")) {
      pieces.push(<code key={match.index}>{token.slice(1, -1)}</code>);
    } else if (token.startsWith("~~")) {
      pieces.push(<del key={match.index}>{token.slice(2, -2)}</del>);
    } else if (token.startsWith("**")) {
      pieces.push(<strong key={match.index}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("*")) {
      pieces.push(<em key={match.index}>{token.slice(1, -1)}</em>);
    } else {
      const image = token.startsWith("!");
      const inner = token.slice(image ? 2 : 1, -1);
      const split = inner.indexOf("](");
      const label = inner.slice(0, split);
      const destination = inner.slice(split + 2).replace(/\s+["'][^"']*["']$/, "");
      const href = safeHref(destination);
      if (!href) pieces.push(label);
      else if (image) pieces.push(<img key={match.index} src={href} alt={label} loading="lazy" decoding="async" />);
      else pieces.push(<a key={match.index} href={href} target="_blank" rel="noopener noreferrer">{label}</a>);
    }
    last = pattern.lastIndex;
  }
  if (last < source.length) pieces.push(source.slice(last));
  return pieces;
}

function isTableDivider(line) {
  return /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}
function cells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

export default function MarkdownRenderer({ content = "" }) {
  const lines = String(content).replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  const headingCounts = {};
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index += 1; continue; }

    const fence = /^\s*```([\w+-]*)\s*$/.exec(line);
    if (fence) {
      const language = fence[1];
      index += 1;
      const code = [];
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) code.push(lines[index++]);
      if (index < lines.length) index += 1;
      blocks.push(<pre key={blocks.length}><code className={language ? `language-${language}` : undefined}>{code.join("\n")}</code></pre>);
      continue;
    }

    const imageOnly = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)(?:\s+["']([^"']*)["'])?\)\s*$/.exec(line);
    if (imageOnly) {
      const href = safeHref(imageOnly[2]);
      if (href) {
        blocks.push(<figure className="markdown-figure" key={blocks.length}><img src={href} alt={imageOnly[1]} loading="lazy" decoding="async" />{imageOnly[3] && <figcaption>{imageOnly[3]}</figcaption>}</figure>);
      } else {
        blocks.push(<p key={blocks.length}>{imageOnly[1]}</p>);
      }
      index += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const Tag = `h${level}`;
      const title = heading[2];
      const baseId = slugifyHeading(title) || "section";
      headingCounts[baseId] = (headingCounts[baseId] || 0) + 1;
      const id = headingCounts[baseId] === 1 ? baseId : `${baseId}-${headingCounts[baseId]}`;
      blocks.push(<Tag id={id} key={blocks.length}>{inlineParts(title)}</Tag>);
      index += 1;
      continue;
    }

    if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      blocks.push(<hr key={blocks.length} />);
      index += 1;
      continue;
    }

    if (index + 1 < lines.length && line.includes("|") && isTableDivider(lines[index + 1])) {
      const headers = cells(line);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) rows.push(cells(lines[index++]));
      blocks.push(<div className="markdown-table-wrap" key={blocks.length}><table><thead><tr>{headers.map((cell, i) => <th key={i}>{inlineParts(cell)}</th>)}</tr></thead><tbody>{rows.map((row, ri) => <tr key={ri}>{headers.map((_, ci) => <td key={ci}>{inlineParts(row[ci] || "")}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) quote.push(lines[index++].replace(/^\s*>\s?/, ""));
      blocks.push(<blockquote key={blocks.length}><p>{inlineParts(quote.join(" "))}</p></blockquote>);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const Tag = ordered ? "ol" : "ul";
      const items = [];
      const matcher = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*+]\s+/;
      while (index < lines.length && matcher.test(lines[index])) items.push(lines[index++].replace(matcher, ""));
      blocks.push(<Tag key={blocks.length}>{items.map((item, i) => <li key={i}>{inlineParts(item)}</li>)}</Tag>);
      continue;
    }

    const paragraph = [line.trim()];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^(#{1,3}\s|\s*```|\s*>|\s*[-*+]\s+|\s*\d+[.)]\s+)/.test(lines[index])) {
      paragraph.push(lines[index++].trim());
    }
    blocks.push(<p key={blocks.length}>{inlineParts(paragraph.join(" "))}</p>);
  }
  return <div className="markdown-content">{blocks}</div>;
}
