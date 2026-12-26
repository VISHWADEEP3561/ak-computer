// Puts the photos where the website can use them.
// photos/name.webp.txt (a photo saved as text) and photos/name.webp (a normal photo) both work; the normal one wins.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const from = new URL('../photos/', import.meta.url), to = new URL('../public/', import.meta.url);
mkdirSync(to, { recursive: true });
const files = readdirSync(from).sort((a, b) => b.endsWith('.txt') - a.endsWith('.txt'));
for (const f of files) {
  const raw = readFileSync(new URL(f, from));
  writeFileSync(new URL(f.replace(/\.txt$/, ''), to), f.endsWith('.txt') ? Buffer.from(raw.toString(), 'base64') : raw);
}
