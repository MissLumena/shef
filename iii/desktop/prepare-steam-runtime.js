const fs = require('fs');
const path = require('path');

const targetDir = path.join(process.cwd(), 'steam-runtime');
fs.mkdirSync(targetDir, { recursive: true });

const sdk = process.env.STEAMWORKS_SDK;
const candidates = [
  sdk && path.join(sdk, 'redistributable_bin', 'win64', 'steam_api64.dll'),
  sdk && path.join(sdk, 'redistributable_bin', 'steam_api64.dll'),
  path.join(process.cwd(), 'steam_api64.dll'),
];

const source = candidates.find((candidate) => candidate && fs.existsSync(candidate));
if (!source) {
  console.warn('Steamworks runtime not found. Set STEAMWORKS_SDK or place steam_api64.dll in the project root.');
  process.exit(0);
}

fs.copyFileSync(source, path.join(targetDir, 'steam_api64.dll'));
fs.copyFileSync(source, path.join(process.cwd(), 'steam_api64.dll'));
console.log(`Copied Steamworks runtime from ${source}`);
