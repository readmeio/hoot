// Stores who you're logged in as, per Hoot server, so you can be logged into your local server and
// production at the same time. Hoot has no passwords (see `middleware/authorization.js`), so a
// session is just a username.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const configDir = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'hoot');

export const configPath = path.join(configDir, 'config.json');

function read() {
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch {
    return {};
  }
}

function write(config) {
  fs.mkdirSync(configDir, { recursive: true });
  fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
}

export function getSession(baseUrl) {
  return read().sessions?.[baseUrl] || null;
}

export function setSession(baseUrl, session) {
  const config = read();
  config.sessions = { ...config.sessions, [baseUrl]: session };
  write(config);
}

export function clearSession(baseUrl) {
  const config = read();
  if (!config.sessions?.[baseUrl]) return false;

  delete config.sessions[baseUrl];
  write(config);
  return true;
}
