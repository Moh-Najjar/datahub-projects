/*
 * A tiny, dependency-free syntax highlighter for lesson code blocks. It splits code into typed tokens (rendered as
 * React text — never HTML) for the language families trainees meet: C-like (JS/TS/Java/C#/C/Go/Rust/PHP…), Python-like
 * (Python/Ruby/shell/YAML), SQL, JSON, and markup/CSS. Unknown languages fall back to strings, numbers and comments.
 */

export type TokenKind = 'comment' | 'string' | 'number' | 'keyword' | 'literal' | 'type' | 'function' | 'tag' | 'attr' | 'plain';
export interface Token {
  kind: TokenKind;
  text: string;
}

type Family = 'c' | 'hash' | 'sql' | 'json' | 'markup' | 'css' | 'plain';

const ALIASES: Record<string, Family> = {
  js: 'c', javascript: 'c', jsx: 'c', ts: 'c', typescript: 'c', tsx: 'c', java: 'c', cs: 'c', csharp: 'c', c: 'c', cpp: 'c', 'c++': 'c', go: 'c', rust: 'c', rs: 'c', php: 'c', kotlin: 'c', swift: 'c', dart: 'c', scala: 'c',
  py: 'hash', python: 'hash', rb: 'hash', ruby: 'hash', sh: 'hash', bash: 'hash', shell: 'hash', zsh: 'hash', yaml: 'hash', yml: 'hash', powershell: 'hash', ps1: 'hash', r: 'hash',
  sql: 'sql', json: 'json', html: 'markup', xml: 'markup', svg: 'markup', css: 'css', scss: 'css', less: 'css',
};

const KEYWORDS = new Set(
  (
    'abstract as async await break case catch class const continue debugger default delete do else enum export extends finally for from function get if implements import in instanceof interface let new of package private protected public readonly return set static super switch this throw try typeof var void while with yield ' +
    'def elif except lambda pass raise global nonlocal and or not is del print fn mut pub use mod impl trait struct match loop func go defer chan range type fi done then echo select where using namespace override virtual sealed record unless end begin module'
  ).split(' '),
);
const LITERALS = new Set(['true', 'false', 'null', 'undefined', 'None', 'True', 'False', 'nil', 'NaN', 'Infinity', 'self']);
const SQL_KEYWORDS = new Set(
  'select from where group by order having join inner left right outer full cross on as and or not in is null like between insert into values update set delete create alter drop table index view database primary key foreign references unique default limit offset union all distinct case when then else end exists count sum avg min max with asc desc'.split(' '),
);

const rules = (parts: [TokenKind, string][]): RegExp => new RegExp(parts.map(([, source]) => `(${source})`).join('|'), 'g');

const C_RULE = rules([
  ['comment', String.raw`\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`],
  ['string', String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|` + '`(?:\\\\.|[^`\\\\])*`?'],
  ['number', String.raw`\b(?:0x[\da-fA-F]+|\d[\d_]*\.?\d*(?:e[+-]?\d+)?)\b`],
  ['keyword', String.raw`[A-Za-z_$][\w$]*`],
]);
const HASH_RULE = rules([
  ['comment', String.raw`#[^\n]*`],
  ['string', String.raw`"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`],
  ['number', String.raw`\b\d[\d_]*\.?\d*\b`],
  ['keyword', String.raw`[A-Za-z_][\w]*`],
]);
const SQL_RULE = rules([
  ['comment', String.raw`--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)`],
  ['string', String.raw`'(?:''|[^'])*'?`],
  ['number', String.raw`\b\d+\.?\d*\b`],
  ['keyword', String.raw`[A-Za-z_][\w]*`],
]);
const JSON_RULE = rules([
  ['attr', String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`],
  ['string', String.raw`"(?:\\.|[^"\\\n])*"?`],
  ['number', String.raw`-?\b\d+\.?\d*(?:e[+-]?\d+)?\b`],
  ['keyword', String.raw`\b(?:true|false|null)\b`],
]);
const MARKUP_RULE = rules([
  ['comment', String.raw`<!--[\s\S]*?(?:-->|$)`],
  ['tag', String.raw`<\/?[A-Za-z][\w:-]*|\/?>`],
  ['string', String.raw`"[^"\n]*"?|'[^'\n]*'?`],
  ['attr', String.raw`[A-Za-z_:][\w:.-]*(?==)`],
]);
const CSS_RULE = rules([
  ['comment', String.raw`\/\*[\s\S]*?(?:\*\/|$)`],
  ['string', String.raw`"[^"\n]*"?|'[^'\n]*'?`],
  ['number', String.raw`#[\da-fA-F]{3,8}\b|-?\b\d+\.?\d*(?:px|rem|em|%|vh|vw|s|ms|deg)?\b`],
  ['attr', String.raw`[-\w]+(?=\s*:)`],
  ['tag', String.raw`[.#]?[A-Za-z_][\w-]*(?=[\s,{:>+~[]|$)`],
]);

const KINDS: Record<string, TokenKind[]> = {
  c: ['comment', 'string', 'number', 'keyword'],
  hash: ['comment', 'string', 'number', 'keyword'],
  sql: ['comment', 'string', 'number', 'keyword'],
  json: ['attr', 'string', 'number', 'keyword'],
  markup: ['comment', 'tag', 'string', 'attr'],
  css: ['comment', 'string', 'number', 'attr', 'tag'],
};

export function familyOf(language: string | null): Family {
  return (language && ALIASES[language.toLowerCase()]) || 'plain';
}

export function highlight(code: string, language: string | null): Token[] {
  const family = familyOf(language);
  if (family === 'plain' || code.length > 50_000) return [{ kind: 'plain', text: code }];
  const regex = { c: C_RULE, hash: HASH_RULE, sql: SQL_RULE, json: JSON_RULE, markup: MARKUP_RULE, css: CSS_RULE }[family];
  const kinds = KINDS[family]!;
  const tokens: Token[] = [];
  let last = 0;
  const push = (kind: TokenKind, text: string) => {
    if (!text) return;
    const previous = tokens[tokens.length - 1];
    if (previous && previous.kind === kind) previous.text += text;
    else tokens.push({ kind, text });
  };
  regex.lastIndex = 0;
  for (let m = regex.exec(code); m; m = regex.exec(code)) {
    if (m[0] === '') {
      regex.lastIndex += 1;
      continue;
    }
    push('plain', code.slice(last, m.index));
    last = m.index + m[0].length;
    let kind = kinds[m.slice(1).findIndex((group) => group !== undefined)]!;
    const word = m[0];
    if (kind === 'keyword' && family !== 'json') {
      if (family === 'sql') kind = SQL_KEYWORDS.has(word.toLowerCase()) ? 'keyword' : 'plain';
      else if (LITERALS.has(word)) kind = 'literal';
      else if (KEYWORDS.has(word)) kind = 'keyword';
      else if (/^[A-Z]/.test(word)) kind = 'type';
      else kind = /^\s*\(/.test(code.slice(last, last + 4)) ? 'function' : 'plain';
    } else if (kind === 'keyword') kind = 'literal';
    push(kind, word);
  }
  push('plain', code.slice(last));
  return tokens;
}
