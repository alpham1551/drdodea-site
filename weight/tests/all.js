import { run } from "./t.js";
import "./parse.test.js";
import "./calc.test.js";
import "./google.test.js";
const r = await run();
const line = `PASS ${r.pass} / FAIL ${r.fail}`;
if (typeof document !== "undefined") {
  document.getElementById("result").textContent = [line, ...r.fails].join("\n");
} else {
  r.fails.forEach(f => print("✗ " + f));
  print(line);
}
