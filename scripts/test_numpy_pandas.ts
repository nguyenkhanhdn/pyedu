// Run: node --import tsx --test scripts/test_numpy_pandas.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { CURRICULUM_MODULES, OFFLINE_HANDBOOK_TOPICS } from "../src/data/curriculum";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

test("CURRICULUM_MODULES registers Vietnamese NumPy (topic-14) and Pandas (topic-15) modules", () => {
  const numpyMod = CURRICULUM_MODULES.find((m) => m.id === "topic-14");
  const pandasMod = CURRICULUM_MODULES.find((m) => m.id === "topic-15");
  assert.ok(numpyMod, "Missing topic-14 NumPy module");
  assert.ok(pandasMod, "Missing topic-15 Pandas module");
  assert.match(numpyMod.title, /NumPy/);
  assert.match(pandasMod.title, /Pandas/);
  assert.equal(numpyMod.lessons.length, 4);
  assert.equal(pandasMod.lessons.length, 4);

  const numpyJoined = JSON.stringify(numpyMod);
  for (const keyword of ["ndarray", "astype", "copy", "view", "reshape", "nditer", "vstack", "array_split", "where", "sort", "random", "ufunc", "cumsum", "intersect1d"]) {
    assert.ok(numpyJoined.includes(keyword), `NumPy curriculum missing keyword: ${keyword}`);
  }

  const pandasJoined = JSON.stringify(pandasMod);
  for (const keyword of ["Series", "DataFrame", "loc", "read_csv", "read_json", "head", "tail", "info", "dropna", "fillna", "to_datetime", "drop_duplicates", "corr", "plot"]) {
    assert.ok(pandasJoined.includes(keyword), `Pandas curriculum missing keyword: ${keyword}`);
  }
});

test("All NumPy and Pandas exercises have valid Python syntax, TODO starterCode, hints, and >= 2 test cases", () => {
  for (const modId of ["topic-14", "topic-15"]) {
    const mod = CURRICULUM_MODULES.find((m) => m.id === modId)!;
    for (const lesson of mod.lessons) {
      const p = lesson.practice;
      assert.match(p.starterCode, /TODO/);
      assert.ok(p.hints.length >= 2);
      assert.ok(p.testCases.length >= 2);
      assert.ok(p.sampleSolution?.trim());

      // Validate Python AST syntax of starterCode, sampleSolution, and all theory examples
      execFileSync("python3", ["-c", "import ast, sys; ast.parse(sys.stdin.read())"], {
        input: p.sampleSolution,
        encoding: "utf8",
      });
      execFileSync("python3", ["-c", "import ast, sys; ast.parse(sys.stdin.read())"], {
        input: p.starterCode,
        encoding: "utf8",
      });
      for (const ex of lesson.theory.examples) {
        execFileSync("python3", ["-c", "import ast, sys; ast.parse(sys.stdin.read())"], {
          input: ex.code,
          encoding: "utf8",
        });
      }
    }
  }
});

test("Handbook cheatsheet and Sotay.html include NumPy, Pandas, and Pyodide auto-package loading", () => {
  const hbNumpy = OFFLINE_HANDBOOK_TOPICS.find((t) => /NumPy/i.test(t.title));
  const hbPandas = OFFLINE_HANDBOOK_TOPICS.find((t) => /Pandas/i.test(t.title));
  assert.ok(hbNumpy, "Missing NumPy cheatsheet topic");
  assert.ok(hbPandas, "Missing Pandas cheatsheet topic");

  for (const relPath of ["Sotay.html", "public/Sotay.html", "public/sotay.html"]) {
    const html = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    assert.match(html, /id="numpy"/, `${relPath} missing NumPy section`);
    assert.match(html, /id="pandas"/, `${relPath} missing Pandas section`);
    assert.match(html, /loadPackagesFromImports/, `${relPath} missing Pyodide auto package loading`);
  }

  const runnerTs = fs.readFileSync(path.join(ROOT, "src/utils/pythonRunner.ts"), "utf8");
  assert.match(runnerTs, /loadPackagesFromImports/);

  const viewTsx = fs.readFileSync(path.join(ROOT, "src/components/OfflineHandbookView.tsx"), "utf8");
  assert.match(viewTsx, /Sotay\.html\?v=20261207/);
});
