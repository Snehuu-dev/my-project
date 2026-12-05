import type { LessonCheck } from '../types/index.ts';

export interface CheckEvaluation {
  label: string;
  passed: boolean;
}

function stripHtmlComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, '');
}

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function stripJsComments(js: string): string {
  // Remove block comments and line comments outside string literals
  return js.replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (_match, strLiteral) => {
    return strLiteral || '';
  });
}

export function evaluateCodeChecks(
  checks: LessonCheck[],
  html: string,
  css: string,
  js: string
): { allPassed: boolean; results: CheckEvaluation[] } {
  const cleanHtml = stripHtmlComments(html);
  const cleanCss = stripCssComments(css);
  const cleanJs = stripJsComments(js);

  const normalizedHtml = cleanHtml.toLowerCase();
  const normalizedCss = cleanCss.toLowerCase().replace(/\s+/g, ' ');
  const normalizedJs = cleanJs.replace(/\s+/g, ' ');
  const combinedClean = `${cleanHtml}\n${cleanCss}\n${cleanJs}`;

  const results = checks.map((check) => {
    let passed = false;
    if (check.type === 'html-includes') {
      passed = normalizedHtml.includes(check.pattern.toLowerCase());
    } else if (check.type === 'css-includes') {
      passed = normalizedCss.includes(check.pattern.toLowerCase());
    } else if (check.type === 'js-includes') {
      passed = normalizedJs.includes(check.pattern);
    } else if (check.type === 'regex') {
      try {
        const re = new RegExp(check.pattern, 'i');
        passed = re.test(combinedClean);
      } catch {
        passed = false;
      }
    } else if (check.type === 'dom-eval') {
      passed = normalizedJs.includes(check.pattern);
    }
    return { label: check.label, passed };
  });

  return {
    allPassed: results.every((r) => r.passed),
    results,
  };
}

export function buildPreviewDocument(
  html: string,
  css: string,
  js: string,
  channelId: string
): string {
  const escapedChannel = JSON.stringify(channelId);
  const safeCss = css.replace(/<\/(style)/gi, '<\\/$1');
  const safeJs = js.replace(/<\/(script)/gi, '<\\/$1');
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; padding: 16px; background: #140F2D; color: #f5f3ff; font-family: system-ui, -apple-system, sans-serif; }
      ${safeCss}
    </style>
  </head>
  <body>
    ${html}
    <script>
      (function () {
        const channel = ${escapedChannel};
        const emit = function (level, args) {
          try {
            const formatted = Array.from(args).map(function (item) {
              if (typeof item === 'object' && item !== null) {
                try { return JSON.stringify(item); } catch (e) { return String(item); }
              }
              return String(item);
            }).join(' ');
            window.parent.postMessage({ source: 'codeverse-preview', channel: channel, level: level, message: formatted }, '*');
          } catch (err) {}
        };
        const origLog = console.log;
        const origWarn = console.warn;
        const origError = console.error;
        console.log = function () { emit('log', arguments); origLog.apply(console, arguments); };
        console.warn = function () { emit('warn', arguments); origWarn.apply(console, arguments); };
        console.error = function () { emit('error', arguments); origError.apply(console, arguments); };
        window.addEventListener('error', function (event) {
          emit('error', [event.message || 'Runtime error']);
        });
        try {
          ${safeJs}
        } catch (err) {
          emit('error', [err && err.message ? err.message : String(err)]);
        }
      })();
    </script>
  </body>
</html>`;
}
