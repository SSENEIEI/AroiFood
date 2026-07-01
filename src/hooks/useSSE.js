'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Custom Hook: Server-Sent Events connection
 * @param {string} url - SSE endpoint URL
 * @param {object} options - { enabled, onUpdate }
 */
export function useSSE(url, options = {}) {
  const { enabled = true, onUpdate } = options;
  const [data, setData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const eventSourceRef = useRef(null);
  const onUpdateRef = useRef(onUpdate);

  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  const connect = useCallback(() => {
    if (!url || !enabled) return;

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener('connected', () => {
      setConnected(true);
      setError(null);
    });

    eventSource.addEventListener('update', (event) => {
      try {
        const parsed = JSON.parse(event.data);
        setData(parsed);
        if (onUpdateRef.current) {
          onUpdateRef.current(parsed);
        }
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    });

    eventSource.onerror = () => {
      setConnected(false);
      setError('การเชื่อมต่อขัดข้อง');
      eventSource.close();

      // Auto-reconnect after 5 seconds
      setTimeout(() => {
        connect();
      }, 5000);
    };
  }, [url, enabled]);

  useEffect(() => {
    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [connect]);

  return { data, connected, error };
}
