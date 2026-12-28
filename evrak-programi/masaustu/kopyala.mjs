import { mkdirSync, copyFileSync } from 'node:fs';
mkdirSync('masaustu/uygulama', { recursive: true }); copyFileSync('dist/Muhurdar.html', 'masaustu/uygulama/Muhurdar.html');
