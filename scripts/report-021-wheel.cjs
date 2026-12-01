// SPDX-License-Identifier: Apache-2.0
'use strict';
// A bounded data reader. No interpreter, installer or package code is invoked.
const zlib = require('node:zlib');
const { sha256 } = require('../lib/canonical');
const fail = message => { throw Error('Wheel ' + message); };
const MAX_FILE = 64 * 1024 * 1024, MAX_TOTAL = 256 * 1024 * 1024;
function safeName(name) {
  if (typeof name !== 'string' || !name || name.length > 1024 || !/^[A-Za-z0-9_@.+/ -]+$/.test(name) || name.split('/').some(p => !p || p === '.' || p === '..') || name.split('/').length > 32) fail('path is unsafe.');
  return name;
}
const table = Array.from({ length: 256 }, (_, value) => {
  for (let i = 0; i < 8; i++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  return value >>> 0;
});
function crc32(bytes) { let n = 0xffffffff; for (const byte of bytes) n = (n >>> 8) ^ table[(n ^ byte) & 255]; return (n ^ 0xffffffff) >>> 0; }
function zipEntries(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 22 || bytes.length > MAX_FILE) fail('archive size is invalid.');
  let end = bytes.length - 22;
  while (end >= Math.max(0, bytes.length - 65557) && bytes.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < Math.max(0, bytes.length - 65557)) fail('ZIP end record is absent.');
  if (end + 22 + bytes.readUInt16LE(end + 20) !== bytes.length || bytes.readUInt16LE(end + 4) || bytes.readUInt16LE(end + 6)) fail('ZIP layout is unsupported.');
  const count = bytes.readUInt16LE(end + 10), size = bytes.readUInt32LE(end + 12), start = bytes.readUInt32LE(end + 16);
  if (!count || count > 20000 || count !== bytes.readUInt16LE(end + 8) || start + size !== end) fail('ZIP directory is invalid.');
  const rows = [], names = new Set(), spans = []; let at = start, expanded = 0;
  for (let i = 0; i < count; i++) {
    if (at + 46 > end || bytes.readUInt32LE(at) !== 0x02014b50) fail('ZIP directory entry is invalid.');
    const flags = bytes.readUInt16LE(at + 8), method = bytes.readUInt16LE(at + 10), crc = bytes.readUInt32LE(at + 16);
    const packed = bytes.readUInt32LE(at + 20), length = bytes.readUInt32LE(at + 24), n = bytes.readUInt16LE(at + 28), extra = bytes.readUInt16LE(at + 30), comment = bytes.readUInt16LE(at + 32);
    const offset = bytes.readUInt32LE(at + 42), unixMode = bytes.readUInt32LE(at + 38) >>> 16;
    if ((flags & ~(0x800 | 8)) || ![0, 8].includes(method) || bytes.readUInt16LE(at + 34) || length > MAX_FILE || (expanded += length) > MAX_TOTAL || at + 46 + n + extra + comment > end) fail('ZIP flags, compression or size is unsupported.');
    const raw = bytes.subarray(at + 46, at + 46 + n), name = raw.toString('utf8'), directory = name.endsWith('/');
    if (!Buffer.from(name).equals(raw)) fail('path encoding is invalid.');
    const rel = safeName(directory ? name.slice(0, -1) : name), type = unixMode & 0o170000;
    if (names.has(rel)) fail('duplicate destination.'); names.add(rel);
    if (type && type !== (directory ? 0o040000 : 0o100000)) fail('link or special archive member.');
    if (/\.pth$/i.test(rel) || /(?:^|\/)(?:sitecustomize|usercustomize)\.(?:py|pyc|pyo)$/i.test(rel)) fail('startup hook is forbidden.');
    if (offset + 30 > start || bytes.readUInt32LE(offset) !== 0x04034b50 || bytes.readUInt16LE(offset + 6) !== flags || bytes.readUInt16LE(offset + 8) !== method) fail('ZIP local entry differs.');
    const ln = bytes.readUInt16LE(offset + 26), le = bytes.readUInt16LE(offset + 28), data = offset + 30 + ln + le;
    if (data + packed > start || !bytes.subarray(offset + 30, offset + 30 + ln).equals(raw)) fail('ZIP local path or bounds differ.');
    if (!(flags & 8) && (bytes.readUInt32LE(offset + 14) !== crc || bytes.readUInt32LE(offset + 18) !== packed || bytes.readUInt32LE(offset + 22) !== length)) fail('ZIP local size or checksum differs.');
    let stop = data + packed;
    if (flags & 8) {
      if (stop + 12 > start) fail('ZIP descriptor is absent.');
      if (bytes.readUInt32LE(stop) === 0x08074b50) stop += 4;
      if (stop + 12 > start || bytes.readUInt32LE(stop) !== crc || bytes.readUInt32LE(stop + 4) !== packed || bytes.readUInt32LE(stop + 8) !== length) fail('ZIP descriptor differs.');
      stop += 12;
    }
    const payload = bytes.subarray(data, data + packed);
    let content;
    try {
      if (method === 0) content = Buffer.from(payload);
      else { const decoded = zlib.inflateRawSync(payload, { maxOutputLength: Math.max(1, length), info: true }); if (decoded.engine.bytesWritten !== packed) fail('compressed archive has trailing data.'); content = decoded.buffer; }
    } catch { fail('compressed archive is corrupt.'); }
    if (content.length !== length || crc32(content) !== crc || (directory && length)) fail('archive checksum or size differs.');
    spans.push([offset, stop]); rows.push({ path: rel, type: directory ? 'directory' : 'file', mode: directory ? 0o555 : (unixMode & 0o111) ? 0o555 : 0o444, content });
    at += 46 + n + extra + comment;
  }
  if (at !== end) fail('ZIP directory length differs.');
  spans.sort((a, b) => a[0] - b[0]); let cursor = 0;
  for (const [begin, stop] of spans) { if (begin !== cursor) fail('ZIP overlapping or unaccounted data.'); cursor = stop; }
  if (cursor !== start) fail('ZIP payload length differs.');
  const files = new Set(rows.filter(r => r.type === 'file').map(r => r.path));
  for (const row of rows) { const parts = row.path.split('/'); for (let i = 1; i < parts.length; i++) if (files.has(parts.slice(0, i).join('/'))) fail('file and directory collision.'); }
  return rows;
}
function header(text, key) { return text.split(/\r?\n\r?\n/)[0].split(/\r?\n/).filter(l => l.startsWith(key + ': ')).map(l => l.slice(key.length + 2)); }
const normalize = value => value.toLowerCase().replace(/[-_.]+/g, '-');
function readWheel(filename, bytes) {
  const match = /^([A-Za-z0-9_]+)-([0-9][A-Za-z0-9_.]*)-(?:(\d[^-]*)-)?([^-]+)-([^-]+)-([^-]+)\.whl$/.exec(filename);
  if (!match) fail('filename is unsupported.');
  const [, name, version, , python, abi, platform] = match;
  const tags = python.split('.').flatMap(p => abi.split('.').flatMap(a => platform.split('.').map(s => p + '-' + a + '-' + s)));
  const supported = tag => tag === 'py3-none-any' || /^cp39-cp39-(?:manylinux_2_17_x86_64|manylinux2014_x86_64|linux_x86_64)$/.test(tag);
  if (!tags.some(supported)) fail('Python tag is incompatible with CPython 3.9 x86_64.');
  const rows = zipEntries(bytes), info = name + '-' + version + '.dist-info';
  const file = rel => { const row = rows.find(r => r.path === rel && r.type === 'file'); if (!row) fail('metadata file is absent.'); return row.content.toString('utf8'); };
  const meta = file(info + '/METADATA'), wheel = file(info + '/WHEEL');
  if (header(meta, 'Name').length !== 1 || normalize(header(meta, 'Name')[0]) !== normalize(name) || header(meta, 'Version').length !== 1 || header(meta, 'Version')[0] !== version) fail('metadata version or name differs.');
  if (header(wheel, 'Wheel-Version')[0] !== '1.0' || !header(wheel, 'Tag').some(supported) || header(wheel, 'Tag').some(t => !tags.includes(t))) fail('metadata tag differs.');
  // This image accepts the wheelhouse's Python floor, never a Python 3.10+ floor.
  for (const range of header(meta, 'Requires-Python')) for (const clause of range.split(',')) {
    const m = /^\s*(>=|>|<=|<|==|!=)\s*(\d+)\.(\d+)(?:\.(\d+))?\s*$/.exec(clause);
    if (!m) fail('Python version requirement is unsupported.');
    const want = [Number(m[2]), Number(m[3]), Number(m[4] || 0)], actual = [3, 9, 0];
    const cmp = actual.reduce((c, x, i) => c || Math.sign(x - want[i]), 0);
    if (!({ '>=': cmp >= 0, '>': cmp > 0, '<=': cmp <= 0, '<': cmp < 0, '==': cmp === 0, '!=': cmp !== 0 })[m[1]]) fail('Python version requirement is incompatible.');
  }
  const records = new Map();
  for (const line of file(info + '/RECORD').trimEnd().split(/\r?\n/)) {
    const parts = line.split(','); if (parts.length !== 3 || records.has(parts[0])) fail('RECORD is invalid.');
    records.set(parts[0], parts.slice(1));
  }
  for (const row of rows.filter(r => r.type === 'file')) {
    const record = records.get(row.path); if (!record) fail('RECORD omits a file.');
    if (row.path === info + '/RECORD') { if (record[0] || record[1]) fail('RECORD self entry differs.'); }
    else if (record[0] !== 'sha256=' + Buffer.from(sha256(row.content), 'hex').toString('base64url') || record[1] !== String(row.content.length)) fail('RECORD checksum differs.');
    records.delete(row.path);
  }
  if (records.size) fail('RECORD contains an unknown file.');
  for (const row of rows) if (row.path.split('/')[0].endsWith('.data')) fail('wheel data relocation is unsupported.');
  return { name: normalize(name), version, rows };
}
module.exports = { readWheel, safeName };
