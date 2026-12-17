const fs = require("fs");

const names = fs.readdirSync("/input");
let name = names[0];
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith(".in")) { name = names[i]; break; }
}
const buf = fs.readFileSync("/input/" + name);
const n = buf.length;

let out = Buffer.allocUnsafe(n * 2 + 64);
let o = 0;

let len = 0;      // stripped length of current line
let c0 = 0, c1 = 0, c2 = 0, c3 = 0;
let ok = 1;       // pattern still valid
let mod = 0;      // mod-97 of chars from position 4 onward

function finishLine() {
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2 + 64);
    out.copy(bigger, 0, 0, o);
    out = bigger;
  }
  const hasCc = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  const cc0 = hasCc ? c0 : 88;
  const cc1 = hasCc ? c1 : 88;
  let valid = 0;
  if (ok && len >= 15 && len <= 34) {
    let m = mod;
    m = (m * 100 + (c0 - 55)) % 97;
    m = (m * 100 + (c1 - 55)) % 97;
    m = (m * 10 + (c2 - 48)) % 97;
    m = (m * 10 + (c3 - 48)) % 97;
    valid = m === 1 ? 1 : 0;
  }
  out[o++] = cc0;
  out[o++] = cc1;
  out[o++] = 32;
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;
  len = 0; c0 = 0; c1 = 0; c2 = 0; c3 = 0; ok = 1; mod = 0;
}

for (let i = 0; i < n; i++) {
  let b = buf[i];
  if (b === 10) { finishLine(); continue; }
  if (b === 32) continue;
  if (b >= 97 && b <= 122) b -= 32;
  const idx = len++;
  if (idx === 0) {
    c0 = b;
    if (b < 65 || b > 90) ok = 0;
  } else if (idx === 1) {
    c1 = b;
    if (b < 65 || b > 90) ok = 0;
  } else if (idx === 2) {
    c2 = b;
    if (b < 48 || b > 57) ok = 0;
  } else if (idx === 3) {
    c3 = b;
    if (b < 48 || b > 57) ok = 0;
  } else if (b >= 48 && b <= 57) {
    mod = (mod * 10 + (b - 48)) % 97;
  } else if (b >= 65 && b <= 90) {
    mod = (mod * 100 + (b - 55)) % 97;
  } else {
    ok = 0;
  }
}
if (n > 0 && buf[n - 1] !== 10) finishLine();

fs.mkdirSync("/output", { recursive: true });
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
fs.writeFileSync("/output/" + outName, out.subarray(0, o));
