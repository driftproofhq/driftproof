// SPDX-License-Identifier: Apache-2.0
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { canonicalize, sha256 } = require('../lib/canonical');
const E = require('../lib/repository-execution');
const { readWheel, safeName } = require('./report-021-wheel.cjs');
const BASE_PIN = require('../receipts/report-021/runner-runtime.json').base_pin;
// Public port of the pinned immutable overlay builder. No package code is executed.
// The key mode has not been run against a live key.
function createBuilder(SCRATCH, BASE_PROFILE) {


const LIBRARIES = ['usr/lib64/libcrypto.so.3', 'usr/lib64/libssl.so.3'];
const LIBRARY_CAP = 16777216;
// A-824-2 authorizes only this exact version-1 pin to gain the library inventory.

const SITE = 'usr/lib64/python3.9/site-packages', MANIFEST = 'opt/driftproof/hidden-environment-inputs.json';
const fail = message => { throw Error('Report 021 runtime: ' + message); };
const same = (a, b) => canonicalize(a) === canonicalize(b);
const hash = value => sha256(canonicalize(value));
const isHash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const inside = (parent, child) => child === parent || child.startsWith(parent + path.sep);
const stub = () => false;
function exactKeys(value, keys) { if (!value || !same(Object.keys(value).sort(), [...keys].sort())) fail('pin schema fields differ.'); }
function stable(a, b) { return ['dev', 'ino', 'mode', 'size', 'mtimeMs', 'ctimeMs'].every(k => a[k] === b[k]); }
function data(file, cap = 64 * 1024 * 1024) {
  const before = fs.lstatSync(file);
  if (!before.isFile() || before.size > cap || before.nlink !== 1) fail('input file type, link count or size differs.');
  const bytes = fs.readFileSync(file, { flag: fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK });
  if (bytes.length !== before.size || !stable(before, fs.lstatSync(file))) fail('input changed during read.');
  return bytes;
}
function fileHash(file, before) {
  const fd = fs.openSync(file, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
  try {
    if (!stable(before, fs.fstatSync(fd))) fail('base file changed during open.');
    const h = crypto.createHash('sha256'), buffer = Buffer.alloc(1024 * 1024); let count = 0, n;
    while ((n = fs.readSync(fd, buffer, 0, buffer.length, null))) { count += n; if (count > before.size) fail('base file grew.'); h.update(buffer.subarray(0, n)); }
    if (count !== before.size || !stable(before, fs.fstatSync(fd)) || !stable(before, fs.lstatSync(file))) fail('base file changed during read.');
    return h.digest('hex');
  } finally { fs.closeSync(fd); }
}
function inventory(root, base = false) {
  if (!path.isAbsolute(root) || fs.realpathSync(root) !== path.resolve(root) || !fs.lstatSync(root).isDirectory()) fail('input root path or type differs.');
  const rows = []; let bytes = 0; const began = Date.now();
  function walk(rel) {
    if (rows.length >= 200000 || Date.now() - began > 120000 || rel.split('/').length > 32) fail('input inventory limit.');
    if (rel) safeName(rel);
    const file = path.join(root, rel), st = fs.lstatSync(file);
    const row = { path: rel, type: st.isDirectory() ? 'directory' : st.isSymbolicLink() ? 'link' : 'file', mode: st.mode & 0o7777 };
    if (!st.isDirectory() && !st.isSymbolicLink() && !st.isFile()) fail('input special file is forbidden.');
    if (st.isFile()) {
      bytes += st.size; if (bytes > (base ? 4294967296 : 536870912)) fail('input byte limit.');
      Object.assign(row, { bytes: st.size, sha256: base ? fileHash(file, st) : sha256(data(file)) });
    }
    if (st.isSymbolicLink()) {
      row.target = fs.readlinkSync(file);
      if (!base) {
        if (!row.target || path.isAbsolute(row.target) || /[\\\x00-\x1f\x7f]/.test(row.target)) fail('staging link path is unsafe.');
        const resolved = path.resolve(path.dirname(file), row.target);
        if (!inside(root, resolved)) fail('staging link escapes the input tree.');
        let actual; try { actual = fs.realpathSync(file); } catch { fail('staging link is broken or cyclic.'); }
        if (!inside(root, actual)) fail('staging link escapes the input tree.');
      }
    } else if ((row.mode & 0o7000) || (base && (row.mode & 0o222))) fail('input mode is unsupported or base is writable.');
    rows.push(row);
    if (st.isDirectory()) for (const n of fs.readdirSync(file).sort()) walk(rel ? rel + '/' + n : n);
    if (!stable(st, fs.lstatSync(file))) fail('input inventory changed during traversal.');
  }
  walk(''); return rows.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}
function checkBase(base) {
  if (!base || base.version !== 1 || !base.configuration || !isHash(base.image_digest) || E.hashRuntime(base.root) !== base.image_digest) fail('base identity differs.');
  if (!stub()) {
    if (base.image_digest !== BASE_PIN.runtime_image_digest || hash(base.configuration) !== BASE_PIN.effective_environment_hash) fail('production base pin differs.');
  } else if (!inside(SCRATCH, path.resolve(base.root)) || base.image_digest === BASE_PIN.runtime_image_digest) fail('stub base must be a synthetic scratch image.');
}
function validateNpm(root, rows) {
  const byPath = new Map(rows.map(r => [r.path, r]));
  const json = rel => { if (byPath.get(rel)?.type !== 'file') fail('npm package or lock file is absent.'); return JSON.parse(data(path.join(root, rel))); };
  const pkg = json('package.json'), lock = json('package-lock.json');
  if (lock.lockfileVersion !== 3 || !lock.packages || pkg.dependencies?.jest !== '29.7.0' || lock.packages['']?.dependencies?.jest !== '29.7.0' || lock.packages['node_modules/jest']?.version !== '29.7.0') fail('Jest version or lockfile differs.');
  for (const row of rows) {
    if (row.path && !['package.json', 'package-lock.json'].includes(row.path) && row.path !== 'node_modules' && !row.path.startsWith('node_modules/')) fail('npm staging entry is outside the dependency tree.');
    if (row.type === 'link') {
      if (!inside(path.join(root, 'node_modules'), fs.realpathSync(path.join(root, row.path)))) fail('npm link leaves node_modules.');
    }
  }
  for (const [rel, expected] of Object.entries(lock.packages)) {
    if (!rel) continue; safeName(rel);
    if (!rel.startsWith('node_modules/') || expected.link) fail('npm lock path or link is unsupported.');
    if (!byPath.has(rel)) {
      if (expected.optional === true && Array.isArray(expected.os) && !expected.os.includes('linux') && expected.os.every(os => !os.startsWith('!'))) continue;
      fail('npm locked dependency is absent.');
    }
    const actual = json(rel + '/package.json');
    const requestedName = rel.split('/node_modules/').at(-1).replace(/^node_modules\//, '');
    if (actual.name !== (expected.name || requestedName)) fail('npm installed package name differs from lock.');
    if (typeof expected.version !== 'string' || actual.version !== expected.version || !same(actual.dependencies || {}, expected.dependencies || {})) fail('npm installed version or dependency lock differs.');
  }
  // Enumerate package roots, including nested and scoped dependencies, not package fixtures.
  for (const row of rows) if (row.type === 'directory' && /^(?:node_modules\/(?:@[^/]+\/)?[^/@][^/]*\/)*node_modules\/(?:@[^/]+\/)?[^/@][^/]*$/.test(row.path) && !row.path.endsWith('/.bin')) {
    if (!Object.hasOwn(lock.packages, row.path)) fail('npm package is absent from the lock.');
  }
}
function loadWheels(root, rows) {
  const parsed = [], names = new Set(), installed = new Map(); let expanded = 0;
  for (const row of rows) {
    if (!row.path) continue;
    if (row.type !== 'file' || row.path.includes('/') || !row.path.endsWith('.whl')) fail('wheel staging entry is unsupported.');
    const bytes = data(path.join(root, row.path));
    if (sha256(bytes) !== row.sha256) fail('wheel input pin changed.');
    const wheel = readWheel(row.path, bytes);
    if (names.has(wheel.name)) fail('duplicate wheel distribution.'); names.add(wheel.name);
    for (const member of wheel.rows) {
      if ((expanded += member.content.length) > 536870912) fail('wheel expansion limit.');
      const prior = installed.get(member.path);
      if (prior && (prior.type !== 'directory' || member.type !== 'directory')) fail('wheel destination collision.');
      for (let parent = path.posix.dirname(member.path); parent !== '.'; parent = path.posix.dirname(parent)) if (installed.get(parent)?.type === 'file') fail('wheel parent collision.');
      if (member.type === 'file' && [...installed.keys()].some(p => p.startsWith(member.path + '/'))) fail('wheel parent collision.');
      installed.set(member.path, member);
    }
    parsed.push(wheel);
  }
  for (const [name, version] of [['fastapi', '0.115.12'], ['httpx', '0.28.1']]) if (!parsed.some(w => w.name === name && w.version === version)) fail(name + ' wheel version differs.');
  return parsed;
}
function readLibraries(libraries = LIBRARIES.map(p => '/' + p)) {
  if (!Array.isArray(libraries) || libraries.length !== 2 || libraries.some(p => typeof p !== 'string' || !path.isAbsolute(p))) fail('library input paths differ.');
  if (!stub() && !same(libraries, LIBRARIES.map(p => '/' + p))) fail('production library paths differ.');
  return libraries.map((file, i) => {
    const resolved = fs.realpathSync(file);
    if (stub() && !inside(SCRATCH, resolved)) fail('stub libraries must be synthetic scratch data.');
    const before = fs.lstatSync(resolved);
    if (!before.isFile() || before.size < 1 || before.size > LIBRARY_CAP) fail('library size or type differs.');
    const fd = fs.openSync(resolved, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW | fs.constants.O_NONBLOCK);
    try {
      const opened = fs.fstatSync(fd);
      if (!opened.isFile() || !stable(before, opened)) fail('library changed during open.');
      // One extra byte detects growth without an unbounded descriptor read.
      const buffer = Buffer.alloc(before.size + 1); let count = 0, n;
      while (count < buffer.length && (n = fs.readSync(fd, buffer, count, buffer.length - count, null))) count += n;
      if (count !== before.size || !stable(before, fs.fstatSync(fd)) || !stable(before, fs.lstatSync(resolved)) || fs.realpathSync(file) !== resolved) fail('library changed during read.');
      const content = buffer.subarray(0, count);
      return { record: { path: LIBRARIES[i], type: 'file', mode: 0o555, bytes: count, sha256: sha256(content) }, content };
    } finally { fs.closeSync(fd); }
  });
}
function createInputPin({ base, npm, wheels, libraries }) {
  checkBase(base);
  for (const rel of LIBRARIES) {
    try { fs.lstatSync(path.join(base.root, rel)); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    fail('base already contains a library destination.');
  }
  const libraryRows = readLibraries(libraries).map(r => r.record);
  const npmRows = inventory(npm), wheelRows = inventory(wheels);
  validateNpm(npm, npmRows); loadWheels(wheels, wheelRows);
  // Do not let validation races produce a mixed inventory.
  if (!same(npmRows, inventory(npm)) || !same(wheelRows, inventory(wheels))) fail('staging input changed during pinning.');
  if (!same(libraryRows, readLibraries(libraries).map(r => r.record))) fail('library changed during pinning.');
  const body = { version: 2, base_image_digest: base.image_digest, base_configuration_hash: hash(base.configuration), npm: npmRows, wheels: wheelRows, libraries: libraryRows };
  return { ...body, input_hash: hash(body) };
}
function validateInputPin(pin) {
  exactKeys(pin, ['version', 'base_image_digest', 'base_configuration_hash', 'npm', 'wheels', 'libraries', 'input_hash']);
  const { input_hash, ...body } = pin;
  if (pin.version !== 2 || !isHash(pin.base_image_digest) || !isHash(pin.base_configuration_hash) || input_hash !== hash(body)) fail('input pin hash differs.');
  if (!Array.isArray(pin.libraries) || pin.libraries.length !== LIBRARIES.length) fail('library pin inventory differs.');
  for (const [i, row] of pin.libraries.entries()) {
    exactKeys(row, ['path', 'type', 'mode', 'bytes', 'sha256']);
    if (row.path !== LIBRARIES[i] || row.type !== 'file' || row.mode !== 0o555 || !Number.isSafeInteger(row.bytes) || row.bytes < 1 || row.bytes > LIBRARY_CAP || !isHash(row.sha256)) fail('library pin record differs.');
  }
  for (const rows of [pin.npm, pin.wheels]) {
    if (!Array.isArray(rows) || !rows.length || rows.length > 200000) fail('input pin inventory differs.');
    let last = null; const parents = new Set();
    for (const r of rows) {
      if (typeof r.path !== 'string' || (last !== null && r.path <= last)) fail('input pin inventory order differs.');
      if (r.path) safeName(r.path); else if (r.type !== 'directory' || last !== null) fail('input pin root differs.');
      if (r.path && !parents.has(path.posix.dirname(r.path) === '.' ? '' : path.posix.dirname(r.path))) fail('input pin parent differs.');
      if (!Number.isInteger(r.mode) || r.mode < 0 || r.mode > 0o777) fail('input pin mode differs.');
      if (r.type === 'directory') { exactKeys(r, ['path', 'type', 'mode']); parents.add(r.path); }
      else if (r.type === 'file') { exactKeys(r, ['path', 'type', 'mode', 'bytes', 'sha256']); if (!isHash(r.sha256) || !Number.isSafeInteger(r.bytes) || r.bytes < 0) fail('input pin file differs.'); }
      else if (r.type === 'link') { exactKeys(r, ['path', 'type', 'mode', 'target']); if (typeof r.target !== 'string' || !r.target || path.isAbsolute(r.target) || /[\\\x00-\x1f\x7f]/.test(r.target) || !inside('/input', path.resolve('/input', path.dirname(r.path), r.target))) fail('input pin link differs.'); }
      else fail('input pin type differs.');
      last = r.path;
    }
  }
}
function verifyInputs(options) {
  validateInputPin(options.inputPin);
  checkBase(options.base);
  if (!same(options.inputPin.npm, inventory(options.npm)) || !same(options.inputPin.wheels, inventory(options.wheels))) fail('staging input inventory differs from pin.');
  if (!same(options.inputPin, createInputPin(options))) fail('staging or base input pin differs.');
}
function validatePin(pin) {
  exactKeys(pin, ['version', 'input_pin', 'runtime_image_digest', 'effective_environment_hash']);
  if (pin.version !== 1 || !isHash(pin.runtime_image_digest) || !isHash(pin.effective_environment_hash)) fail('runtime pin schema differs.');
  validateInputPin(pin.input_pin);
}
function readProductionPin() { const pin = require('../receipts/report-021/runner-runtime.json').extension_pin; validatePin(pin); return pin; }
function makePlan({ base, npm, wheels, libraries, inputPin }) {
  verifyInputs({ base, npm, wheels, libraries, inputPin });
  const originals = inventory(base.root, true), entries = new Map(originals.map(r => [r.path, { ...r, source: path.join(base.root, r.path) }]));
  function directory(rel) {
    if (rel === '.') rel = '';
    if (entries.has(rel)) { if (entries.get(rel).type !== 'directory') fail('image parent collision.'); return; }
    directory(path.posix.dirname(rel)); entries.set(rel, { path: rel, type: 'directory', mode: 0o555 });
  }
  function addition(row) {
    directory(path.posix.dirname(row.path));
    if (entries.has(row.path)) fail('image destination collision.');
    entries.set(row.path, row);
  }
  for (const r of inputPin.npm.filter(r => r.path === 'node_modules' || r.path.startsWith('node_modules/'))) {
    const row = { ...r, mode: r.type === 'link' ? r.mode : r.type === 'directory' ? 0o555 : (r.mode & 0o111) ? 0o555 : 0o444 };
    if (r.type === 'file') { row.content = data(path.join(npm, r.path)); if (row.content.length !== r.bytes || sha256(row.content) !== r.sha256) fail('npm input pin changed.'); }
    addition(row);
  }
  const libraryData = readLibraries(libraries);
  if (!same(libraryData.map(r => r.record), inputPin.libraries)) fail('library input pin changed.');
  for (const { record, content } of libraryData) addition({ ...record, content });
  directory(SITE);
  for (const w of loadWheels(wheels, inputPin.wheels)) for (const member of w.rows) {
    const rel = SITE + '/' + member.path;
    if (member.type === 'directory') { directory(rel); continue; }
    addition({ path: rel, type: 'file', mode: member.mode, content: member.content, bytes: member.content.length, sha256: sha256(member.content) });
  }
  const content = Buffer.from(JSON.stringify(inputPin, null, 2) + '\n');
  addition({ path: MANIFEST, type: 'file', mode: 0o444, content, bytes: content.length, sha256: sha256(content) });
  const configuration = { ...base.configuration, python: 'standard library plus FastAPI 0.115.12 and httpx 0.28.1', hidden_test_environment: { input_hash: inputPin.input_hash } };
  return { originals, entries, configuration };
}
function hashPlan(plan) {
  const h = crypto.createHash('sha256'), children = new Map();
  for (const row of plan.entries.values()) if (row.path) { const p = path.posix.dirname(row.path), parent = p === '.' ? '' : p; if (!children.has(parent)) children.set(parent, []); children.get(parent).push(row.path); }
  function walk(rel) {
    const r = plan.entries.get(rel); h.update(rel + '\0' + r.mode + '\0');
    if (r.type === 'link') h.update('link\0' + r.target);
    else if (r.type === 'directory') for (const child of (children.get(rel) || []).sort()) walk(child);
    else if (r.content) h.update(r.content);
    else {
      const st = fs.lstatSync(r.source), fd = fs.openSync(r.source, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
      try { const b = Buffer.alloc(1024 * 1024), check = crypto.createHash('sha256'); let n, bytes = 0;
        while ((n = fs.readSync(fd, b, 0, b.length, null))) { bytes += n; if (bytes > r.bytes) fail('base grew during image hashing.'); h.update(b.subarray(0, n)); check.update(b.subarray(0, n)); }
        if (bytes !== r.bytes || check.digest('hex') !== r.sha256 || !stable(st, fs.fstatSync(fd))) fail('base changed during image hashing.');
      } finally { fs.closeSync(fd); }
    }
  }
  walk(''); return h.digest('hex');
}
function derivePin(options) {
  const plan = makePlan(options);
  const pin = { version: 1, input_pin: options.inputPin, runtime_image_digest: hashPlan(plan), effective_environment_hash: hash(plan.configuration) };
  verifyInputs(options); return { plan, pin };
}
function verifyRuntime({ profile, expected }) {
  validatePin(expected);
  if (!stub() && !same(expected, readProductionPin())) fail('production expected runtime pin differs.');
  if (!profile || profile.version !== 1 || !profile.configuration || profile.image_digest !== expected.runtime_image_digest || E.hashRuntime(profile.root) !== expected.runtime_image_digest || hash(profile.configuration) !== expected.effective_environment_hash) fail('image or environment pin identity differs.');
  if (profile.configuration.hidden_test_environment?.input_hash !== expected.input_pin.input_hash) fail('configuration input pin differs.');
  const embedded = JSON.parse(data(path.join(profile.root, MANIFEST), 8 * 1024 * 1024));
  if (!same(embedded, expected.input_pin)) fail('embedded input pin differs.');
  const output = inventory(profile.root, true);
  if (!stub()) {
    // The pinned base is the ownership authority, not a caller-supplied map.
    const base = readBaseProfile();
    checkBase(base);
    const originals = new Map(inventory(base.root, true).map(row => [row.path, row]));
    for (const row of output) {
      const actual = fs.lstatSync(path.join(profile.root, row.path));
      const original = originals.get(row.path);
      if (original) {
        if (!same(row, original)) fail('preserved base entry differs.');
        const owner = fs.lstatSync(path.join(base.root, row.path));
        if (actual.uid !== owner.uid || actual.gid !== owner.gid) fail('base entry owner differs.');
        originals.delete(row.path);
      } else if (actual.uid !== 0 || actual.gid !== 0) fail('added entry is not root-owned.');
    }
    if (originals.size) fail('preserved base entry is absent.');
  }
}
function cleanup(dir) {
  function writable(file) { if (!fs.lstatSync(file).isDirectory()) return; fs.chmodSync(file, 0o755); for (const n of fs.readdirSync(file)) writable(path.join(file, n)); }
  if (fs.existsSync(dir)) { writable(dir); fs.rmSync(dir, { recursive: true, force: true }); }
}
function buildExtendedRuntime(options) {
  const { base, npm, wheels, inputPin, expected } = options;
  const destination = path.resolve(options.destination);
  if (!inside(SCRATCH, destination) || destination === SCRATCH) fail('destination must be inside the preparation directory.');
  for (const source of [base.root, npm, wheels]) if (inside(path.resolve(source), destination) || inside(destination, path.resolve(source))) fail('destination overlaps an input.');
  if (fs.existsSync(destination)) fail('destination already exists.');
  if (fs.realpathSync(path.dirname(destination)) !== path.dirname(destination)) fail('destination parent is a link.');
  if (!stub()) {
    if (process.getuid?.() !== 0) fail('image build requires root.');
    if (!expected || !same(expected, readProductionPin()) || !same(inputPin, expected.input_pin)) fail('production expected pin is required.');
  }
  const { plan, pin } = derivePin(options);
  if (expected) { validatePin(expected); if (!same(pin, expected)) fail('rebuilt runtime pin differs.'); }
  fs.mkdirSync(destination, { mode: 0o755 });
  fs.chmodSync(destination, 0o755);
  const image = path.join(destination, 'image');
  try {
    const rows = [...plan.entries.values()].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
    for (const row of rows) {
      const to = path.join(image, row.path);
      if (row.type === 'directory') fs.mkdirSync(to, { mode: 0o755 });
      else if (row.type === 'link') fs.symlinkSync(row.target, to);
      else { if (row.content) fs.writeFileSync(to, row.content, { flag: 'wx', mode: row.mode }); else fs.copyFileSync(row.source, to, fs.constants.COPYFILE_EXCL); fs.chmodSync(to, row.mode); }
    }
    if (!stub()) for (const row of rows) {
      const owner = row.source ? fs.lstatSync(row.source) : { uid: 0, gid: 0 };
      // lchown preserves symlink ownership without changing its target.
      fs.lchownSync(path.join(image, row.path), owner.uid, owner.gid);
    }
    for (const row of rows.filter(r => r.type === 'directory').reverse()) fs.chmodSync(path.join(image, row.path), row.mode);
    const output = inventory(image, true), lookup = new Map(output.map(r => [r.path, r]));
    for (const r of plan.originals) if (!same(r, lookup.get(r.path))) fail('copied base entry differs.');
    if (E.hashRuntime(image) !== pin.runtime_image_digest) fail('copied image pin differs.');
    verifyInputs(options);
    const profile = { version: 1, root: image, image_digest: pin.runtime_image_digest, configuration: plan.configuration };
    verifyRuntime({ profile, expected: pin });
    const pending = path.join(destination, 'profile.pending');
    fs.writeFileSync(pending, JSON.stringify(profile, null, 2) + '\n', { flag: 'wx', mode: 0o444 }); fs.chmodSync(pending, 0o444);
    fs.renameSync(pending, path.join(destination, 'profile.json'));
    return { pin, profile };
  } catch (error) { cleanup(destination); throw error; }
}
function readBaseProfile() { return JSON.parse(data(BASE_PROFILE)); }
return {verifyInputs,buildExtendedRuntime,verifyRuntime,readBaseProfile};
}
module.exports={createBuilder};
