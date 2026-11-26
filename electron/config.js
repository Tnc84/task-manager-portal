const fs = require('fs');
const path = require('path');

const CONFIG_FILE = path.join(__dirname, 'backend.config.json');

function resolvePath(value) {
  if (!value) {
    throw new Error('Path value is required in backend.config.json');
  }
  return path.isAbsolute(value) ? path.normalize(value) : path.resolve(__dirname, value);
}

/**
 * Loads and resolves desktop runtime settings.
 * Single source of truth: backend.config.json
 */
function loadConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    throw new Error(`Missing config file: ${CONFIG_FILE}`);
  }

  const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));

  if (!raw.backend || !raw.frontend || !raw.window) {
    throw new Error('backend.config.json must define backend, frontend, and window sections');
  }

  return {
    backend: {
      root: resolvePath(raw.backend.root),
      host: raw.backend.host,
      port: Number(raw.backend.port),
      healthPath: raw.backend.healthPath,
      module: raw.backend.module,
      healthAttempts: Number(raw.backend.healthAttempts),
      healthIntervalMs: Number(raw.backend.healthIntervalMs),
      pythonRelativePath:
        process.platform === 'win32' ? raw.backend.python.win : raw.backend.python.unix,
    },
    frontend: {
      host: raw.frontend.host,
      port: Number(raw.frontend.port),
      distPath: resolvePath(raw.frontend.distRelativePath),
    },
    window: {
      width: Number(raw.window.width),
      height: Number(raw.window.height),
      minWidth: Number(raw.window.minWidth),
      minHeight: Number(raw.window.minHeight),
      title: raw.window.title,
      iconPath: resolvePath(raw.window.iconRelativePath),
    },
  };
}

module.exports = { loadConfig, CONFIG_FILE };
