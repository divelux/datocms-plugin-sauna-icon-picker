// Checks the rules from https://www.datocms.com/docs/plugin-sdk/publishing-to-marketplace
// against package.json and the files `npm pack` would publish. Run after `npm run build`.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const dato = pkg.datoCmsPlugin;

assert.ok(pkg.name.startsWith('datocms-plugin-'), 'name must start with datocms-plugin-');
assert.ok(pkg.version && pkg.description, 'version and description are required');
assert.ok(pkg.keywords.includes('datocms-plugin'), 'keywords must contain datocms-plugin');
assert.ok(dato && dato.title && dato.entryPoint, 'datoCmsPlugin.title and entryPoint are required');
assert.ok(Array.isArray(dato.permissions), 'datoCmsPlugin.permissions is required');
assert.match(dato.coverImage, /\.(png|webp|gif|jpe?g)$/, 'cover must be png/webp/gif/jpg');
assert.match(dato.previewImage, /\.(png|webp|gif|jpe?g|mp4|mov)$/, 'preview must be an image or a short video');

const packed = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { encoding: 'utf8' }))[0];
const files = new Set(packed.files.map((f) => f.path));
for (const rel of [dato.entryPoint, dato.coverImage, dato.previewImage]) {
  assert.ok(!rel.startsWith('/') && !rel.startsWith('.'), `${rel} must be relative to the package root`);
  assert.ok(files.has(rel), `${rel} must be in the published package`);
}

// The entry point is served from plugins-cdn.datocms.com/<name>@<version>/, so every asset must be a relative URL.
const html = readFileSync(dato.entryPoint, 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
assert.ok(refs.length >= 1, 'entry point loads no script');
for (const ref of refs) {
  assert.ok(ref.startsWith('./'), `asset ${ref} must be a relative path`);
  const path = 'dist/' + ref.slice(2);
  assert.ok(existsSync(path) && files.has(path), `${path} must exist and be published`);
}

// Image sizes: cover is a 1200x800 banner.
const png = readFileSync(dato.coverImage);
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 800);

console.log(`package-check: ok (${files.size} files, ${(packed.size / 1024).toFixed(0)} kB packed)`);
