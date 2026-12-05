import vm from 'vm';

export interface CodeRunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  runtimeLabel: string;
}

const MAX_OUTPUT_CHARS = 64 * 1024;

function maskLiteralsAndComments(source: string): {
  masked: string;
  literals: string[];
} {
  const literals: string[] = [];
  let out = '';
  let i = 0;

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    // Line comment
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < source.length && source[i] !== '\n') i++;
      out += ' ';
      continue;
    }

    // Block comment
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
      continue;
    }

    // String literal
    if (ch === '"') {
      let lit = '"';
      i++;
      while (i < source.length) {
        const c = source[i];
        lit += c;
        if (c === '\\' && i + 1 < source.length) {
          i++;
          lit += source[i];
        } else if (c === '"') {
          i++;
          break;
        }
        i++;
      }
      const token = `__JSTR_${literals.length}__`;
      literals.push(lit);
      out += token;
      continue;
    }

    // Char literal -> JS string literal
    if (ch === "'") {
      let lit = "'";
      i++;
      while (i < source.length) {
        const c = source[i];
        lit += c;
        if (c === '\\' && i + 1 < source.length) {
          i++;
          lit += source[i];
        } else if (c === "'") {
          i++;
          break;
        }
        i++;
      }
      const token = `__JSTR_${literals.length}__`;
      literals.push(lit);
      out += token;
      continue;
    }

    out += ch;
    i++;
  }

  return { masked: out, literals };
}

function restoreLiterals(code: string, literals: string[]): string {
  return code.replace(/__JSTR_(\d+)__/g, (_m, idx) => literals[Number(idx)] ?? '""');
}

function formatPrintf(fmt: string, args: unknown[]): string {
  let argIdx = 0;
  return fmt.replace(/%(-?\d*(?:\.\d+)?)([dfsbc%])/g, (_match, spec: string, conv: string) => {
    if (conv === '%') return '%';
    const val = args[argIdx++];
    if (conv === 'd') {
      const n = Math.trunc(Number(val ?? 0));
      return String(n);
    }
    if (conv === 'f') {
      const n = Number(val ?? 0);
      const dotIdx = spec.indexOf('.');
      const decimals = dotIdx >= 0 ? Number(spec.slice(dotIdx + 1)) : 6;
      return Number.isFinite(n) ? n.toFixed(decimals) : '0';
    }
    if (conv === 'b') return String(Boolean(val));
    if (conv === 'c') return String(val ?? '').slice(0, 1);
    return String(val ?? '');
  });
}

function transpileJavaToJs(rawSource: string): { jsCode: string; entryMethodCall: string } {
  const { masked, literals } = maskLiteralsAndComments(rawSource);

  let code = masked
    .replace(/\bpackage\s+[\w.]+\s*;/g, '')
    .replace(/\bimport\s+[\w.*]+\s*;/g, '');

  // Strip @Override and similar annotations
  code = code.replace(/@[A-Za-z_]\w*(?:\([^)]*\))?/g, '');

  // Extract main class wrapper if user wrote `public class Main { ... }`
  const mainClassMatch = code.match(
    /(?:public\s+)?class\s+([A-Za-z_]\w*)\s*(?:extends\s+[A-Za-z_]\w*)?\s*(?:implements\s+[\w,\s]+)?\s*\{/
  );
  let entryClassName = '';
  if (mainClassMatch) {
    entryClassName = mainClassMatch[1];
  }

  // Transform Java class declarations into JS classes/blocks
  // First, for the class containing `static void main`, unwrap its body to top-level functions/vars
  // while keeping other helper classes as JS classes if any.
  const mainMethodRegex =
    /(?:public|private|protected)?\s*static\s+void\s+main\s*\(\s*String\s*(?:\[\]|\.\.\.)\s*\w+\s*\)/;

  if (mainClassMatch && mainMethodRegex.test(code)) {
    // Unwrap the outer class that contains main
    const classMatches = [...code.matchAll(/(?:public\s+)?class\s+([A-Za-z_]\w*)\s*\{/g)];
    for (const cm of classMatches) {
      const startBrace = cm.index! + cm[0].length - 1;
      let depth = 0;
      let endBrace = -1;
      for (let k = startBrace; k < code.length; k++) {
        if (code[k] === '{') depth++;
        else if (code[k] === '}') {
          depth--;
          if (depth === 0) {
            endBrace = k;
            break;
          }
        }
      }
      if (endBrace > startBrace) {
        const inner = code.slice(startBrace + 1, endBrace);
        if (mainMethodRegex.test(inner)) {
          code = code.slice(0, cm.index!) + '\n' + inner + '\n' + code.slice(endBrace + 1);
          break;
        }
      }
    }
  } else if (entryClassName) {
    // No class wrapper or missing main
    throw new Error('Compilation error: Could not find `public static void main(String[] args)` method.');
  }

  // Transform System.out / Scanner / Collections / Types
  code = code
    .replace(/\bSystem\.out\.println\b/g, '__out.println')
    .replace(/\bSystem\.out\.print\b/g, '__out.print')
    .replace(/\bSystem\.out\.printf\b/g, '__out.printf')
    .replace(/\bSystem\.err\.println\b/g, '__err.println')
    .replace(/\bSystem\.err\.print\b/g, '__err.print')
    .replace(/\bnew\s+Scanner\s*\(\s*System\.in\s*\)/g, 'new __Scanner(__stdin)')
    .replace(/\bnew\s+StringBuilder\s*\(/g, 'new __StringBuilder(')
    .replace(/\bnew\s+ArrayList\s*(?:<[^>]*>)?\s*\(/g, 'new __ArrayList(')
    .replace(/\bnew\s+HashMap\s*(?:<[^>]*>)?\s*\(/g, 'new __HashMap(')
    .replace(/\bnew\s+HashSet\s*(?:<[^>]*>)?\s*\(/g, 'new __HashSet(');

  // Method definitions: `[public|private|protected] [static] <Type> name(params) {`
  const javaTypePattern =
    '(?:void|int|long|double|float|boolean|char|short|byte|String|Object|var|Scanner|StringBuilder|ArrayList(?:<[^>]+>)?|List(?:<[^>]+>)?|HashMap(?:<[^>]+>)?|Map(?:<[^>]+>)?|HashSet(?:<[^>]+>)?|Set(?:<[^>]+>)?|[A-Z]\\w*)(?:\\s*\\[\\s*\\])*';

  const methodRegex = new RegExp(
    `(?:(?:public|private|protected)\\s+)?(?:static\\s+)?(?:final\\s+)?${javaTypePattern}\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*(?:throws\\s+[\\w,\\s]+)?\\{`,
    'g'
  );

  code = code.replace(methodRegex, (_full, name: string, rawParams: string) => {
    const cleanParams = rawParams
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => {
        const parts = p.replace(/\[\]/g, '').trim().split(/\s+/);
        return parts[parts.length - 1];
      })
      .join(', ');
    return `function ${name}(${cleanParams}) {`;
  });

  // Enhanced for-loop: for (Type item : col)
  code = code.replace(
    new RegExp(`for\\s*\\(\\s*(?:final\\s+)?${javaTypePattern}\\s+([A-Za-z_]\\w*)\\s*:\\s*([^)]+)\\)`, 'g'),
    'for (const $1 of $2)'
  );

  // Array creation: new int[size], new int[]{...}
  code = code
    .replace(/\bnew\s+(?:int|long|double|float|short|byte)\s*\[\s*\]\s*\{([^}]*)\}/g, '[$1]')
    .replace(/\bnew\s+(?:String|char|boolean)\s*\[\s*\]\s*\{([^}]*)\}/g, '[$1]')
    .replace(/\bnew\s+(?:int|long|double|float|short|byte)\s*\[([^\]]+)\]/g, 'new Array($1).fill(0)')
    .replace(/\bnew\s+boolean\s*\[([^\]]+)\]/g, 'new Array($1).fill(false)')
    .replace(/\bnew\s+(?:String|char)\s*\[([^\]]+)\]/g, 'new Array($1).fill("")');

  // Array literal initializer on declaration: int[] arr = {1, 2, 3};
  code = code.replace(
    new RegExp(`(?:final\\s+)?${javaTypePattern}\\s+([A-Za-z_]\\w*)\\s*=\\s*\\{([^;{}]+)\\}\\s*;`, 'g'),
    'let $1 = [$2];'
  );

  // Variable declarations with initializer
  code = code.replace(
    new RegExp(`\\b(?:final\\s+)?${javaTypePattern}\\s+([A-Za-z_]\\w*)\\s*=`, 'g'),
    'let $1 ='
  );

  // Variable declarations without initializer (e.g. `int sum;`, `String res;`)
  code = code.replace(
    /\b(?:final\s+)?(?:int|long|double|float|short|byte)\s+([A-Za-z_]\w*)\s*;/g,
    'let $1 = 0;'
  );
  code = code.replace(/\b(?:final\s+)?boolean\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = false;');
  code = code.replace(/\b(?:final\s+)?(?:String|char)\s+([A-Za-z_]\w*)\s*;/g, 'let $1 = "";');

  // Casts: (int) x -> Math.trunc(x), (double) x -> Number(x), (String) x -> String(x)
  code = code
    .replace(/\(\s*(?:int|long)\s*\)\s*/g, 'Math.trunc(') // handle carefully? Wait—without closing paren this breaks!
    .replace(/Math\.trunc\(/g, ''); // Undo naive replacement; instead handle casts properly below

  // Proper simple cast handling on identifiers/literals/parenthesized expressions
  code = code
    .replace(/\(\s*(?:int|long)\s*\)\s*([A-Za-z_]\w*(?:\([^)]*\))?|\d+(?:\.\d+)?|\([^)]+\))/g, 'Math.trunc($1)')
    .replace(/\(\s*(?:double|float)\s*\)\s*([A-Za-z_]\w*(?:\([^)]*\))?|\d+(?:\.\d+)?|\([^)]+\))/g, 'Number($1)')
    .replace(/\(\s*char\s*\)\s*([A-Za-z_]\w*(?:\([^)]*\))?|\d+|\([^)]+\))/g, 'String.fromCharCode($1)');

  // Common Java String/Array/Character helpers
  code = code
    .replace(/\.length\(\)/g, '.length')
    .replace(/\.isEmpty\(\)/g, '.__isEmpty()')
    .replace(/\.equals\(/g, '.__equals(')
    .replace(/\.equalsIgnoreCase\(/g, '.__equalsIgnoreCase(')
    .replace(/\.toCharArray\(\)/g, '.split("")')
    .replace(/\.charAt\(/g, '.charAt(')
    .replace(/\.toUpperCase\(\)/g, '.toUpperCase()')
    .replace(/\.toLowerCase\(\)/g, '.toLowerCase()');

  const restored = restoreLiterals(code, literals);
  return {
    jsCode: restored,
    entryMethodCall: 'if (typeof main === "function") { main([]); }',
  };
}

export function runJavaSandbox(source: string, stdin = ''): CodeRunResult {
  const startedAt = Date.now();
  let stdout = '';
  let stderr = '';

  const appendOut = (chunk: string) => {
    if (stdout.length < MAX_OUTPUT_CHARS) {
      stdout += chunk.slice(0, MAX_OUTPUT_CHARS - stdout.length);
    }
  };
  const appendErr = (chunk: string) => {
    if (stderr.length < MAX_OUTPUT_CHARS) {
      stderr += chunk.slice(0, MAX_OUTPUT_CHARS - stderr.length);
    }
  };

  let transpiled: { jsCode: string; entryMethodCall: string };
  try {
    transpiled = transpileJavaToJs(source);
  } catch (err) {
    return {
      stdout: '',
      stderr: err instanceof Error ? err.message : 'Java syntax error.',
      exitCode: 1,
      durationMs: Date.now() - startedAt,
      runtimeLabel: 'Java Practice VM',
    };
  }

  class JavaScanner {
    private tokens: string[];
    private pos = 0;
    private lines: string[];
    private linePos = 0;
    private raw: string;

    constructor(input: string) {
      this.raw = input || '';
      this.tokens = this.raw.trim() ? this.raw.trim().split(/\s+/) : [];
      this.lines = this.raw.length ? this.raw.replace(/\r\n/g, '\n').split('\n') : [];
    }
    hasNext() {
      return this.pos < this.tokens.length;
    }
    hasNextInt() {
      return this.pos < this.tokens.length && /^-?\d+$/.test(this.tokens[this.pos]);
    }
    hasNextLine() {
      return this.linePos < this.lines.length;
    }
    next() {
      return this.pos < this.tokens.length ? this.tokens[this.pos++] : '';
    }
    nextInt() {
      const tok = this.next();
      const val = parseInt(tok, 10);
      if (Number.isNaN(val)) throw new Error('InputMismatchException: expected int from Scanner');
      return val;
    }
    nextLong() {
      return this.nextInt();
    }
    nextDouble() {
      const tok = this.next();
      const val = parseFloat(tok);
      if (Number.isNaN(val)) throw new Error('InputMismatchException: expected double from Scanner');
      return val;
    }
    nextLine() {
      return this.linePos < this.lines.length ? this.lines[this.linePos++] : '';
    }
    close() {}
  }

  class JavaArrayList<T = unknown> extends Array<T> {
    add(item: T) {
      this.push(item);
      return true;
    }
    get(idx: number) {
      return this[idx];
    }
    set(idx: number, val: T) {
      const old = this[idx];
      this[idx] = val;
      return old;
    }
    size() {
      return this.length;
    }
    remove(idx: number) {
      return this.splice(idx, 1)[0];
    }
    contains(val: T) {
      return this.includes(val);
    }
    __isEmpty() {
      return this.length === 0;
    }
    toString() {
      return `[${this.join(', ')}]`;
    }
  }

  class JavaHashMap<K = unknown, V = unknown> {
    private map = new Map<K, V>();
    get(key: K) {
      return this.map.get(key) ?? null;
    }
    put(key: K, val: V) {
      const prev = this.map.get(key);
      this.map.set(key, val);
      return prev ?? null;
    }
    getOrDefault(key: K, def: V) {
      return this.map.has(key) ? (this.map.get(key) as V) : def;
    }
    containsKey(key: K) {
      return this.map.has(key);
    }
    remove(key: K) {
      const prev = this.map.get(key);
      this.map.delete(key);
      return prev ?? null;
    }
    keySet() {
      return Array.from(this.map.keys());
    }
    size() {
      return this.map.size;
    }
    __isEmpty() {
      return this.map.size === 0;
    }
  }

  class JavaHashSet<T = unknown> {
    private set = new Set<T>();
    add(val: T) {
      const had = this.set.has(val);
      this.set.add(val);
      return !had;
    }
    remove(val: T) {
      return this.set.delete(val);
    }
    contains(val: T) {
      return this.set.has(val);
    }
    size() {
      return this.set.size;
    }
    __isEmpty() {
      return this.set.size === 0;
    }
    [Symbol.iterator]() {
      return this.set.values();
    }
  }

  class JavaStringBuilder {
    private buf: string;
    constructor(init = '') {
      this.buf = String(init);
    }
    append(val: unknown) {
      this.buf += String(val);
      return this;
    }
    reverse() {
      this.buf = this.buf.split('').reverse().join('');
      return this;
    }
    toString() {
      return this.buf;
    }
    get length() {
      return this.buf.length;
    }
  }

  const sandbox = {
    __stdin: stdin,
    __Scanner: JavaScanner,
    __ArrayList: JavaArrayList,
    __HashMap: JavaHashMap,
    __HashSet: JavaHashSet,
    __StringBuilder: JavaStringBuilder,
    __out: {
      println: (val: unknown = '') => appendOut(`${val === null || val === undefined ? 'null' : String(val)}\n`),
      print: (val: unknown = '') => appendOut(val === null || val === undefined ? 'null' : String(val)),
      printf: (fmt: string, ...args: unknown[]) => appendOut(formatPrintf(fmt, args)),
    },
    __err: {
      println: (val: unknown = '') => appendErr(`${String(val)}\n`),
      print: (val: unknown = '') => appendErr(String(val)),
    },
    Integer: {
      parseInt: (s: string) => parseInt(String(s).trim(), 10),
      toString: (n: number) => String(n),
      MAX_VALUE: 2147483647,
      MIN_VALUE: -2147483648,
    },
    Double: {
      parseDouble: (s: string) => parseFloat(String(s).trim()),
      toString: (n: number) => String(n),
    },
    String: Object.assign(String, {
      valueOf: (v: unknown) => String(v),
    }),
    Character: {
      isDigit: (c: string) => /^\d$/.test(String(c)),
      isLetter: (c: string) => /^[a-zA-Z]$/.test(String(c)),
      isLetterOrDigit: (c: string) => /^[a-zA-Z0-9]$/.test(String(c)),
      toLowerCase: (c: string) => String(c).toLowerCase(),
      toUpperCase: (c: string) => String(c).toUpperCase(),
    },
    Arrays: {
      sort: (arr: unknown[]) => {
        arr.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
      },
      toString: (arr: unknown[]) => `[${arr.join(', ')}]`,
    },
    Collections: {
      sort: (arr: unknown[]) => {
        arr.sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))));
      },
      reverse: (arr: unknown[]) => {
        arr.reverse();
      },
    },
    Math,
  };

  try {
    const context = vm.createContext(sandbox);
    const prelude = `
      Object.defineProperty(String.prototype, '__equals', {
        value: function(other) { return String(this) === String(other); },
        configurable: true
      });
      Object.defineProperty(String.prototype, '__equalsIgnoreCase', {
        value: function(other) { return String(this).toLowerCase() === String(other).toLowerCase(); },
        configurable: true
      });
      Object.defineProperty(String.prototype, '__isEmpty', {
        value: function() { return this.length === 0; },
        configurable: true
      });
      Object.defineProperty(Array.prototype, '__isEmpty', {
        value: function() { return this.length === 0; },
        configurable: true
      });
    `;

    vm.runInContext(`${prelude}\n${transpiled.jsCode}\n${transpiled.entryMethodCall}`, context, {
      timeout: 2500,
    });

    return {
      stdout,
      stderr,
      exitCode: 0,
      durationMs: Date.now() - startedAt,
      runtimeLabel: 'Java Practice VM',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    appendErr(msg.includes('timed out') ? 'Execution timed out (2.5s limit).' : msg);
    return {
      stdout,
      stderr,
      exitCode: 1,
      durationMs: Date.now() - startedAt,
      runtimeLabel: 'Java Practice VM',
    };
  }
}
