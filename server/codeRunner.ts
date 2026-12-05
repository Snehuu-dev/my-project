import { execFile, spawn } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import { runJavaSandbox, type CodeRunResult } from './javaRunner.ts';
import { runJsOrTsSandbox } from './jsTsRunner.ts';

const execFileAsync = promisify(execFile);

export type PracticeLanguage =
  | 'python'
  | 'java'
  | 'c'
  | 'cpp'
  | 'javascript'
  | 'typescript'
  | 'sql';

const MAX_CODE_BYTES = 32 * 1024;
const MAX_STDIN_BYTES = 8 * 1024;
const MAX_OUTPUT_BYTES = 64 * 1024;
const RUN_TIMEOUT_MS = 3500;
const COMPILE_TIMEOUT_MS = 8000;

const SQL_DRIVER_PY = `import json, sqlite3, sys

payload = json.loads(sys.stdin.read())
setup_sql = payload.get("setupSql", "").strip()
user_sql = payload.get("userSql", "").strip()

conn = sqlite3.connect(":memory:")
cur = conn.cursor()

default_seed = """
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  track TEXT NOT NULL,
  score INTEGER NOT NULL
);
INSERT INTO students VALUES
  (1, 'Aarav', 'Python', 92),
  (2, 'Maya', 'JavaScript', 88),
  (3, 'Rohan', 'Java', 74),
  (4, 'Diya', 'Python', 96),
  (5, 'Kabir', 'C++', 81);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL,
  item TEXT NOT NULL,
  amount INTEGER NOT NULL
);
INSERT INTO orders VALUES
  (101, 1, 'Pro Monthly', 19),
  (102, 2, 'DSA Pack', 29),
  (103, 4, 'Pro Yearly', 149),
  (104, 1, 'Practice Kit', 15);
"""

try:
    if setup_sql:
        cur.executescript(setup_sql)
    else:
        cur.executescript(default_seed)
except Exception as exc:
    print(f"Setup SQL Error: {exc}", file=sys.stderr)
    sys.exit(1)

def split_statements(sql_text):
    stmts = []
    buf = ""
    for line in sql_text.splitlines(True):
        buf += line
        if sqlite3.complete_statement(buf):
            cleaned = buf.strip()
            if cleaned:
                stmts.append(cleaned)
            buf = ""
    if buf.strip():
        stmts.append(buf.strip())
    return stmts

def format_table(headers, rows):
    widths = [len(str(h)) for h in headers]
    str_rows = []
    for row in rows:
        srow = ["NULL" if v is None else str(v) for v in row]
        for idx, val in enumerate(srow):
            if len(val) > widths[idx]:
                widths[idx] = len(val)
        str_rows.append(srow)
    sep = " | "
    header_line = sep.join(str(headers[i]).ljust(widths[i]) for i in range(len(headers)))
    divider = "-+-".join("-" * widths[i] for i in range(len(headers)))
    out = [header_line, divider]
    for srow in str_rows:
        out.append(sep.join(srow[i].ljust(widths[i]) for i in range(len(headers))))
    return "\\n".join(line.rstrip() for line in out)

try:
    statements = split_statements(user_sql)
    if not statements:
        print("Write a SQL query to run.", file=sys.stderr)
        sys.exit(1)

    outputs = []
    for stmt in statements:
        cur.execute(stmt)
        if cur.description:
            headers = [col[0] for col in cur.description]
            rows = cur.fetchall()
            if rows:
                outputs.append(format_table(headers, rows))
            else:
                outputs.append(" | ".join(headers) + "\\n(0 rows)")
        else:
            conn.commit()
    if outputs:
        print("\\n\\n".join(outputs))
    else:
        print("Query executed successfully.")
except Exception as exc:
    print(f"SQL Error: {exc}", file=sys.stderr)
    sys.exit(1)
`;

function spawnWithLimits(
  cmd: string,
  args: string[],
  cwd: string,
  stdin: string,
  timeoutMs: number
): Promise<{ stdout: string; stderr: string; exitCode: number; timedOut: boolean }> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
        LANG: 'C.UTF-8',
      },
    });

    let stdout = '';
    let stderr = '';
    let outBytes = 0;
    let errBytes = 0;
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (outBytes < MAX_OUTPUT_BYTES) {
        const slice = chunk.subarray(0, MAX_OUTPUT_BYTES - outBytes);
        stdout += slice.toString('utf-8');
        outBytes += slice.length;
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (errBytes < MAX_OUTPUT_BYTES) {
        const slice = chunk.subarray(0, MAX_OUTPUT_BYTES - errBytes);
        stderr += slice.toString('utf-8');
        errBytes += slice.length;
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr,
        exitCode: typeof code === 'number' ? code : 1,
        timedOut,
      });
    });

    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();
  });
}

async function hasNativeJava(): Promise<boolean> {
  try {
    await execFileAsync('javac', ['-version'], { timeout: 1500 });
    return true;
  } catch {
    return false;
  }
}

export async function runPracticeCode(params: {
  language: PracticeLanguage;
  code: string;
  stdin?: string;
}): Promise<CodeRunResult> {
  const { language, code, stdin = '' } = params;

  if (Buffer.byteLength(code, 'utf-8') > MAX_CODE_BYTES) {
    throw new Error('Code exceeds maximum size limit (32 KB).');
  }
  if (Buffer.byteLength(stdin, 'utf-8') > MAX_STDIN_BYTES) {
    throw new Error('Input exceeds maximum size limit (8 KB).');
  }

  if (language === 'javascript' || language === 'typescript') {
    return runJsOrTsSandbox({ language, code, stdin });
  }

  const startedAt = Date.now();
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'codeverse-run-'));

  try {
    if (language === 'python') {
      const pyFile = path.join(workDir, 'main.py');
      await fs.writeFile(pyFile, code, 'utf-8');
      const res = await spawnWithLimits(
        'python3',
        ['-I', '-B', pyFile],
        workDir,
        stdin,
        RUN_TIMEOUT_MS
      );
      const stderr = res.timedOut
        ? `${res.stderr}\nExecution timed out (3.5s limit).`.trim()
        : res.stderr.replaceAll(workDir + path.sep, '');
      return {
        stdout: res.stdout,
        stderr,
        exitCode: res.timedOut ? 124 : res.exitCode,
        durationMs: Date.now() - startedAt,
        runtimeLabel: 'Python 3.11',
      };
    }

    if (language === 'sql') {
      const sqlRunnerFile = path.join(workDir, 'sql_runner.py');
      await fs.writeFile(sqlRunnerFile, SQL_DRIVER_PY, 'utf-8');
      const res = await spawnWithLimits(
        'python3',
        ['-I', '-B', sqlRunnerFile],
        workDir,
        JSON.stringify({ setupSql: stdin, userSql: code }),
        RUN_TIMEOUT_MS
      );
      return {
        stdout: res.stdout,
        stderr: res.stderr.trim(),
        exitCode: res.timedOut ? 124 : res.exitCode,
        durationMs: Date.now() - startedAt,
        runtimeLabel: 'SQLite 3.40',
      };
    }

    if (language === 'c' || language === 'cpp') {
      const isCpp = language === 'cpp';
      const srcFile = path.join(workDir, isCpp ? 'main.cpp' : 'main.c');
      const binFile = path.join(workDir, 'main');
      const compiler = isCpp ? 'g++' : 'gcc';
      const stdFlag = isCpp ? '-std=c++17' : '-std=c11';
      const label = isCpp ? 'C++17 (g++)' : 'C11 (gcc)';

      await fs.writeFile(srcFile, code, 'utf-8');

      const compileRes = await spawnWithLimits(
        compiler,
        [stdFlag, '-O1', '-Wall', srcFile, '-o', binFile],
        workDir,
        '',
        COMPILE_TIMEOUT_MS
      );

      if (compileRes.timedOut || compileRes.exitCode !== 0) {
        const cleanedErr = compileRes.stderr
          .replaceAll(workDir + path.sep, '')
          .trim();
        return {
          stdout: '',
          stderr: compileRes.timedOut
            ? 'Compilation timed out.'
            : cleanedErr || `${isCpp ? 'C++' : 'C'} compilation failed.`,
          exitCode: compileRes.exitCode || 1,
          durationMs: Date.now() - startedAt,
          runtimeLabel: label,
        };
      }

      const runRes = await spawnWithLimits(binFile, [], workDir, stdin, RUN_TIMEOUT_MS);
      const stderr = runRes.timedOut
        ? `${runRes.stderr}\nExecution timed out (3.5s limit).`.trim()
        : runRes.stderr.replaceAll(workDir + path.sep, '');

      return {
        stdout: runRes.stdout,
        stderr,
        exitCode: runRes.timedOut ? 124 : runRes.exitCode,
        durationMs: Date.now() - startedAt,
        runtimeLabel: label,
      };
    }

    // Java: use native javac/java if installed, otherwise deterministic Java Practice VM
    if (await hasNativeJava()) {
      const javaFile = path.join(workDir, 'Main.java');
      await fs.writeFile(javaFile, code, 'utf-8');
      const compileRes = await spawnWithLimits(
        'javac',
        [javaFile],
        workDir,
        '',
        COMPILE_TIMEOUT_MS
      );
      if (compileRes.timedOut || compileRes.exitCode !== 0) {
        return {
          stdout: '',
          stderr: compileRes.stderr.replaceAll(workDir + path.sep, '').trim() || 'Java compilation failed.',
          exitCode: compileRes.exitCode || 1,
          durationMs: Date.now() - startedAt,
          runtimeLabel: 'Java JDK',
        };
      }
      const runRes = await spawnWithLimits('java', ['-cp', workDir, 'Main'], workDir, stdin, RUN_TIMEOUT_MS);
      return {
        stdout: runRes.stdout,
        stderr: runRes.timedOut
          ? `${runRes.stderr}\nExecution timed out (3.5s limit).`.trim()
          : runRes.stderr,
        exitCode: runRes.timedOut ? 124 : runRes.exitCode,
        durationMs: Date.now() - startedAt,
        runtimeLabel: 'Java JDK',
      };
    }

    return runJavaSandbox(code, stdin);
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}
