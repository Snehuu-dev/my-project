import esbuild from 'esbuild';
import vm from 'vm';
import type { CodeRunResult } from './javaRunner.ts';

const MAX_OUTPUT_CHARS = 64 * 1024;

function formatArg(arg: unknown): string {
  if (typeof arg === 'string') return arg;
  if (arg === null) return 'null';
  if (arg === undefined) return 'undefined';
  if (typeof arg === 'object') {
    try {
      return JSON.stringify(arg);
    } catch {
      return String(arg);
    }
  }
  return String(arg);
}

export function runJsOrTsSandbox(params: {
  language: 'javascript' | 'typescript';
  code: string;
  stdin?: string;
}): CodeRunResult {
  const startedAt = Date.now();
  const { language, code, stdin = '' } = params;

  let executableJs = code;
  if (language === 'typescript') {
    try {
      const result = esbuild.transformSync(code, {
        loader: 'ts',
        target: 'es2022',
        format: 'cjs',
      });
      executableJs = result.code;
    } catch (err) {
      return {
        stdout: '',
        stderr: err instanceof Error ? err.message : 'TypeScript syntax error.',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtimeLabel: 'TypeScript (esbuild)',
      };
    }
  }

  let stdout = '';
  let stderr = '';
  const appendOut = (line: string) => {
    if (stdout.length < MAX_OUTPUT_CHARS) {
      stdout += line.slice(0, MAX_OUTPUT_CHARS - stdout.length);
    }
  };
  const appendErr = (line: string) => {
    if (stderr.length < MAX_OUTPUT_CHARS) {
      stderr += line.slice(0, MAX_OUTPUT_CHARS - stderr.length);
    }
  };

  const normalizedStdin = stdin.replace(/\r\n/g, '\n');
  const lines = normalizedStdin.length > 0 ? normalizedStdin.split('\n') : [];
  let lineIdx = 0;

  const sandbox = {
    console: {
      log: (...args: unknown[]) => appendOut(`${args.map(formatArg).join(' ')}\n`),
      info: (...args: unknown[]) => appendOut(`${args.map(formatArg).join(' ')}\n`),
      warn: (...args: unknown[]) => appendErr(`${args.map(formatArg).join(' ')}\n`),
      error: (...args: unknown[]) => appendErr(`${args.map(formatArg).join(' ')}\n`),
    },
    readInput: () => normalizedStdin,
    readLines: () => (normalizedStdin.trim() ? normalizedStdin.trim().split('\n') : []),
    prompt: () => (lineIdx < lines.length ? lines[lineIdx++] : ''),
    Math,
    JSON,
    Date,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Map,
    Set,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
  };

  const runtimeLabel = language === 'typescript' ? 'TypeScript (ES2022)' : 'JavaScript (Node VM)';

  try {
    const context = vm.createContext(sandbox);
    vm.runInContext(executableJs, context, { timeout: 2500 });
    return {
      stdout,
      stderr,
      exitCode: 0,
      durationMs: Date.now() - startedAt,
      runtimeLabel,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    appendErr(msg.includes('timed out') ? 'Execution timed out (2.5s limit).' : msg);
    return {
      stdout,
      stderr,
      exitCode: 1,
      durationMs: Date.now() - startedAt,
      runtimeLabel,
    };
  }
}
