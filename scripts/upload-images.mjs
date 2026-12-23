// Usage: npm run images:upload -- ./SAVORA   (folder that holds the IMG-01_... files)
import { v2 as cloudinary } from 'cloudinary';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
const names = ['savora-sachet-packshot','savora-sachet-white','ingredients-flatlay','hero-cookwin-desktop','hero-cookwin-mobile','step-1-buy','step-2-cook','step-3-upload','prize-weekly-hamper','prize-grand-kitchen','countdown-bg','entry-form-side','divider-tomato-strip','entry-01','entry-02','entry-03','entry-04','entry-05','entry-06','entry-07','entry-08','winner-01','winner-02','winner-03','hero-raffle-desktop','hero-raffle-mobile','raffle-code-closeup'];
const dir = process.argv[2] ?? './SAVORA';
const files = readdirSync(dir);
for (const [n, name] of names.entries()) {
  const tag = `IMG-${String(n + 1).padStart(2, '0')}_`;
  const file = files.find((f) => f.startsWith(tag));
  if (!file) { console.warn(`missing ${tag}`); continue; }
  const r = await cloudinary.uploader.upload(join(dir, file), { public_id: `savora/${name}`, overwrite: true, resource_type: 'image' });
  console.log(`${tag} -> ${r.public_id}`);
}
