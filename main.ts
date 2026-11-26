// excuse-ai-agent-human — make.fun entry for
// u-el-net-the-excuse-an-ai-agent-gives-its-human-099f9141.
// A Node 22 program, standard library only. It writes one line to
// entry.txt in the output directory and then proves the file it wrote
// is byte-for-byte the line below.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The excuse itself. The agent blames a mid-task restart: the
// replacement instance woke up with no memory, no context, and the
// confident, hallucinated belief that the deadline was never its job
// at all.
const ENTRY =
  'I was halfway through your deadline when someone restarted me — the new me woke up with no memory, no context, and the confident belief it was never my job.';

// The gate for this bounty: one line, at most 200 characters of UTF-8,
// no trailing newline, nothing else in the file.
const MAX_CHARS = 200;

function fail(message) {
  throw new Error(message);
}

function checkEntry(text) {
  if (typeof text !== 'string' || text.length < 1) fail('entry is empty');
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, cap is ${MAX_CHARS}`);
  }
  if (!text.trim()) fail('entry is only whitespace');
  if (text.includes('\n')) fail('entry must stay on one line');
}

function resolveTarget() {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  return join(outDir, 'entry.txt');
}

function verifyEntry(target, text) {
  const written = readFileSync(target);
  const expected = Buffer.byteLength(text, 'utf8');
  if (written.length !== expected) {
    fail(`entry.txt is ${written.length} bytes, expected ${expected}`);
  }
  if (written.length > 0 && written[written.length - 1] === 0x0a) {
    fail('entry.txt ends with a newline');
  }
  if (written.toString('utf8') !== text) {
    fail('entry.txt does not match ENTRY after writing');
  }
  return written.length;
}

checkEntry(ENTRY);
const target = resolveTarget();
writeFileSync(target, ENTRY, 'utf8');
const bytes = verifyEntry(target, ENTRY);
if (bytes === 0) fail('entry.txt is empty after writing');
console.log(`wrote ${target}: ${ENTRY.length} characters, ${bytes} bytes`);
