import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import release from '../firmware.json' with { type: 'json' };

const upstream = 'https://github.com/arthubhub/meshcore-cardputer';
const { images, tag } = release;
const directory = new URL(`../public/firmware/${tag}/`, import.meta.url);
const digest = (buffer) => createHash('sha256').update(buffer).digest('hex');

await mkdir(directory, { recursive: true });

await Promise.all(images.map(async ({ id, name, asset, sha256 }) => {
  const file = new URL(asset, directory);
  const cached = await readFile(file).catch((error) => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });

  if (!cached || digest(cached) !== sha256) {
    const response = await fetch(`${upstream}/releases/download/${tag}/${asset}`, {
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error(`${asset}: GitHub returned HTTP ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (digest(buffer) !== sha256) throw new Error(`${asset}: SHA-256 mismatch`);
    await writeFile(file, buffer);
  }

  const manifest = {
    name: `MeshCore for Cardputer ADV – ${name}`,
    version: tag.replace('meshcore-cardputer-', ''),
    new_install_prompt_erase: true,
    new_install_improv_wait_time: 0,
    builds: [{ chipFamily: 'ESP32-S3', parts: [{ path: asset, offset: 0 }] }],
  };
  await writeFile(new URL(`${id}.json`, directory), JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Verified ${asset}`);
}));
