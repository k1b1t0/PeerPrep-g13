const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Paths to .env files that need synchronization
const envFiles = [
  path.join(__dirname, '..', 'backend', 'question-service', '.env'),
  path.join(__dirname, '..', 'backend', 'collaboration-service', '.env'),
  // Additional services
  path.join(__dirname, '..', 'backend', 'user-service', '.env'),
  path.join(__dirname, '..', 'backend', 'matching-service', '.env'),
];

// Function to read .env into an object
function parseEnv(content) {
  const lines = content.split('\n');
  const env = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    env[key] = value;
  }
  return env;
}

// Function to serialize env object back to string
function serializeEnv(env) {
  return Object.entries(env)
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
}

// Determine the primary JWT secret (prefer the first file that already has a non‑placeholder value)
let primarySecret = null;
for (const file of envFiles) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const env = parseEnv(content);
  const secret = env['JWT_SECRET'];
  if (secret && secret !== 'your_jwt_secret_here' && secret !== 'your-jwt-secret-here') {
    primarySecret = secret;
    break;
  }
}

// If none found, generate a secure random secret (256‑bit base64)
if (!primarySecret) {
  primarySecret = crypto.randomBytes(32).toString('base64');
  console.log('Generated new JWT secret');
}

// Update each .env file with the determined secret
for (const file of envFiles) {
  let env = {};
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    env = parseEnv(content);
  }
  if (env['JWT_SECRET'] !== primarySecret) {
    env['JWT_SECRET'] = primarySecret;
    const newContent = serializeEnv(env);
    fs.writeFileSync(file, newContent, 'utf8');
    console.log(`Updated JWT_SECRET in ${file}`);
  } else {
    console.log(`JWT_SECRET already up‑to‑date in ${file}`);
  }
}
