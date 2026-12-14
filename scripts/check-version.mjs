
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const failures = [];
const check = (label, actual, expected) => {
  if (actual !== expected) {
    failures.push(`${label}: expected "${expected}", got "${actual}"`);
  }
};

const pkg = JSON.parse(read('package.json'));
const version = pkg.version;

const tauri = JSON.parse(read('src-tauri/tauri.conf.json'));
check('tauri.conf.json version', tauri.version, version);

const cargo = read('src-tauri/Cargo.toml');
const cargoVersion = cargo.match(/\[package\][\s\S]*?version = "([^"]+)"/)?.[1];
check('Cargo.toml [package] version', cargoVersion, version);

const appConfig = read('src/config/app.ts');
const appVersion = appConfig.match(/APP_VERSION = '([^']+)'/)?.[1];
check('src/config/app.ts APP_VERSION', appVersion, version);

try {
  const lock = JSON.parse(read('package-lock.json'));
  check('package-lock.json version', lock.version, version);
  check(
    'package-lock.json packages[""].version',
    lock.packages?.['']?.version,
    version,
  );
} catch {
  failures.push('package-lock.json is missing or invalid');
}

if (failures.length > 0) {
  console.error('❌ Version mismatch:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`✅ All manifests report version ${version}`);
