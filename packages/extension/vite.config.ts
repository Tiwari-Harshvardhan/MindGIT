import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';

function copyFolderSync(src: string, dest: string) {
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }
  const entries = readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = resolve(src, entry.name);
    const destPath = resolve(dest, entry.name);
    if (entry.isDirectory()) {
      copyFolderSync(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-assets',
      closeBundle() {
        // Copy manifest.json
        copyFileSync(
          resolve(__dirname, 'manifest.json'),
          resolve(__dirname, 'dist/manifest.json')
        );
        console.log('✅ manifest.json copied to dist');

        // Copy public folder
        const publicSrc = resolve(__dirname, 'public');
        const publicDest = resolve(__dirname, 'dist');
        if (existsSync(publicSrc)) {
          copyFolderSync(publicSrc, publicDest);
          console.log('✅ public folder copied to dist');
        }
      },
    },
  ],
  define: {
    'process.env': {}
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        background: resolve(__dirname, 'src/background/index.ts'),
        content: resolve(__dirname, 'src/content/index.ts'),
        popup: resolve(__dirname, 'src/popup/Popup.html'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'content') {
            return 'src/content/index.js';
          }
          if (chunkInfo.name === 'background') {
            return 'src/background/index.js';
          }
          return 'src/[name]/index.js';
        },
        chunkFileNames: 'src/[name]/[hash].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },
});