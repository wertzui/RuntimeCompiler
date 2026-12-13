(() => {
  "use strict";

  /* ---------- tiny syntax highlighter ---------- */
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const span = (cls, s) => `<span class="tk-${cls}">${esc(s)}</span>`;

  const CS_KEYWORDS = "using|namespace|public|private|static|class|var|new|return|void|int|string|bool|object|out|ref|try|catch|for|foreach|if|else|true|false|null|delegate|typeof|readonly|get|set";
  const rules = {
    cs: new RegExp(
      [
        "(\\/\\/[^\\n]*)",                                        // 1 comment
        "(\"\"\"[\\s\\S]*?\"\"\"|\"(?:[^\"\\\\\\n]|\\\\.)*\")",    // 2 raw or normal string
        `(\\b(?:${CS_KEYWORDS})\\b)`,                             // 3 keyword
        "(\\b[A-Z][A-Za-z0-9_]*(?=(?:<[^<>()\\n]*>)?\\())",       // 4 method call
        "(\\b[A-Z][A-Za-z0-9_]*\\b)",                             // 5 type
        "(\\b\\d+(?:\\.\\d+)?\\b)"                                // 6 number
      ].join("|"), "g"),
    out: new RegExp(
      [
        "(\\bCS\\d{4}\\b)",                                       // 1 diagnostic id
        "(\\b(?:True|False)\\b)",                                 // 2 literal
        "(\\bSystem\\.[A-Za-z.]+)",                               // 3 type
        "(\\b\\d+\\b)"                                            // 4 number
      ].join("|"), "g"),
  };
  const classes = {
    cs: [null, "c", "s", "k", "f", "t", "n"],
    out: [null, "err", "k", "t", "n"],
  };

  function highlight(code, lang) {
    const re = rules[lang];
    if (!re) return esc(code);
    re.lastIndex = 0;
    let out = "", last = 0, m;
    while ((m = re.exec(code))) {
      if (m[0] === "") { re.lastIndex++; continue; }
      out += esc(code.slice(last, m.index));
      let idx = 1;
      while (idx < m.length && m[idx] === undefined) idx++;
      out += span(classes[lang][idx] || "p", m[0]);
      last = m.index + m[0].length;
    }
    return out + esc(code.slice(last));
  }

  // REPL transcript: "> " = input line, "! " = error output, anything else = output
  function highlightRepl(code) {
    return code.split("\n").map((line) => {
      if (line.startsWith("> ")) return span("prompt", "> ") + highlight(line.slice(2), "cs");
      if (line.startsWith("! ")) return span("err", line.slice(2));
      return span("out", line);
    }).join("\n");
  }

  function render(el, code, lang) {
    const text = code.replace(/^\n/, "").replace(/\n+$/, "");
    const html = lang === "repl" ? highlightRepl(text) : highlight(text, lang);
    el.innerHTML = `<pre><code>${html}</code></pre>`;
  }

  document.querySelectorAll(".code[data-lang]").forEach((el) => {
    const src = el.querySelector("script[type='text/plain']");
    if (src) render(el, src.textContent, el.dataset.lang);
  });

  /* ---------- tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach((group) => {
    const buttons = [...group.querySelectorAll("[data-tab]")];
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        buttons.forEach((x) => {
          const on = x === b;
          x.classList.toggle("active", on);
          x.setAttribute("aria-selected", on);
          document.getElementById(x.dataset.tab)?.classList.toggle("active", on);
        });
      })
    );
  });

  /* ---------- copy buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = document.querySelector(btn.dataset.copy)?.textContent ?? "";
      try { await navigator.clipboard.writeText(text); btn.textContent = "COPIED"; }
      catch { btn.textContent = "PRESS CTRL+C"; }
      setTimeout(() => (btn.textContent = "COPY"), 1600);
    });
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
