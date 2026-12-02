import { describe, expect, it } from 'vitest';
import { highlight } from './highlight';
import { parseBlocks, parseInline } from './markdown';
import { videoSourceOf } from './video';

describe('lesson text (markdown subset)', () => {
  it('keeps plain text plain: paragraphs and kept line breaks, no invented headings', () => {
    const blocks = parseBlocks('Welcome! This course runs for six weeks.\n\nWeek 1–2: SQL.\nWeek 3–4: modeling.');
    expect(blocks.map((b) => b.kind)).toEqual(['paragraph', 'paragraph']);
    expect(blocks[1]).toMatchObject({ children: [{ kind: 'text', text: 'Week 1–2: SQL.' }, { kind: 'break' }, { kind: 'text', text: 'Week 3–4: modeling.' }] });
  });

  it('reads headings, lists, quotes, callouts, rules and fenced code', () => {
    const blocks = parseBlocks(['# Setup', '## Steps', '- one', '- two', '', '1. first', '2) second', '', '> quoted', '', '> [!IMPORTANT]', '> Back up first.', '', '---', '', '```ts', 'const a = 1;', '', 'a++;', '```'].join('\n'));
    expect(blocks.map((b) => b.kind)).toEqual(['heading', 'heading', 'list', 'list', 'quote', 'callout', 'rule', 'code']);
    expect(blocks[0]).toMatchObject({ level: 2 });
    expect(blocks[1]).toMatchObject({ level: 3 });
    expect(blocks[2]).toMatchObject({ ordered: false });
    expect(blocks[3]).toMatchObject({ ordered: true });
    expect(blocks[5]).toMatchObject({ callout: 'important' });
    expect(blocks[7]).toEqual({ kind: 'code', language: 'ts', code: 'const a = 1;\n\na++;' });
  });

  it('does not interpret markup inside code and treats an unclosed fence as code to the end', () => {
    expect(parseBlocks('```\n# not a heading\n- not a list')).toEqual([{ kind: 'code', language: null, code: '# not a heading\n- not a list' }]);
  });

  it('parses inline formatting and never produces HTML', () => {
    const inline = parseInline('A **bold**, *italic*, `code` and [a link](https://example.test) <script>alert(1)</script>');
    expect(inline.map((n) => n.kind)).toEqual(['text', 'bold', 'text', 'italic', 'text', 'code', 'text', 'link', 'text']);
    expect(inline.at(-1)).toEqual({ kind: 'text', text: ' <script>alert(1)</script>' });
    expect(JSON.stringify(inline)).not.toMatch(/<\/?(a|b|i|code)[ >]/);
  });
});

describe('code highlighting', () => {
  const kinds = (code: string, language: string | null) => highlight(code, language).filter((t) => t.kind !== 'plain').map((t) => `${t.kind}:${t.text}`);

  it('colours keywords, strings, numbers and comments, and keeps every character', () => {
    const code = "const total = add(1, 'two'); // sum";
    expect(kinds(code, 'ts')).toEqual(['keyword:const', 'function:add', 'number:1', "string:'two'", 'comment:// sum']);
    expect(highlight(code, 'ts').map((t) => t.text).join('')).toBe(code);
  });

  it('knows Python, SQL, JSON and markup, and leaves unknown languages plain', () => {
    expect(kinds('def f(x): # c', 'python')).toEqual(['keyword:def', 'function:f', 'comment:# c']);
    expect(kinds('SELECT name FROM users', 'sql')).toEqual(['keyword:SELECT', 'keyword:FROM']);
    expect(kinds('{"a": 1, "b": true}', 'json')).toEqual(['attr:"a"', 'number:1', 'attr:"b"', 'literal:true']);
    expect(kinds('<div class="x">', 'html')).toEqual(['tag:<div', 'attr:class', 'string:"x"', 'tag:>']);
    expect(highlight('whatever 1 "x"', 'brainfuck')).toEqual([{ kind: 'plain', text: 'whatever 1 "x"' }]);
  });
});

describe('video links', () => {
  it('embeds YouTube and Vimeo from a validated id on a fixed host', () => {
    expect(videoSourceOf('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual({ kind: 'embed', provider: 'youtube', src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ' });
    expect(videoSourceOf('https://youtu.be/dQw4w9WgXcQ?t=5')).toMatchObject({ provider: 'youtube' });
    expect(videoSourceOf('https://vimeo.com/123456789')).toEqual({ kind: 'embed', provider: 'vimeo', src: 'https://player.vimeo.com/video/123456789' });
  });

  it('plays direct video files and refuses everything else', () => {
    expect(videoSourceOf('https://cdn.example.test/lesson.mp4')).toEqual({ kind: 'file', src: 'https://cdn.example.test/lesson.mp4' });
    expect(videoSourceOf('https://example.test/article')).toBeNull();
    expect(videoSourceOf('https://evil.test/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(videoSourceOf('https://www.youtube.com/watch?v=short')).toBeNull();
    expect(videoSourceOf('https://notyoutube.com/embed/dQw4w9WgXcQ')).toBeNull();
  });
});
