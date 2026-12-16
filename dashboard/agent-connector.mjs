#!/usr/bin/env node
/**
 * Spidy AI Kit Local Agent
 *
 * Runs on the user's local machine and connects to the cloud dashboard.
 * Handles all filesystem and CLI operations, returning results to the cloud UI.
 *
 * Usage: node dashboard/agent-connector.mjs [--url https://...] [--port 4477]
 */

import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const KIT = path.resolve(HERE, '..');

// Configuration
const CLOUD_URL = process.env.CLOUD_DASHBOARD_URL || 'wss://localhost:3000/agent-connect';
const LOCAL_PORT = parseInt(process.env.AGENT_PORT || '4477');
const LOG_LEVEL = process.env.AGENT_LOG_LEVEL || 'info';
const RECONNECT_DELAY = 3000; // 3 seconds
const MAX_RECONNECT_DELAY = 30000; // 30 seconds
const COMMAND_TIMEOUT = 30000; // 30 seconds for CLI commands

// Logging
const log = {
  info: (msg, data) => console.log(`[${new Date().toISOString()}] ℹ️  ${msg}`, data || ''),
  error: (msg, err) => console.error(`[${new Date().toISOString()}] ❌ ${msg}`, err || ''),
  debug: (msg, data) => LOG_LEVEL === 'debug' && console.log(`[${new Date().toISOString()}] 🔍 ${msg}`, data || ''),
  success: (msg, data) => console.log(`[${new Date().toISOString()}] ✅ ${msg}`, data || '')
};

// State
let ws = null;
let reconnectAttempt = 0;
let messageQueue = [];
let pendingRequests = new Map();
let messageId = 0;

// ============================================================================
// Action Handlers
// ============================================================================

async function handleAction(action, params) {
  try {
    switch (action) {
      case 'ping':
        return { pong: true };

      case 'read-file':
        return await readFile(params.path);

      case 'list-files':
        return await listFiles(params.path);

      case 'list-repos':
        return await listRepos(params.root);

      case 'run-command':
        return await runCommand(params.command, params.cwd, params.timeout);

      case 'claude-command':
        return await runClaudeCommand(params.args, params.cwd);

      case 'git-command':
        return await runGitCommand(params.args, params.cwd);

      case 'get-file-stats':
        return await getFileStats(params.path);

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  } catch (err) {
    throw new Error(`${action} failed: ${err.message}`);
  }
}

async function readFile(filePath) {
  validatePath(filePath);
  const content = await fs.promises.readFile(filePath, 'utf8');
  return {
    path: filePath,
    content,
    size: content.length,
    lines: content.split('\n').length
  };
}

async function listFiles(dirPath) {
  validatePath(dirPath);
  const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  return {
    path: dirPath,
    files: entries
      .filter(e => !e.name.startsWith('.'))
      .map(e => ({
        name: e.name,
        type: e.isDirectory() ? 'dir' : 'file',
        path: path.join(dirPath, e.name)
      }))
      .sort((a, b) => (b.type === 'dir' ? 1 : -1) - (a.type === 'dir' ? 1 : -1) || a.name.localeCompare(b.name))
  };
}

async function listRepos(rootPath) {
  if (!fs.existsSync(rootPath)) {
    return { repos: [], error: `Root path does not exist: ${rootPath}` };
  }

  const repos = [];
  const entries = await fs.promises.readdir(rootPath, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

    const repoPath = path.join(rootPath, entry.name);
    const gitDir = path.join(repoPath, '.git');

    if (fs.existsSync(gitDir)) {
      try {
        const branch = await getCurrentBranch(repoPath);
        repos.push({
          name: entry.name,
          path: repoPath,
          branch,
          remote: await getRemote(repoPath)
        });
      } catch {
        // Skip repos we can't access
      }
    }
  }

  return { repos: repos.sort((a, b) => a.name.localeCompare(b.name)) };
}

async function runCommand(command, cwd, timeout) {
  validateCommand(command);

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error(`Command timeout after ${timeout || COMMAND_TIMEOUT}ms`));
    }, timeout || COMMAND_TIMEOUT);

    const proc = spawn(command, [], {
      shell: true,
      cwd: cwd && fs.existsSync(cwd) ? cwd : process.cwd(),
      timeout: timeout || COMMAND_TIMEOUT
    });

    let stdout = '';
    let stderr = '';

    proc.stdout?.on('data', (data) => { stdout += data; });
    proc.stderr?.on('data', (data) => { stderr += data; });

    proc.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        stdout: stdout.slice(0, 100000), // 100KB max
        stderr: stderr.slice(0, 100000),
        code
      });
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

async function runClaudeCommand(args, cwd) {
  const { spawnSync: sync } = await import('node:child_process');

  try {
    const result = sync('claude', args || [], {
      cwd: cwd && fs.existsSync(cwd) ? cwd : process.cwd(),
      encoding: 'utf8',
      timeout: 60000,
      maxBuffer: 10 * 1024 * 1024 // 10MB
    });

    return {
      stdout: result.stdout?.slice(0, 100000) || '',
      stderr: result.stderr?.slice(0, 100000) || '',
      code: result.status || 0
    };
  } catch (err) {
    return {
      stdout: '',
      stderr: err.message,
      code: 1
    };
  }
}

async function runGitCommand(args, cwd) {
  return runCommand(`git ${args.join(' ')}`, cwd);
}

async function getFileStats(filePath) {
  validatePath(filePath);
  const stats = await fs.promises.stat(filePath);
  return {
    path: filePath,
    size: stats.size,
    modified: stats.mtime.toISOString(),
    isDirectory: stats.isDirectory(),
    isFile: stats.isFile()
  };
}

async function getCurrentBranch(cwd) {
  try {
    const result = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd,
      encoding: 'utf8'
    });
    return result.stdout?.trim() || 'unknown';
  } catch {
    return 'unknown';
  }
}

async function getRemote(cwd) {
  try {
    const result = spawnSync('git', ['config', '--get', 'remote.origin.url'], {
      cwd,
      encoding: 'utf8'
    });
    return result.stdout?.trim() || null;
  } catch {
    return null;
  }
}

// ============================================================================
// Validation & Security
// ============================================================================

function validatePath(filePath) {
  // Prevent directory traversal
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(process.cwd())) {
    throw new Error('Access denied: path outside current directory');
  }
}

function validateCommand(command) {
  // Basic validation - no shell metacharacters or dangerous commands
  const dangerousPatterns = [
    /[;&|`$(){}[\]]/,
    /rm\s+-rf/,
    /mkfs/,
    /dd\s+if=/
  ];

  if (dangerousPatterns.some(p => p.test(command))) {
    throw new Error('Command contains forbidden characters or operations');
  }
}

// ============================================================================
// WebSocket Connection
// ============================================================================

function connect() {
  log.info(`Connecting to cloud dashboard at ${CLOUD_URL}`);

  ws = new WebSocket(CLOUD_URL);

  ws.on('open', () => {
    log.success('Connected to cloud dashboard');
    reconnectAttempt = 0;

    // Flush queued messages
    while (messageQueue.length > 0) {
      const msg = messageQueue.shift();
      ws.send(JSON.stringify(msg));
    }
  });

  ws.on('message', async (data) => {
    try {
      const msg = JSON.parse(data);
      await handleMessage(msg);
    } catch (err) {
      log.error('Failed to handle message', err);
    }
  });

  ws.on('close', () => {
    log.info('Disconnected from cloud dashboard');
    scheduleReconnect();
  });

  ws.on('error', (err) => {
    log.error('WebSocket error', err.message);
  });
}

async function handleMessage(msg) {
  const { id, action, params } = msg;

  if (!id || !action) {
    log.error('Invalid message format', msg);
    return;
  }

  try {
    log.debug(`Handling action: ${action}`, params);
    const result = await handleAction(action, params || {});
    sendMessage({ id, result, ok: true });
  } catch (err) {
    log.error(`Action failed: ${action}`, err.message);
    sendMessage({ id, error: err.message, ok: false });
  }
}

function sendMessage(msg) {
  const json = JSON.stringify(msg);

  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(json);
  } else {
    messageQueue.push(msg);
    log.debug('Message queued (not connected)', msg.id);
  }
}

function scheduleReconnect() {
  const delay = Math.min(RECONNECT_DELAY * Math.pow(2, reconnectAttempt), MAX_RECONNECT_DELAY);
  reconnectAttempt++;

  log.info(`Reconnecting in ${delay}ms (attempt ${reconnectAttempt})`);

  setTimeout(() => {
    connect();
  }, delay);
}

// ============================================================================
// Startup
// ============================================================================

log.info('🚀 Spidy AI Kit Local Agent Starting');
log.info(`   Cloud URL: ${CLOUD_URL}`);
log.info(`   Local Port: ${LOCAL_PORT}`);
log.info(`   Log Level: ${LOG_LEVEL}`);
log.info(`   Current Directory: ${process.cwd()}`);
log.info(`   AI Kit: ${KIT}`);

connect();

// Graceful shutdown
process.on('SIGINT', () => {
  log.info('Shutting down gracefully...');
  if (ws) ws.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  log.info('Terminating...');
  if (ws) ws.close();
  process.exit(0);
});

log.info('Agent ready. Waiting for cloud dashboard connection...');
