import React, { useMemo, useState } from 'react';
import {
  Folder,
  FolderOpen,
  File,
  FileCode2,
  Code,
  Hash,
  Braces,
  FileText,
  Terminal,
  Settings,
  Database,
  GitBranch,
  Package,
  Image as ImageIcon,
  Lock,
  Code2,
  ChevronDown,
  Loader2,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';

/* ==========================================================================
   Syntax highlighting
   --------------------------------------------------------------------------
   A tiny, dependency-free tokenizer. It emits spans with `tok-*` classes;
   the colours live in syntax-theme.css so they follow your site tokens and
   the light/dark switch. It is not a full parser — it aims to look right
   for typical project files, and falls back to plain text for anything it
   doesn't know.
   ========================================================================== */

const MAX_HIGHLIGHT_CHARS = 100000; // bigger files (e.g. lockfiles) render as plain text

const words = (s) => new Set(s.split(/\s+/).filter(Boolean));

const EXT_TO_LANG = {
  js: 'js', jsx: 'js', mjs: 'ts', cjs: 'ts', ts: 'ts', tsx: 'tsx',
  json: 'json', jsonc: 'json',
  css: 'css', scss: 'css', sass: 'css', less: 'css',
  html: 'markup', htm: 'markup', xml: 'markup', svg: 'markup',
  vue: 'markup', svelte: 'markup', astro: 'markup',
  py: 'py',
  yml: 'hash', yaml: 'hash', toml: 'hash', ini: 'hash', cfg: 'hash', conf: 'hash', env: 'hash',
  sh: 'hash', bash: 'hash', zsh: 'hash', fish: 'hash', ps1: 'hash', rb: 'hash',
  go: 'clike', rs: 'clike', java: 'clike', kt: 'clike', kts: 'clike', c: 'clike', h: 'clike',
  cc: 'clike', cpp: 'clike', hpp: 'clike', cs: 'clike', php: 'clike', swift: 'clike',
};

function getLang(path = '') {
  const name = path.split('/').pop().toLowerCase();
  if (['dockerfile', 'makefile', 'procfile'].includes(name)) return 'hash';
  if (name.startsWith('.env')) return 'hash';
  if (name.startsWith('.') && !name.slice(1).includes('.')) return 'hash';
  const ext = name.includes('.') ? name.split('.').pop() : '';
  return EXT_TO_LANG[ext] || 'plain';
}

/* ---------- word lists ---------- */

const JS_KEYWORDS = words(`
  as async await break case catch class const continue debugger default delete do else enum
  export extends finally for from function get if implements import in instanceof interface let
  new of package private protected public readonly return set static switch throw try type
  typeof var void while with yield abstract declare namespace satisfies keyof
`);
const PY_KEYWORDS = words(`
  and as assert async await break class continue def del elif else except finally for from
  global if import in is lambda nonlocal not or pass raise return try while with yield
`);
const CLIKE_KEYWORDS = words(`
  abstract as async await break case catch class const continue default defer do else enum
  export extends final finally fn for func function if impl import in interface let loop match
  mod mut namespace new override package private protected pub public return static struct
  switch throw trait try type typedef typeof unsafe use using var virtual void while yield
`);

// Words that are only keywords when followed by something keyword-like (`type Foo`, `from 'x'`),
// so `entry.type` or `{ type: 'tree' }` don't light up.
const CONTEXTUAL = words('as from of type get set readonly declare namespace satisfies keyof abstract');

const JS_CONSTANTS = words('true false null undefined NaN Infinity');
const PY_CONSTANTS = words('True False None');
const CLIKE_CONSTANTS = words('true false null nil NULL None');

const JS_BUILTINS = words(`
  this super console window document navigator localStorage sessionStorage globalThis process
  module exports require Math JSON Object Array Promise Set Map WeakMap WeakSet String Number
  Boolean Date Error RegExp Symbol Intl URL
`);
const PY_BUILTINS = words('self cls');
const CLIKE_BUILTINS = words('this self super');

const TYPE_WORDS = words(`
  string number boolean any unknown never object bigint symbol int float double char bool byte
  long short u8 u16 u32 u64 usize i8 i16 i32 i64 isize f32 f64 str
`);
const NONE = new Set();

const CLASS_INTRO = words('class extends implements new interface enum instanceof');
const DECL_INTRO = words('const let var val');
const FUNC_INTRO = words('function def fn func');

// Tokens after which a `<` starts JSX rather than being a comparison / generic.
const JSX_PREV = words('( { [ , = : ? && || ?? => return ! ;');
JSX_PREV.add('');

/* ---------- regexes (all sticky) ---------- */

const C_COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y;
const HASH_COMMENT = /#[^\n]*/y;
const STR_C = /"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\[\s\S])*`?/y;
const STR_PY = /[fFrRbBuU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)/y;

const R = {
  ws: /\s+/y,
  ident: /[A-Za-z_$][\w$]*/y,
  number: /0[xX][\da-fA-F_]+n?|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.\d[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?/y,
  operator: /=>|\.\.\.|\?\?=?|\?\.(?!\d)|&&=?|\|\|=?|[!=]==|[<>!=]=|\+\+|--|<<=?|>>>?=?|\*\*=?|[+\-*/%&|^]=?|[~!?:=<>]/y,
  punct: /[()\[\];,.]/y,
  decorator: /@[A-Za-z_][\w.]*/y,
  fnAssign: /\s*=\s*(?:async\s*)?(?:function\b|\([^()]*\)\s*=>|[\w$]+\s*=>)/y,
  jsxOpen: /<(?=[A-Za-z>])([A-Za-z][\w.]*)?/y,
  jsxClose: /(<\/)([A-Za-z][\w.]*)?(\s*>)/y,
  jsxText: /[^<{]+/y,
  jsxAttr: /[\w:.-]+/y,
};

const SCRIPT = {
  js: {
    keywords: JS_KEYWORDS, constants: JS_CONSTANTS, builtins: JS_BUILTINS, types: NONE,
    comment: C_COMMENT, string: STR_C, jsx: true, decorators: false,
  },
  ts: {
    keywords: JS_KEYWORDS, constants: JS_CONSTANTS, builtins: JS_BUILTINS, types: TYPE_WORDS,
    comment: C_COMMENT, string: STR_C, jsx: false, decorators: true,
  },
  tsx: {
    keywords: JS_KEYWORDS, constants: JS_CONSTANTS, builtins: JS_BUILTINS, types: TYPE_WORDS,
    comment: C_COMMENT, string: STR_C, jsx: true, decorators: true,
  },
  py: {
    keywords: PY_KEYWORDS, constants: PY_CONSTANTS, builtins: PY_BUILTINS, types: NONE,
    comment: HASH_COMMENT, string: STR_PY, jsx: false, decorators: true,
  },
  clike: {
    keywords: CLIKE_KEYWORDS, constants: CLIKE_CONSTANTS, builtins: CLIKE_BUILTINS, types: TYPE_WORDS,
    comment: C_COMMENT, string: STR_C, jsx: false, decorators: true,
  },
};

/* ---------- script languages (JS / TS / JSX / Python / C-likes) ---------- */

const tagType = (name) => (/^[A-Z]/.test(name) || name.includes('.') ? 'class' : 'tag');

function classifyIdent(word, prev, next, isFnAssign, cfg) {
  // obj.prop / obj.method()
  if (prev === '.' || prev === '?.') return next === '(' ? 'function' : 'property';

  if (cfg.constants.has(word)) return 'constant';
  if (cfg.keywords.has(word) && (!CONTEXTUAL.has(word) || /[A-Za-z_$'"`{*[]/.test(next))) return 'keyword';

  if (FUNC_INTRO.has(prev)) return 'function';                 // function foo / def foo
  if (CLASS_INTRO.has(prev)) return 'class';                   // class Foo / extends Bar / new Baz
  if (DECL_INTRO.has(prev)) return isFnAssign || next === '(' ? 'function' : 'variable';

  if (cfg.builtins.has(word)) return 'builtin';
  if (next === '(') return 'function';                         // foo(...)
  if (next === ':' && (prev === '{' || prev === ',')) return 'property'; // { key: value }
  if (cfg.types.has(word)) return 'class';
  if (/^[A-Z][A-Z0-9_]+$/.test(word)) return 'constant';       // MAX_SIZE
  if (/^[A-Z]/.test(word)) return 'class';                     // PascalCase: classes, components, types
  return 'variable';
}

function tokenizeScript(code, cfg) {
  const out = [];
  const stack = []; // 'tag' | 'children' | 'brace' — lets JSX and `{ ... }` nest correctly
  const len = code.length;
  let i = 0;
  let prev = ''; // last significant token, used for context

  const emit = (type, text) => out.push([type, text]);
  const exec = (re) => {
    re.lastIndex = i;
    const m = re.exec(code);
    return m && m[0].length ? m : null;
  };

  while (i < len) {
    const mode = stack[stack.length - 1];
    const ch = code[i];
    let m;

    /* ----- JSX: text between tags ----- */
    if (mode === 'children') {
      if ((m = exec(R.jsxText))) { emit('plain', m[0]); i += m[0].length; continue; }
      if (ch === '{') { stack.push('brace'); emit('punct', ch); i++; prev = ''; continue; }
      if ((m = exec(R.jsxClose))) {
        emit('punct', m[1]);
        if (m[2]) emit(tagType(m[2]), m[2]);
        emit('punct', m[3]);
        i += m[0].length; stack.pop(); prev = ')';
        continue;
      }
      if ((m = exec(R.jsxOpen))) {
        emit('punct', '<');
        if (m[1]) emit(tagType(m[1]), m[1]);
        stack.push('tag'); i += m[0].length;
        continue;
      }
      emit('plain', ch); i++;
      continue;
    }

    /* ----- JSX: inside <Tag ...> ----- */
    if (mode === 'tag') {
      if ((m = exec(R.ws))) { emit('plain', m[0]); i += m[0].length; continue; }
      if (code.startsWith('/>', i)) { emit('punct', '/>'); i += 2; stack.pop(); prev = ')'; continue; }
      if (ch === '>') { emit('punct', ch); i++; stack[stack.length - 1] = 'children'; continue; }
      if (ch === '{') { stack.push('brace'); emit('punct', ch); i++; prev = ''; continue; }
      if ((m = exec(cfg.string))) { emit('string', m[0]); i += m[0].length; continue; }
      if ((m = exec(R.jsxAttr))) { emit('attribute', m[0]); i += m[0].length; continue; }
      emit(ch === '=' ? 'operator' : 'plain', ch); i++;
      continue;
    }

    /* ----- regular code ----- */
    if ((m = exec(R.ws))) { emit('plain', m[0]); i += m[0].length; continue; }
    if ((m = exec(cfg.comment))) { emit('comment', m[0]); i += m[0].length; continue; }

    if (cfg.jsx && ch === '<' && JSX_PREV.has(prev) && (m = exec(R.jsxOpen))) {
      emit('punct', '<');
      if (m[1]) emit(tagType(m[1]), m[1]);
      stack.push('tag'); i += m[0].length;
      continue;
    }

    if ((m = exec(cfg.string))) { emit('string', m[0]); i += m[0].length; prev = 'literal'; continue; }

    if (cfg.decorators && ch === '@' && (m = exec(R.decorator))) {
      emit('function', m[0]); i += m[0].length; prev = '@';
      continue;
    }

    if (/\d/.test(ch) || (ch === '.' && /\d/.test(code[i + 1] || ''))) {
      if ((m = exec(R.number))) { emit('number', m[0]); i += m[0].length; prev = 'literal'; continue; }
    }

    if ((m = exec(R.ident))) {
      const word = m[0];
      const end = i + word.length;
      let j = end;
      while (j < len && (code[j] === ' ' || code[j] === '\t')) j++;
      const next = code[j] || '';
      let isFnAssign = false;
      if (DECL_INTRO.has(prev)) {
        R.fnAssign.lastIndex = end;
        isFnAssign = R.fnAssign.test(code);
      }
      emit(classifyIdent(word, prev, next, isFnAssign, cfg), word);
      prev = word; i = end;
      continue;
    }

    if (ch === '{') { stack.push('brace'); emit('punct', ch); i++; prev = ch; continue; }
    if (ch === '}') {
      if (stack[stack.length - 1] === 'brace') stack.pop();
      emit('punct', ch); i++; prev = ch;
      continue;
    }
    if ((m = exec(R.operator))) { emit('operator', m[0]); i += m[0].length; prev = m[0]; continue; }
    if ((m = exec(R.punct))) { emit('punct', m[0]); i += m[0].length; prev = m[0]; continue; }

    emit('plain', ch); i++;
  }
  return out;
}

/* ---------- rule-based languages (JSON / CSS / HTML / YAML & shell) ---------- */
// Each rule is [type, stickyRegex, optionalSplitFn]. First match at a position wins.

const RULES = {
  json: [
    ['comment', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
    ['property', /"(?:[^"\\\n]|\\.)*"(?=\s*:)/y],
    ['string', /"(?:[^"\\\n]|\\.)*"?/y],
    ['number', /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y],
    ['constant', /\b(?:true|false|null)\b/y],
    ['punct', /[{}[\],:]/y],
  ],

  css: [
    ['comment', /\/\*[\s\S]*?(?:\*\/|$)/y],
    ['string', /"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?/y],
    ['keyword', /@[\w-]+/y],                                   // @media, @theme, @apply
    ['variable', /--[\w-]+/y],                                 // custom properties
    ['number', /#[\da-fA-F]{3,8}\b/y],                         // hex colours
    ['constant', /#[A-Za-z_-][\w-]*/y],                        // #id selectors
    ['property', /[\w-]+(?=\s*:(?!:))(?=[^{};]*[;}])/y],       // color: red;
    ['function', /[\w-]+(?=\()/y],                             // var(), rgba()
    ['class', /\.[A-Za-z_-][\w-]*/y],                          // .selector
    ['number', /-?(?:\d+\.?\d*|\.\d+)(?:%|[A-Za-z]+)?/y],
    ['plain', /[\w-]+/y],
    ['punct', /[{}();:,]/y],
  ],

  markup: [
    ['comment', /<!--[\s\S]*?(?:-->|$)/y],
    ['keyword', /<![A-Za-z][^>]*>/y],
    ['tag', /(<\/?)([A-Za-z][\w:.-]*)/y, (m) => [['punct', m[1]], [tagType(m[2]), m[2]]]],
    ['punct', /\/?>/y],
    ['attribute', /([\w:@.-]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'<>]+)/y,
      (m) => [['attribute', m[1]], ['operator', m[2]], ['string', m[3]]]],
    ['constant', /&#?\w+;/y],
  ],

  hash: [
    ['comment', /#[^\n]*/y],
    ['class', /^\[[^\]\n]+\]/ym],                              // [section]
    ['property', /^([ \t]*(?:-[ \t]+)?)([\w./-]+)(?=[ \t]*[:=])/ym,
      (m) => [['plain', m[1]], ['property', m[2]]]],           // key: / KEY=
    ['string', /"(?:[^"\\\n]|\\.)*"?|'[^'\n]*'?/y],
    ['variable', /\$\{?[A-Za-z_]\w*\}?/y],
    ['constant', /\b(?:true|false|null)\b/y],
    ['keyword', /\b(?:if|then|else|elif|fi|for|while|do|done|case|esac|in|function|export|return|local|source)\b/y],
    ['number', /-?\b\d+(?:\.\d+)?\b/y],
    ['plain', /[\w.-]+/y],
  ],
};

function scanRules(code, rules) {
  const out = [];
  const len = code.length;
  let i = 0;
  outer: while (i < len) {
    for (const [type, re, split] of rules) {
      re.lastIndex = i;
      const m = re.exec(code);
      if (m && m[0].length) {
        if (split) out.push(...split(m));
        else out.push([type, m[0]]);
        i += m[0].length;
        continue outer;
      }
    }
    out.push(['plain', code[i]]);
    i++;
  }
  return out;
}

/* ---------- entry point ---------- */

// Merge neighbours so the DOM stays small: whitespace joins the previous token,
// and consecutive tokens of the same type become one span.
function compact(tokens) {
  const out = [];
  for (const [type, text] of tokens) {
    const last = out[out.length - 1];
    if (last && type === 'plain' && !text.trim()) last[1] += text;
    else if (last && last[0] === type) last[1] += text;
    else out.push([type, text]);
  }
  return out;
}

function highlight(code, lang) {
  if (!code || code.length > MAX_HIGHLIGHT_CHARS) return [['plain', code || '']];
  if (SCRIPT[lang]) return compact(tokenizeScript(code, SCRIPT[lang]));
  if (RULES[lang]) return compact(scanRules(code, RULES[lang]));
  return [['plain', code]];
}

function splitTokensByLine(tokens) {
  const lines = [[]];
  for (const [type, text] of tokens) {
    const parts = text.replace(/\r\n?/g, '\n').split('\n');
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) lines.push([]);
      if (parts[i]) lines[lines.length - 1].push([type, parts[i]]);
    }
  }
  return lines;
}

function HighlightedCode({ code, lang }) {
  const lines = useMemo(() => {
    if (!code) return [];
    return splitTokensByLine(highlight(code, lang));
  }, [code, lang]);

  if (!lines.length) return null;

  return (
    <div className="code-lines" role="region" aria-label="Source code">
      {lines.map((lineTokens, lineIdx) => (
        <div key={lineIdx} className="code-line">
          <span className="code-line-num" aria-hidden="true">
            {lineIdx + 1}
          </span>
          <span className="code-line-text">
            {lineTokens.length === 0
              ? '\u00A0'
              : lineTokens.map(([type, text], i) =>
                  type === 'plain' ? text : <span key={i} className={`tok-${type}`}>{text}</span>
                )}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ==========================================================================
   Repo helpers
   ========================================================================== */

// Pulls { owner, repo } out of a github.com URL.
function parseRepo(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== 'github.com') return null;
    const [, owner, repoRaw] = u.pathname.split('/');
    if (!owner || !repoRaw) return null;
    return { owner, repo: repoRaw.replace(/\.git$/, '') };
  } catch {
    return null;
  }
}

// Extensions (and a few bare filenames) that are safe to fetch and render
const TEXT_EXTENSIONS = new Set([
  'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'json', 'jsonc',
  'md', 'mdx', 'txt', 'rst', 'log',
  'css', 'scss', 'sass', 'less',
  'html', 'htm', 'xml', 'svg',
  'yml', 'yaml', 'toml', 'ini', 'cfg', 'conf', 'env',
  'sh', 'bash', 'zsh', 'fish', 'ps1',
  'py', 'rb', 'go', 'rs', 'java', 'kt', 'kts', 'c', 'h', 'cc', 'cpp', 'hpp',
  'cs', 'php', 'swift', 'sql', 'graphql', 'gql', 'vue', 'svelte', 'astro',
  'lock', 'gitignore', 'gitattributes', 'editorconfig',
]);

const TEXT_FILENAMES = new Set([
  'readme', 'license', 'licence', 'dockerfile', 'makefile', 'procfile',
  'changelog', 'contributing', 'notice',
]);

function isTextFile(path) {
  const name = path.split('/').pop().toLowerCase();
  if (TEXT_FILENAMES.has(name)) return true;
  if (name.startsWith('.') && !name.slice(1).includes('.')) return true;
  const ext = name.includes('.') ? name.split('.').pop() : '';
  return TEXT_EXTENSIONS.has(ext);
}

function buildTree(entries) {
  const root = { name: '', type: 'tree', path: '', children: {} };
  for (const entry of entries) {
    const parts = entry.path.split('/');
    let node = root;
    parts.forEach((part, i) => {
      const isLast = i === parts.length - 1;
      if (!node.children[part]) {
        node.children[part] = {
          name: part,
          type: isLast ? entry.type : 'tree',
          path: parts.slice(0, i + 1).join('/'),
          children: {},
        };
      }
      node = node.children[part];
    });
  }
  return root;
}

function sortedChildren(node) {
  return Object.values(node.children).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'tree' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

/* ---------- Standard editor-style inline SVG language icons (zero extra deps) ---------- */

function JsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
      {/* Crisp geometric J + S vector paths matching VS Code Seti JS icon */}
      <path
        d="M9.6 5.5V15.4C9.6 17.6 8.3 18.8 6.1 18.8C4.6 18.8 3.4 18.2 2.6 17.1L4.3 15.6C4.8 16.3 5.3 16.6 6.0 16.6C6.9 16.6 7.3 16.1 7.3 15.1V5.5H9.6Z"
        fill="#E5B80B"
      />
      <path
        d="M21.2 14.9C21.2 17.4 19.2 18.9 16.3 18.9C14.1 18.9 12.4 18.0 11.4 16.5L13.3 15.2C14.0 16.2 15.0 16.8 16.4 16.8C17.8 16.8 18.7 16.2 18.7 15.2C18.7 14.3 18.1 13.8 16.4 13.2L15.4 12.8C13.1 12.0 11.9 10.9 11.9 8.9C11.9 6.6 13.8 5.2 16.4 5.2C18.3 5.2 19.7 5.9 20.7 7.2L18.9 8.5C18.2 7.7 17.4 7.3 16.4 7.3C15.2 7.3 14.4 7.8 14.4 8.7C14.4 9.5 15.0 10.0 16.6 10.6L17.6 11.0C20.0 11.8 21.2 12.9 21.2 14.9Z"
        fill="#E5B80B"
      />
    </svg>
  );
}

function TsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
      <path
        d="M11.6 7.6H7.9V18.6H5.5V7.6H1.8V5.5H11.6V7.6Z"
        fill="#3178C6"
      />
      <path
        d="M22.0 14.9C22.0 17.4 20.0 18.9 17.1 18.9C14.9 18.9 13.2 18.0 12.2 16.5L14.1 15.2C14.8 16.2 15.8 16.8 17.2 16.8C18.6 16.8 19.5 16.2 19.5 15.2C19.5 14.3 18.9 13.8 17.2 13.2L16.2 12.8C13.9 12.0 12.7 10.9 12.7 8.9C12.7 6.6 14.6 5.2 17.2 5.2C19.1 5.2 20.5 5.9 21.5 7.2L19.7 8.5C19.0 7.7 18.2 7.3 17.2 7.3C16.0 7.3 15.2 7.8 15.2 8.7C15.2 9.5 15.8 10.0 17.4 10.6L18.4 11.0C20.8 11.8 22.0 12.9 22.0 14.9Z"
        fill="#3178C6"
      />
    </svg>
  );
}

function ReactIcon({ color = '#61DAFB' }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="2.1" fill={color} />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke={color} strokeWidth="1.5" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke={color} strokeWidth="1.5" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke={color} strokeWidth="1.5" transform="rotate(120 12 12)" />
    </svg>
  );
}

function HtmlIcon() {
  return <Code size={15} strokeWidth={2.2} className="shrink-0 text-[#E34F26]" aria-hidden="true" />;
}

function CssIcon({ color = '#2965F1' }) {
  return <Hash size={15} strokeWidth={2.2} style={{ color }} className="shrink-0" aria-hidden="true" />;
}

function PythonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <path d="M11.9 2C7.4 2 7.7 4 7.7 4v2.1h4.3v.6H6s-3-.3-3 4.3c0 4.6 2.6 4.4 2.6 4.4h1.5v-2.1s-.1-2.6 2.5-2.6h4.3s2.4 0 2.4-2.3V4.5S16.7 2 11.9 2zm-2.4 1.4a.8.8 0 110 1.6.8.8 0 010-1.6z" fill="#3776AB" />
      <path d="M12.1 22c4.5 0 4.2-2 4.2-2v-2.1H12v-.6h6s3 .3 3-4.3c0-4.6-2.6-4.4-2.6-4.4h-1.5v2.1s.1 2.6-2.5 2.6h-4.3s-2.4 0-2.4 2.3v3.9S7.3 22 12.1 22zm2.4-1.4a.8.8 0 110-1.6.8.8 0 010 1.6z" fill="#FFD43B" />
    </svg>
  );
}

function MarkdownIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" stroke="#519ABA" strokeWidth="1.8" />
      <path d="M5.5 15.5v-7l3 3.5 3-3.5v7M16.5 8.5v7m0 0l-2.3-2.3m2.3 2.3l2.3-2.3" stroke="#519ABA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FileIcon({ filename }) {
  const lower = filename.toLowerCase();
  const ext = lower.includes('.') ? lower.split('.').pop() : '';

  if (lower === 'package.json' || lower === 'package-lock.json') {
    return <Package size={15} className="shrink-0 text-[#CB3837]" aria-hidden="true" />;
  }
  if (lower.startsWith('.git')) {
    return <GitBranch size={15} className="shrink-0 text-[#F05032]" aria-hidden="true" />;
  }
  if (['js', 'mjs', 'cjs'].includes(ext)) return <JsIcon />;
  if (ext === 'ts') return <TsIcon />;
  if (ext === 'jsx') return <ReactIcon color="#61DAFB" />;
  if (ext === 'tsx') return <ReactIcon color="#3178C6" />;
  if (ext === 'html' || ext === 'htm') return <HtmlIcon />;
  if (ext === 'css') return <CssIcon />;
  if (['scss', 'sass', 'less'].includes(ext)) return <CssIcon color="#CC6699" />;
  if (ext === 'py') return <PythonIcon />;
  if (ext === 'md' || ext === 'mdx' || lower === 'readme') return <MarkdownIcon />;
  if (ext === 'json' || ext === 'jsonc') {
    return <Braces size={15} className="shrink-0 text-[#E5B94C]" aria-hidden="true" />;
  }
  if (['sh', 'bash', 'zsh', 'fish', 'ps1'].includes(ext) || lower === 'dockerfile' || lower === 'makefile') {
    return <Terminal size={15} className="shrink-0 text-[#4EAA25]" aria-hidden="true" />;
  }
  if (['yml', 'yaml', 'toml', 'ini', 'cfg', 'conf', 'env', 'editorconfig'].includes(ext) || lower.startsWith('.env') || lower.includes('config')) {
    return <Settings size={15} className="shrink-0 text-ink-dim" aria-hidden="true" />;
  }
  if (ext === 'sql' || ext === 'graphql' || ext === 'gql') {
    return <Database size={15} className="shrink-0 text-[#336791]" aria-hidden="true" />;
  }
  if (['svg', 'png', 'jpg', 'jpeg', 'webp', 'ico', 'gif'].includes(ext)) {
    return <ImageIcon size={15} className="shrink-0 text-[#A074C4]" aria-hidden="true" />;
  }
  if (['txt', 'rst'].includes(ext) || ['license', 'changelog'].includes(lower)) {
    return <FileText size={15} className="shrink-0 text-ink-soft" aria-hidden="true" />;
  }
  if (['c', 'h', 'cc', 'cpp', 'hpp', 'cs', 'kt', 'kts', 'swift', 'xml', 'go', 'rs', 'java', 'php', 'rb', 'vue', 'svelte', 'astro'].includes(ext)) {
    return <FileCode2 size={15} className="shrink-0 text-lake" aria-hidden="true" />;
  }
  return <File size={15} className="shrink-0 text-ink-dim" aria-hidden="true" />;
}

function TreeNode({ node, depth, onSelectFile, selectedPath }) {
  const [open, setOpen] = useState(depth === 0);
  const indent = { paddingLeft: `${depth * 14 + 10}px` };

  if (node.type === 'tree') {
    return (
      <div>
        {node.name && (
          <button type="button" className="file-tree-row" style={indent} onClick={() => setOpen((o) => !o)}>
            {open ? <FolderOpen size={14} className="shrink-0 text-ochre" /> : <Folder size={14} className="shrink-0 text-ochre" />}
            <span className="truncate">{node.name}</span>
          </button>
        )}
        {open && sortedChildren(node).map((child) => (
          <TreeNode
            key={child.path}
            node={child}
            depth={node.name ? depth + 1 : depth}
            onSelectFile={onSelectFile}
            selectedPath={selectedPath}
          />
        ))}
      </div>
    );
  }

  if (!isTextFile(node.path)) {
    return (
      <div
        className="file-tree-row file-tree-row-locked"
        style={indent}
        title="Preview isn't available for this file type"
      >
        <Lock size={13} className="shrink-0" />
        <span className="truncate">{node.name}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      style={indent}
      className={`file-tree-row${selectedPath === node.path ? ' file-tree-row-active' : ''}`}
      onClick={() => onSelectFile(node.path)}
    >
      <FileIcon filename={node.name} />
      <span className="truncate">{node.name}</span>
    </button>
  );
}

function CodeHeader({ path, code }) {
  const [copied, setCopied] = useState(false);
  const parts = (path || '').split('/');
  const fileName = parts.pop() || '';
  const dirPath = parts.join('/');
  const lineCount = code ? code.replace(/\r\n?/g, '\n').split('\n').length : 0;

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div className="code-header">
      <div className="code-header-file">
        <FileIcon filename={fileName} />
        <span className="code-header-path">
          {dirPath && <span className="code-header-dir">{dirPath}/</span>}
          <span className="code-header-name">{fileName}</span>
        </span>
      </div>
      <div className="code-header-actions">
        {lineCount > 0 && (
          <span className="code-header-lines">{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
        )}
        {code && (
          <button type="button" onClick={handleCopy} className="code-copy-btn" aria-label="Copy code">
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   Component
   ========================================================================== */

// `fallback` = { label, code, lang? } — pass `lang` ('tsx', 'py', 'css'…) if the label has no file extension.
export default function CodeExplorer({ repoUrl, fallback, proprietary, liveUrl }) {
  const [status, setStatus] = useState('idle');
  const [tree, setTree] = useState(null);
  const [branch, setBranch] = useState(null);
  const [selectedPath, setSelectedPath] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [fileStatus, setFileStatus] = useState('idle');

  const repo = repoUrl ? parseRepo(repoUrl) : null;

  const loadTree = async () => {
    if (!repo || status === 'loading' || status === 'ready' || proprietary) return;
    setStatus('loading');
    try {
      const infoRes = await fetch(`https://api.github.com/repos/${repo.owner}/${repo.repo}`);
      if (!infoRes.ok) throw new Error('repo lookup failed');
      const info = await infoRes.json();
      const defaultBranch = info.default_branch;

      const treeRes = await fetch(
        `https://api.github.com/repos/${repo.owner}/${repo.repo}/git/trees/${defaultBranch}?recursive=1`
      );
      if (!treeRes.ok) throw new Error('tree fetch failed');
      const data = await treeRes.json();
      const entries = (data.tree || []).filter((e) => e.type === 'blob' || e.type === 'tree');

      setBranch(defaultBranch);
      setTree(buildTree(entries));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  const selectFile = async (path) => {
    if (!repo || !branch || !isTextFile(path)) return;
    setSelectedPath(path);
    setFileStatus('loading');
    try {
      const res = await fetch(`https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/${branch}/${path}`);
      if (!res.ok) throw new Error('file fetch failed');
      setFileContent(await res.text());
      setFileStatus('ready');
    } catch {
      setFileStatus('error');
    }
  };

  // Trigger fallback if no public repo OR if explicitly marked as proprietary
  if (!repo || proprietary) {
    if (!fallback && !proprietary) return null;

    const fallbackLang = fallback
      ? fallback.lang || (getLang(fallback.label) !== 'plain' ? getLang(fallback.label) : 'js')
      : 'plain';

    return (
      <details className="code-toggle">
        <summary className="btn btn-ghost">
          <Code2 size={15} /> {proprietary ? 'Code Snippet' : 'View code'} <ChevronDown size={14} className="chevron" />
        </summary>

        {/* Proprietary Notification Banner */}
        {proprietary && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 mb-4 mt-2 rounded-none bg-pine-tint border border-pine/20 text-ink-soft text-[0.88rem]">
            <div className="flex items-center gap-2">
              <Lock size={16} className="text-pine shrink-0" />
              <span>
                This codebase is proprietary to <strong>{proprietary}</strong>. The full source repository is closed, but here is a featured snippet.
              </span>
            </div>
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 text-pine font-medium hover:underline shrink-0 px-3 py-1.5 bg-bg rounded-md border border-line">
                <ExternalLink size={14} /> View Live Project
              </a>
            )}
          </div>
        )}

        {fallback && (
          <div className="code-block">
            <CodeHeader path={fallback.label} code={fallback.code} />
            {fallback.code && (
              <div className="code-block-body">
                <HighlightedCode code={fallback.code} lang={fallbackLang} />
              </div>
            )}
          </div>
        )}
      </details>
    );
  }

  return (
    <details className="code-toggle" onToggle={(e) => { if (e.target.open) loadTree(); }}>
      <summary className="btn btn-ghost">
        <Code2 size={15} /> View code <ChevronDown size={14} className="chevron" />
      </summary>

      {status === 'loading' && (
        <div className="code-explorer-status">
          <Loader2 size={14} className="animate-spin" /> Loading repository…
        </div>
      )}

      {status === 'error' && (
        <div className="code-explorer-status">
          Couldn&rsquo;t load the file tree from GitHub — the repo may be private or renamed, or
          GitHub&rsquo;s unauthenticated rate limit (60 requests/hour) may have been hit.{' '}
          <a href={repoUrl} target="_blank" rel="noreferrer" className="text-pine underline">
            Open it on GitHub instead →
          </a>
        </div>
      )}

      {status === 'ready' && tree && (
        <div className="code-explorer">
          <div className="file-tree">
            <TreeNode node={tree} depth={0} onSelectFile={selectFile} selectedPath={selectedPath} />
          </div>

          <div className="code-pane">
            {!selectedPath && (
              <div className="code-pane-status">Select a file to view its contents.</div>
            )}

            {selectedPath && fileStatus === 'loading' && (
              <div className="code-pane-status">
                <Loader2 size={14} className="animate-spin" /> Loading {selectedPath}…
              </div>
            )}

            {selectedPath && fileStatus === 'error' && (
              <div className="code-pane-status">Couldn&rsquo;t load this file.</div>
            )}

            {selectedPath && fileStatus === 'ready' && (
              <>
                <CodeHeader path={selectedPath} code={fileContent} />
                <div className="code-pane-inner">
                  <HighlightedCode code={fileContent} lang={getLang(selectedPath)} />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </details>
  );
}