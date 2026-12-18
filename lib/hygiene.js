// SPDX-License-Identifier: Apache-2.0
//
// The single definition of what counts as a leak.
//
// Two callers scan for the same classes of secret: `tests/gate.js`, which walks
// the working tree at gate time, and `scripts/merge-check.js`, which walks the
// candidate tree read out of the commit before permitting a merge. They must
// agree. Two copies of a deny-list drift, and the copy that quietly stops
// matching still reads as protection — the same argument the acknowledgment
// deny-list bite test already makes, applied to the scanner itself.
//
// Backlog B-8 records four approval records that reached `dev` carrying a host
// path. The recorded cause — "the scan walks tracked files" — is false, and this
// module's existence does not depend on it: `listFiles()` in the repo gate has
// always enumerated untracked files too, and a planted path in an untracked
// evidence record does take the repo gate red. The real window is VANTAGE. An
// approval session measures in a disposable copy made before it writes its
// record into the shared checkout, so the record is simply not in the tree that
// was scanned. Scanning the working tree harder cannot close that. Scanning the
// commit that is about to merge does, and that is what merge-check now uses this
// for.
//
// Patterns are written so a regex literal cannot match its own text: a
// metacharacter or a character class follows each fixed prefix.

const zlib = require('zlib');
// Issue 408, P-12: one sealed model-written example, at two enumerated copies only.
const EXAMPLE_ARCHIVE = '96b271c97721d0b6609b7885e748533dd164840de83538b88a1ee796ee1f80e5-answers.json';
const EXAMPLE_PATHS = new Set(['receipts/skill-measurements/published/'+EXAMPLE_ARCHIVE,'docs/skills/receipts/issue-408/'+EXAMPLE_ARCHIVE]);
function approvedExample(rel,content,match){
 return EXAMPLE_PATHS.has(rel) && match===Buffer.from('31302e302e302e35','hex').toString() && require('node:crypto').createHash('sha256').update(content).digest('hex')==='d2123926dbe9210facf7e8caa3fae84a17b458170ec084ce39ccad456fa13d61';
}

const EMAIL_ALLOW = new Set(['example.com', 'example.org', 'driftproofhq.com']);
// Issue 865, C-345: Report 022's results package carries third-party email-shaped strings (author
// addresses in two upstream MIT licence texts, upstream test names and fake URL logins in its hidden
// tests). These nine files, at exactly these hashes, are exempt from the EMAIL check only; every other
// pattern still applies to them, and an edited copy is scanned in full.
const SEALED_EMAIL = new Map([
  ['reports/report-022/licenses/express-LICENSE', '95a5762890e5c1c9808921cef095661fc482c5e1f0bba31446ac85595df6237c'],
  ['reports/report-022/licenses/ufo-LICENSE', '46231df5a7733c3f52f11b71f3df61813007745b62b09031acfb45fb42d75082'],
  ['reports/report-022/tasks/h1/case.json', '0a88c77defb37a0a9a9d90017bde58bc701f443e182795f8809eb2b678d8c755'],
  ['reports/report-022/tasks/h1/hidden/hidden.test.ts', '2dd09d9eafc3751351bf3aab178af90a73eb0389800f58c7ed31572d16be183b'],
  ['reports/report-022/tasks/h1/hidden/p2p.txt', '8696a400a83d2a49a319aaf7ca7f45e26492935587ee97dd1fd767f003174112'],
  ['reports/report-022/tasks/h4/hidden/p2p.txt', '180082f2943b1e975820a382e7cb02a951918dc8dfc2137adff3c1e81003a5a4'],
  ['reports/report-022/tasks/o3/hidden/p2p.txt', '180082f2943b1e975820a382e7cb02a951918dc8dfc2137adff3c1e81003a5a4'],
  ['reports/report-022/tasks/o5/hidden/p2p.txt', '8696a400a83d2a49a319aaf7ca7f45e26492935587ee97dd1fd767f003174112'],
  ['reports/report-022/tasks/o5/hidden/redact-hidden-o5.test.ts', 'd258d46255577e5287cef85c86961f0ad97678bdfb56bc3a83311efafe4a683a'],
]);
function sealedEmail(rel, content) {
  const want = SEALED_EMAIL.get(rel);
  return !!want && require('node:crypto').createHash('sha256').update(content).digest('hex') === want;
}

const PATTERNS = [
  { name: 'home-path', re: /\/home\/[a-z0-9_-]+\/|\/Users\/[A-Za-z0-9_-]+\// },
  { name: 'ec2-internal-host', re: /ip-\d+-\d+-\d+-\d+\.[a-z0-9.-]*compute\.(internal|amazonaws\.com)/i },
  // An address not inside a longer number, so one written straight after a letter or an underscore
  // is a hit too (issue 762, spec 011 A-011-11).
  { name: 'private-ip', re: /(?<!\d)(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})(?!\d)/ },
  { name: 'anthropic-key', re: /sk-ant-[A-Za-z0-9_-]{8,}/ },
  { name: 'github-token', re: /gh[pousr]_[A-Za-z0-9]{20,}/ },
  { name: 'aws-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'private-key-block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'env-secret-assignment', re: /\b(ANTHROPIC_API_KEY|AWS_SECRET_ACCESS_KEY|OPENAI_API_KEY)\s*=\s*\S+/ },
  // Codex subscription auth material (~/.codex/auth.json contents) must NEVER
  // land in a committed file: the id_token/access_token are JWTs, and an OpenAI
  // secret key is sk-proj-/sk-svcacct-/sk-admin-. We ban the CONTENTS (tokens),
  // not the documented path string (`~/.codex/auth.json` is referenced in help
  // text and docs by design).
  { name: 'jwt-token', re: /\beyJ[A-Za-z0-9_=-]{10,}\.eyJ[A-Za-z0-9_=-]{10,}\.[A-Za-z0-9_=-]{6,}/ },
  { name: 'openai-secret-key', re: /\bsk-(proj|svcacct|admin)-[A-Za-z0-9_-]{20,}/ },
];

// A path is a hit on its own name, with no content read: a committed .env file
// is a leak whatever it happens to contain.
function scanPath(rel) {
  return /(^|\/)\.env(\.|$)/.test(rel) ? [{ file: rel, kind: 'env-file' }] : [];
}

// A PNG'S TEXT-BEARING REGIONS (spec 038 A-038-5, the classification spec 027 already made for the
// repository gate's confidentiality scan, applied here).
//
// THE THREAT MODEL IS ACCIDENTAL PLAINTEXT DISCLOSURE by a person or an agent writing the tree
// (CONSTITUTION § Threat model). A PNG carries text in its tEXt, iTXt and zTXt chunks, and carries
// pixels in IDAT, which is deflate output: nobody types into it, and a run of bytes that happens to
// decode as an address there is a coincidence of compression, not a disclosure. Scanned as one
// string, a 2 MB screenshot is two million chances of that coincidence, and it has fired twice on
// this repository's own committed captures.
//
// So: every chunk but IDAT is scanned, chunk type names included, and IDAT is not. A name RENDERED
// INTO a screenshot is pixels, which no byte scan sees either way - that is the gap this scan has
// always had, and it is unchanged. Everything that is not a PNG is scanned whole, as before.
//
// FAIL CLOSED WHERE THE FILE STOPS BEING A PNG (spec 038 approval F-3). Bytes after IEND are no chunk
// at all, and a chunk whose length runs past the end of the file is a truncated file: either way the
// remainder, from where the walk lost the structure, is scanned whole, as every file was before this
// classification. And a text chunk is read in the encoding it carries text in: a zTXt chunk's text
// and a compressed iTXt chunk's text are inflated and scanned as well as their raw bytes. A chunk
// that does not inflate is scanned raw, which it already was.
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const INFLATE_CAP = 16 * 1024 * 1024;
function inflated(data) {
  try { return zlib.inflateSync(data, { maxOutputLength: INFLATE_CAP }).toString('latin1'); } catch (_e) { return null; }
}
function pngTextBearing(buf) {
  const parts = [];
  const rest = (from) => { parts.push(buf.slice(from).toString('latin1')); return parts.join('\n'); };
  let off = 8;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.slice(off + 4, off + 8).toString('latin1');
    const start = off + 8;
    const end = start + len;
    if (end + 4 > buf.length) return rest(off);   // a truncated chunk: it and all after it, whole
    const data = buf.slice(start, end);
    if (type !== 'IDAT') parts.push(type, data.toString('latin1'));
    if (type === 'zTXt') parts.push(zTXtText(data));
    if (type === 'iTXt') parts.push(iTXtText(data));
    off = end + 4;
    if (type === 'IEND') return rest(off);         // bytes after IEND, whole
  }
  return rest(off);                                // fewer than a chunk header's bytes, no IEND
}
// keyword \0 method data
function zTXtText(data) {
  const z = data.indexOf(0);
  return (z >= 0 && inflated(data.slice(z + 2))) || '';
}
// keyword \0 flag method language \0 translated keyword \0 text; the text is deflated when flag is 1
function iTXtText(data) {
  const z = data.indexOf(0);
  if (z < 0 || data[z + 1] !== 1) return '';
  const lang = data.indexOf(0, z + 3);
  const tr = lang >= 0 ? data.indexOf(0, lang + 1) : -1;
  return (tr >= 0 && inflated(data.slice(tr + 1))) || '';
}

function scanContent(rel, content) {
  // A reader may hand this bytes rather than text. A PNG is then read as its text-bearing regions;
  // anything else is decoded and scanned whole.
  if (Buffer.isBuffer(content)) {
    return scanContent(rel, content.slice(0, 8).equals(PNG_SIG) ? pngTextBearing(content) : content.toString('utf8'));
  }
  const hits = [];
  for (const p of PATTERNS) {
    const m = content.match(p.re);
    if (m && !(p.name === 'private-ip' && approvedExample(rel,content,m[0]))) hits.push({ file: rel, kind: p.name, sample: m[0].slice(0, 24) });
  }
  // Issue 501: JSON escapes are syntax, not email local parts. Decode strings
  // and keys before the email scan; malformed JSON still receives the raw scan.
  // This also exposes Unicode-escaped addresses instead of letting them hide.
  let emailText = [content];
  if (rel.endsWith('.json')) {
    try {
      const pending = [JSON.parse(content)], decoded = [];
      while (pending.length) {
        const value = pending.pop();
        if (typeof value === 'string') decoded.push(value);
        else if (Array.isArray(value)) pending.push(...value);
        else if (value && typeof value === 'object') {
          for (const [key, item] of Object.entries(value)) { decoded.push(key); pending.push(item); }
        }
      }
      emailText = decoded;
    } catch (_) { /* Unreadable JSON remains raw text, never an exemption. */ }
  }
  const emails = sealedEmail(rel, content) ? [] : emailText.flatMap(text => text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g) || []);
  for (const e of emails) {
    const dom = e.split('@')[1].toLowerCase();
    if (!EMAIL_ALLOW.has(dom) && !dom.endsWith('.example')) hits.push({ file: rel, kind: 'email', sample: e });
  }
  return hits;
}

// scanFiles(files, read, readLink) — `read(rel)` returns the file's text, or
// throws/returns null for anything unreadable (binary, deleted, a symlink to
// nowhere), which is skipped exactly as the gate has always skipped it.
//
// `readLink(rel)` is optional and returns a symbolic link's TARGET PATH as a
// string, or null for an entry that is not a link. Where it is supplied, that
// target is scanned as the entry's content through `scanContent`, so every
// pattern above applies to it with no second deny-list to drift (spec 011,
// AC-2). A link's target is a path, and a path is exactly the class of leak the
// `home-path` pattern exists to catch: P-1 shipped `node_modules ->
// /home/<user>/... ` into a public tree past a scan that read the link as an
// unreadable file and skipped it.
//
// The argument is optional so a caller supplying nothing behaves exactly as
// before. That compatibility is deliberate, and it is also the standing risk: a
// caller added later is blind by default. The repo gate asserts that every call
// site supplies a reader, with `scripts/merge-check.js` the one exception — its
// reader is `git show <ref>:<path>`, and git stores a link's blob as its target
// string, so the target already arrives as content there.
function scanFiles(files, read, readLink) {
  const hits = [];
  for (const rel of files) {
    hits.push(...scanPath(rel));
    // The link branch is a single condition on purpose: it is the mutation seam
    // the spec-011 gate neutralises to prove the scanner goes blind without it.
    if (typeof readLink === 'function') {
      let target;
      try { target = readLink(rel); } catch (_e) { target = null; }
      if (typeof target === 'string') {
        hits.push(...scanContent(rel, target));
        continue;
      }
    }
    let c;
    try { c = read(rel); } catch (_e) { continue; }
    if (typeof c !== 'string' && !Buffer.isBuffer(c)) continue;
    hits.push(...scanContent(rel, c));
  }
  return hits;
}

module.exports = { PATTERNS, EMAIL_ALLOW, SEALED_EMAIL, PNG_SIG, pngTextBearing, scanPath, scanContent, scanFiles };
