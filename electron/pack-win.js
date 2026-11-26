const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const finalOutDir = path.join(projectRoot, 'desktop-build');
const stagingOutDir = path.join(os.tmpdir(), 'task-manager-portal-desktop');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      CSC_IDENTITY_AUTO_DISCOVERY: 'false',
    },
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function copyArtifacts() {
  ensureDir(finalOutDir);

  const artifacts = fs
    .readdirSync(stagingOutDir)
    .filter((name) => name.toLowerCase().endsWith('.exe'));

  if (artifacts.length === 0) {
    console.error(`No .exe files found in staging folder: ${stagingOutDir}`);
    process.exit(1);
  }

  for (const name of artifacts) {
    const from = path.join(stagingOutDir, name);
    const to = path.join(finalOutDir, name);
    fs.copyFileSync(from, to);
    console.log(`Copied ${name} -> desktop-build/${name}`);
  }
}

ensureDir(stagingOutDir);

run('npx', [
  'electron-builder',
  '--win',
  `--config.directories.output=${stagingOutDir}`,
]);

copyArtifacts();
console.log(`\nDesktop artifacts ready in: ${finalOutDir}`);
