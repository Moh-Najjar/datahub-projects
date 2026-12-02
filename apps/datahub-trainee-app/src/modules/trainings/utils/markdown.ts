/*
 * A small, SAFE reader for lesson text. Authors write plain text; a light Markdown subset adds structure:
 *   # / ## / ### headings · paragraphs · - / * bullet and 1. numbered lists · > quotes · > [!NOTE|TIP|IMPORTANT|WARNING]
 *   callouts · ``` fenced code (with a language) · --- rule · ![alt](url) images · **bold** *italic* `code` [text](url).
 * It produces a typed tree — never HTML — so nothing the author writes can inject markup or scripts. Plain text stays
 * plain: a single line break inside a paragraph is kept as a line break, and no headings are ever invented.
 */

export type Inline =
  | { kind: 'text'; text: string }
  | { kind: 'break' }
  | { kind: 'bold'; children: Inline[] }
  | { kind: 'italic'; children: Inline[] }
  | { kind: 'code'; text: string }
  | { kind: 'link'; url: string; children: Inline[] };

export type CalloutKind = 'note' | 'tip' | 'important' | 'warning';

export type Block =
  | { kind: 'heading'; level: 2 | 3 | 4; children: Inline[] }
  | { kind: 'paragraph'; children: Inline[] }
  | { kind: 'list'; ordered: boolean; items: Inline[][] }
  | { kind: 'quote'; children: Block[] }
  | { kind: 'callout'; callout: CalloutKind; children: Block[] }
  | { kind: 'code'; language: string | null; code: string }
  | { kind: 'image'; alt: string; url: string }
  | { kind: 'rule' };

const CALLOUTS: Record<string, CalloutKind> = { NOTE: 'note', INFO: 'note', TIP: 'tip', IMPORTANT: 'important', WARNING: 'warning', CAUTION: 'warning' };

/** `[text](url)`, `![alt](url)`, `**b**`, `*i*`/`_i_`, `` `c` `` — anything else is literal text. Never nests links. */
export function parseInline(source: string, insideLink = false): Inline[] {
  const out: Inline[] = [];
  let buffer = '';
  const flush = () => {
    if (buffer) out.push({ kind: 'text', text: buffer });
    buffer = '';
  };
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    let m: RegExpMatchArray | null;
    if (rest[0] === '\n') {
      flush();
      out.push({ kind: 'break' });
      i += 1;
    } else if (rest[0] === '`' && (m = rest.match(/^`([^`\n]+)`/))) {
      flush();
      out.push({ kind: 'code', text: m[1]! });
      i += m[0].length;
    } else if (!insideLink && rest[0] === '[' && (m = rest.match(/^\[([^\]\n]+)\]\(([^)\s]+)\)/))) {
      flush();
      out.push({ kind: 'link', url: m[2]!, children: parseInline(m[1]!, true) });
      i += m[0].length;
    } else if (rest.startsWith('**') && (m = rest.match(/^\*\*([^*\n]+)\*\*/))) {
      flush();
      out.push({ kind: 'bold', children: parseInline(m[1]!, insideLink) });
      i += m[0].length;
    } else if ((rest[0] === '*' || rest[0] === '_') && (m = rest.match(rest[0] === '*' ? /^\*([^*\s][^*\n]*)\*/ : /^_([^_\s][^_\n]*)_/)) && (rest[0] === '*' || !/\w/.test(source[i - 1] ?? ''))) {
      flush();
      out.push({ kind: 'italic', children: parseInline(m[1]!, insideLink) });
      i += m[0].length;
    } else {
      buffer += rest[0];
      i += 1;
    }
  }
  flush();
  return out;
}

const FENCE = /^\s*```\s*([\w+#.-]*)\s*$/;
const HEADING = /^(#{1,4})\s+(.+?)\s*#*\s*$/;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;
const IMAGE = /^\s*!\[([^\]\n]*)\]\(([^)\s]+)\)\s*$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;

function startsBlock(line: string): boolean {
  return FENCE.test(line) || HEADING.test(line) || BULLET.test(line) || NUMBERED.test(line) || IMAGE.test(line) || /^\s*>/.test(line) || RULE.test(line);
}

export function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const fence = line.match(FENCE);
    if (fence) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i]!)) code.push(lines[i++]!);
      i += 1; // the closing fence (an unclosed fence runs to the end)
      blocks.push({ kind: 'code', language: fence[1] ? fence[1].toLowerCase() : null, code: code.join('\n') });
      continue;
    }
    const heading = line.match(HEADING);
    if (heading) {
      // `#` is the lesson's own title level, so content headings start at h2.
      blocks.push({ kind: 'heading', level: Math.min(4, heading[1]!.length + 1) as 2 | 3 | 4, children: parseInline(heading[2]!) });
      i += 1;
      continue;
    }
    if (RULE.test(line)) {
      blocks.push({ kind: 'rule' });
      i += 1;
      continue;
    }
    const image = line.match(IMAGE);
    if (image) {
      blocks.push({ kind: 'image', alt: image[1]!, url: image[2]! });
      i += 1;
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i]!)) quoted.push(lines[i++]!.replace(/^\s*>\s?/, ''));
      const marker = quoted[0]?.match(/^\[!(\w+)\]\s*$/);
      const callout = marker ? CALLOUTS[marker[1]!.toUpperCase()] : undefined;
      if (callout) blocks.push({ kind: 'callout', callout, children: parseBlocks(quoted.slice(1).join('\n')) });
      else blocks.push({ kind: 'quote', children: parseBlocks(quoted.join('\n')) });
      continue;
    }
    const bullet = BULLET.test(line);
    if (bullet || NUMBERED.test(line)) {
      const pattern = bullet ? BULLET : NUMBERED;
      const items: Inline[][] = [];
      while (i < lines.length && pattern.test(lines[i]!)) {
        let text = lines[i]!.match(pattern)![1]!;
        i += 1;
        // An indented line right after an item continues it.
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]!) && !pattern.test(lines[i]!)) text += `\n${lines[i++]!.trim()}`;
        items.push(parseInline(text));
      }
      blocks.push({ kind: 'list', ordered: !bullet, items });
      continue;
    }
    const paragraph: string[] = [];
    while (i < lines.length && lines[i]!.trim() && (paragraph.length === 0 || !startsBlock(lines[i]!))) paragraph.push(lines[i++]!);
    blocks.push({ kind: 'paragraph', children: parseInline(paragraph.map((l) => l.trim()).join('\n')) });
  }
  return blocks;
}
