// Hybrid WebSocket client for Valehaven Online.
// Automatically connects if a live server is serving /ws, and gracefully switches to solo+AI mode otherwise.

export class NetworkClient {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.ws = null;
    this.mode = 'connecting'; // 'online' | 'offline' | 'connecting'
    this.playerId = null;
    this.pingMs = null;
    this.pingTimer = null;
    this.lastSend = 0;
  }

  getCandidateUrl() {
    const params = new URLSearchParams(window.location.search);
    const custom = params.get('server');
    if (custom) return custom;
    if (location.protocol === 'file:') return null;
    const host = location.hostname;
    // Do not spam failed WS errors on static GitHub Pages host unless ?server= is passed.
    if (host.endsWith('github.io') || host.endsWith('noleunja.com')) return null;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${location.host}/ws`;
  }

  connect(profile) {
    const url = this.getCandidateUrl();
    if (!url) {
      this.setMode('offline');
      return;
    }

    this.close();
    this.setMode('connecting');

    let opened = false;
    let settled = false;
    const timeout = setTimeout(() => {
      if (!opened && !settled) {
        settled = true;
        try { this.ws?.close(); } catch {}
        this.setMode('offline');
      }
    }, 1800);

    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.addEventListener('open', () => {
        opened = true;
        settled = true;
        clearTimeout(timeout);
        this.setMode('online');
        this.send({ type: 'join', name: profile.name, classId: profile.classId, level: profile.level });
        this.pingTimer = setInterval(() => {
          this.send({ type: 'ping', t: Date.now() });
        }, 4000);
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'pong') {
            this.pingMs = Math.max(1, Date.now() - msg.t);
            this.handlers.onStatus?.(this.mode, this.pingMs);
            return;
          }
          if (msg.type === 'welcome') {
            this.playerId = msg.id;
          }
          this.handlers.onMessage?.(msg);
        } catch {
          // Ignore malformed packet
        }
      });

      ws.addEventListener('close', () => {
        clearTimeout(timeout);
        if (this.pingTimer) {
          clearInterval(this.pingTimer);
          this.pingTimer = null;
        }
        if (!settled || this.mode === 'online') {
          settled = true;
          this.setMode('offline');
        }
      });

      ws.addEventListener('error', () => {
        clearTimeout(timeout);
        if (!opened && !settled) {
          settled = true;
          this.setMode('offline');
        }
      });
    } catch {
      clearTimeout(timeout);
      this.setMode('offline');
    }
  }

  setMode(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    this.handlers.onStatus?.(mode, this.pingMs);
  }

  send(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  sendState(state) {
    const now = performance.now();
    if (now - this.lastSend < 65) return;
    this.lastSend = now;
    this.send({ type: 'state', ...state });
  }

  close() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.ws) {
      try { this.ws.close(); } catch {}
      this.ws = null;
    }
  }
}
