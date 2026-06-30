import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, '../..');

function copyFolderSync(src, dest) {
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

try {
  // Copy manifest.json
  const manifestSrc = resolve(__dirname, 'manifest.json');
  const manifestDest = resolve(__dirname, 'dist/manifest.json');
  if (existsSync(manifestSrc)) {
    copyFileSync(manifestSrc, manifestDest);
    console.log('✅ manifest.json copied to dist');
  }

  // Copy public folder
  const publicSrc = resolve(__dirname, 'public');
  const publicDest = resolve(__dirname, 'dist');
  if (existsSync(publicSrc)) {
    copyFolderSync(publicSrc, publicDest);
    console.log('✅ public folder copied to dist');
  }

  console.log('✅ All assets copied successfully!');
} catch (error) {
  console.error('❌ Error copying assets:', error.message);
  process.exit(1);
}