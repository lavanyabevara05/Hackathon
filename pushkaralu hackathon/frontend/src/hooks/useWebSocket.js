import { useEffect, useRef, useState } from 'react';
import { getWebSocketUrl } from '../services/api';

export function useWebSocket({ token, enabled = true, onEvent }) {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (!enabled || !token) {
      setConnected(false);
      return undefined;
    }

    let cancelled = false;
    let reconnectTimer = null;
    let pingTimer = null;

    function connect() {
      if (cancelled) return;
      try {
        const ws = new WebSocket(getWebSocketUrl(token));
        wsRef.current = ws;

        ws.onopen = () => {
          if (!cancelled) setConnected(true);
          pingTimer = window.setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send('ping');
            }
          }, 25000);
        };

        ws.onmessage = (event) => {
          if (event.data === 'pong') return;
          try {
            const parsed = JSON.parse(event.data);
            onEventRef.current?.(parsed);
          } catch {
            // Ignore non-JSON heartbeat
          }
        };

        ws.onclose = () => {
          if (pingTimer) clearInterval(pingTimer);
          if (!cancelled) {
            setConnected(false);
            reconnectTimer = window.setTimeout(connect, 4000);
          }
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch {
        if (!cancelled) {
          reconnectTimer = window.setTimeout(connect, 5000);
        }
      }
    }

    connect();

    return () => {
      cancelled = true;
      if (pingTimer) clearInterval(pingTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [token, enabled]);

  return { connected };
}
