// Web uygulamasını (public/takvim) mobil projeye kopyalar. Tek kaynak public/takvim klasörüdür.
import { cpSync, rmSync } from 'node:fs';
const kaynak = new URL('../public/takvim/', import.meta.url), hedef = new URL('./www/', import.meta.url);
rmSync(hedef, { recursive: true, force: true });
cpSync(kaynak, hedef, { recursive: true, filter: (y) => !/(sw\.js|\.webmanifest|\.png)$/.test(y) });
