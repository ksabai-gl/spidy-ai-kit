/**
 * WebSocket Client for Cloud Dashboard
 *
 * Communicates with the local agent via WebSocket.
 * Provides a simple promise-based API for executing actions.
 */

class AgentClient {
  constructor(agentUrl) {
    this.agentUrl = agentUrl;
    this.ws = null;
    this.pendingRequests = new Map();
    this.messageId = 0;
    this.listeners = [];
    this.reconnectAttempts = 0;
    this.maxReconnectDelay = 30000;
    this.baseReconnectDelay = 3000;
    this.isConnected = false;
  }

  /**
   * Connect to the agent
   */
  connect() {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.agentUrl);

        this.ws.onopen = () => {
          console.log('✅ Connected to local agent');
          this.isConnected = true;
          this.reconnectAttempts = 0;
          this.emit('connect', { status: 'connected' });
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            this.handleMessage(msg);
          } catch (err) {
            console.error('Failed to parse message:', err);
          }
        };

        this.ws.onclose = () => {
          console.log('❌ Disconnected from agent');
          this.isConnected = false;
          this.emit('disconnect', { status: 'disconnected' });
          this.scheduleReconnect();
        };

        this.ws.onerror = (err) => {
          console.error('WebSocket error:', err);
          this.emit('error', { error: err.message });
          reject(err);
        };
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Reconnect with exponential backoff
   */
  scheduleReconnect() {
    const delay = Math.min(
      this.baseReconnectDelay * Math.pow(2, this.reconnectAttempts),
      this.maxReconnectDelay
    );
    this.reconnectAttempts++;

    console.log(`⏱️  Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    this.emit('reconnecting', {
      attempt: this.reconnectAttempts,
      delayMs: delay
    });

    setTimeout(() => {
      this.connect().catch(() => {
        // Will schedule another retry on failure
      });
    }, delay);
  }

  /**
   * Handle incoming messages from agent
   */
  handleMessage(msg) {
    const { id, result, error, ok } = msg;

    if (!id) return;

    const pending = this.pendingRequests.get(id);
    if (!pending) {
      console.warn(`Received message for unknown request: ${id}`);
      return;
    }

    this.pendingRequests.delete(id);

    if (ok && result !== undefined) {
      pending.resolve(result);
    } else if (error) {
      pending.reject(new Error(error));
    } else {
      pending.reject(new Error('Invalid response format'));
    }

    // Clear timeout
    if (pending.timeout) {
      clearTimeout(pending.timeout);
    }
  }

  /**
   * Send a message and wait for response
   */
  async send(action, params = {}, timeoutMs = 30000) {
    if (!this.isConnected) {
      throw new Error('Not connected to agent');
    }

    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error(`Action timeout: ${action}`));
      }, timeoutMs);

      this.pendingRequests.set(id, {
        resolve,
        reject,
        timeout,
        action,
        createdAt: Date.now()
      });

      try {
        this.ws.send(JSON.stringify({ id, action, params }));
      } catch (err) {
        this.pendingRequests.delete(id);
        clearTimeout(timeout);
        reject(err);
      }
    });
  }

  /**
   * Public API methods
   */

  async ping() {
    return this.send('ping');
  }

  async readFile(filePath) {
    return this.send('read-file', { path: filePath });
  }

  async listFiles(dirPath) {
    return this.send('list-files', { path: dirPath });
  }

  async listRepos(rootPath) {
    return this.send('list-repos', { root: rootPath });
  }

  async runCommand(command, cwd = null, timeout = 30000) {
    return this.send('run-command', { command, cwd, timeout }, timeout + 1000);
  }

  async runClaudeCommand(args, cwd = null) {
    return this.send('claude-command', { args, cwd }, 60000);
  }

  async runGitCommand(args, cwd = null) {
    return this.send('git-command', { args, cwd });
  }

  async getFileStats(filePath) {
    return this.send('get-file-stats', { path: filePath });
  }

  /**
   * Event handling
   */

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event, callback) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  emit(event, data) {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach(callback => {
      try {
        callback(data);
      } catch (err) {
        console.error(`Error in listener for ${event}:`, err);
      }
    });
  }

  /**
   * Utilities
   */

  getStats() {
    return {
      connected: this.isConnected,
      pendingRequests: this.pendingRequests.size,
      reconnectAttempts: this.reconnectAttempts,
      agentUrl: this.agentUrl
    };
  }

  close() {
    if (this.ws) {
      this.ws.close();
    }
  }
}

// Export for use in browser or Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AgentClient;
} else if (typeof window !== 'undefined') {
  window.AgentClient = AgentClient;
}
