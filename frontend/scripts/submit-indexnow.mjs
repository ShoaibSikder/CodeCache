import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE } from '../src/lib/site.js';

const frontendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const keyFile = path.join(frontendRoot, 'public', 'indexnow-key.txt');
const key = (await readFile(keyFile, 'utf8')).trim();
const host = new URL(SITE.origin).host;
const submitted = process.argv.slice(2);

if (!/^[a-f0-9]{32}$/.test(key)) throw new Error('The hosted IndexNow key must be 32 lowercase hexadecimal characters.');
if (!submitted.length) throw new Error('Pass one or more deployed CodeCache page URLs to submit.');

const urlList = submitted.map((value) => {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.host !== host || url.hash) {
    throw new Error(`Only deployed HTTPS URLs on ${host} can be submitted.`);
  }
  return url.href;
});

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `${SITE.origin}/indexnow-key.txt`,
    urlList,
  }),
});

if (!response.ok) {
  const message = (await response.text()).slice(0, 500);
  throw new Error(`IndexNow returned HTTP ${response.status}${message ? `: ${message}` : ''}`);
}
console.log(`IndexNow accepted ${urlList.length} URL(s) (HTTP ${response.status}).`);
