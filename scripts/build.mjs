import { mkdir, copyFile, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.resolve(root, 'dist');
if (path.dirname(output) !== path.resolve(root) || path.basename(output) !== 'dist') throw new Error('Unsafe build output path.');
// dist is generated only; never traverse or remove source/archive/user-data paths.
await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, 'src'), { recursive: true });
await copyFile(path.join(root, 'index.html'), path.join(output, 'index.html'));
for (const file of await readdir(path.join(root, 'src'))) {
  if (!/\.(js|css)$/.test(file)) continue;
  await copyFile(path.join(root, 'src', file), path.join(output, 'src', file));
}
console.log('Built dist/index.html and dist/src/ from source.');
