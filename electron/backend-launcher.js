const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');

/**
 * Responsible only for starting, waiting on, and stopping the FastAPI backend.
 */
class BackendLauncher {
  constructor(backendConfig) {
    this.config = backendConfig;
    this.process = null;
    this.startedByUs = false;
    this.lastErrorOutput = '';
  }

  getPythonExecutable() {
    const configured = path.join(this.config.root, this.config.pythonRelativePath);
    if (fs.existsSync(configured)) {
      return configured;
    }
    return null;
  }

  waitForHealth() {
    const { host, port, healthPath, healthAttempts, healthIntervalMs } = this.config;
    const url = `http://${host}:${port}${healthPath}`;

    return new Promise((resolve) => {
      let remaining = healthAttempts;

      const tryOnce = () => {
        const req = http.get(url, (res) => {
          res.resume();
          if (res.statusCode && res.statusCode < 500) {
            resolve(true);
            return;
          }
          retry();
        });

        req.on('error', retry);
        req.setTimeout(500, () => {
          req.destroy();
          retry();
        });
      };

      const retry = () => {
        remaining -= 1;
        if (remaining <= 0) {
          resolve(false);
          return;
        }
        setTimeout(tryOnce, healthIntervalMs);
      };

      tryOnce();
    });
  }

  start() {
    if (!fs.existsSync(this.config.root)) {
      return { ok: false, reason: 'missing-root', root: this.config.root };
    }

    const python = this.getPythonExecutable();
    if (!python) {
      return {
        ok: false,
        reason: 'missing-python',
        root: this.config.root,
        pythonRelativePath: this.config.pythonRelativePath,
      };
    }

    const args = [
      '-m',
      'uvicorn',
      this.config.module,
      '--host',
      this.config.host,
      '--port',
      String(this.config.port),
    ];

    this.lastErrorOutput = '';
    this.process = spawn(python, args, {
      cwd: this.config.root,
      stdio: ['ignore', 'ignore', 'pipe'],
      windowsHide: true,
      env: { ...process.env },
    });
    this.startedByUs = true;

    if (this.process.stderr) {
      this.process.stderr.on('data', (chunk) => {
        this.lastErrorOutput += chunk.toString();
        if (this.lastErrorOutput.length > 2000) {
          this.lastErrorOutput = this.lastErrorOutput.slice(-2000);
        }
      });
    }

    this.process.on('error', (error) => {
      this.lastErrorOutput += `\n${error.message}`;
    });

    this.process.on('exit', () => {
      this.process = null;
    });

    return { ok: true };
  }

  async ensureRunning() {
    if (await this.waitForHealth()) {
      return { ok: true, alreadyRunning: true };
    }

    const started = this.start();
    if (!started.ok) {
      return started;
    }

    const healthy = await this.waitForHealth();
    if (!healthy) {
      return {
        ok: false,
        reason: 'unhealthy',
        url: `http://${this.config.host}:${this.config.port}${this.config.healthPath}`,
        details: this.lastErrorOutput.trim(),
      };
    }

    return { ok: true, alreadyRunning: false };
  }

  stop() {
    if (!this.startedByUs || !this.process) {
      return;
    }

    const pid = this.process.pid;
    if (process.platform === 'win32' && pid) {
      spawn('taskkill', ['/pid', String(pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    } else if (!this.process.killed) {
      this.process.kill('SIGTERM');
    }

    this.process = null;
    this.startedByUs = false;
  }
}

module.exports = { BackendLauncher };
