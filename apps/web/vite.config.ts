import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const root = fileURLToPath(new URL('.', import.meta.url));

/** Generate an exact release precache, without a runtime dependency or scope outside the app. */
function nextBandPwa(): Plugin {
  return {
    name: 'nextband-pwa',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const publicDir = join(root, 'public');
      if(!existsSync(join(publicDir,'dictionary/manifest.json')))throw Error('Dictionary assets missing. Run python -m pip install PyYAML==6.0.3 and npm run dictionary:prepare before building.');
      const publicFiles: string[] = [];
      function walk(dir: string) {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
          const path = join(dir, entry.name);
          if (entry.isDirectory()) walk(path);
          else publicFiles.push(relative(publicDir, path).split('\\').join('/'));
        }
      }
      walk(publicDir);
      const files = [...new Set(['index.html', ...Object.keys(bundle), ...publicFiles])]
        .filter(file => !file.endsWith('.map') && !file.endsWith('.txt') && !file.startsWith('listening/full/') && (!file.startsWith('dictionary/') || file === 'dictionary/manifest.json'))
        .sort();
      const template = readFileSync(join(root, 'pwa-worker.js'), 'utf8');
      const hash = createHash('sha256').update(template);
      // Vite names most resources with content hashes; also include stable public resources.
      for (const file of files) {
        hash.update(file);
        const output = bundle[file];
        if (output) hash.update(output.type === 'chunk' ? output.code : output.source);
        else if (publicFiles.includes(file)) hash.update(readFileSync(join(publicDir, file)));
        else if (file === 'index.html') hash.update(readFileSync(join(root, 'index.html')));
      }
      const source = template
        .replace('__NB_VERSION__', JSON.stringify(hash.digest('hex').slice(0, 20)))
        .replace('__NB_FILES__', JSON.stringify(files));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  base: process.env.VITE_APP_BASE || '/',
  plugins: [react(), nextBandPwa()],
  server: { port: 5173, host: true },
});
