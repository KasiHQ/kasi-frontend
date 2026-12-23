import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || '';
const SESSION_KEY = 'kasi_analytics_session';
const SESSION_TS_KEY = 'kasi_analytics_session_ts';
const SESSION_TTL_MS = 30 * 60 * 1000; // 30-minute rolling session window

const generateSessionId = () => {
  try {
    if (window.crypto && window.crypto.randomUUID) {
      return window.crypto.randomUUID();
    }
  } catch {
    // ignore
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const getOrRefreshSessionId = () => {
  try {
    const now = Date.now();
    let sessionId = localStorage.getItem(SESSION_KEY);
    const lastTs = Number(localStorage.getItem(SESSION_TS_KEY) || 0);

    if (!sessionId || !lastTs || now - lastTs > SESSION_TTL_MS) {
      sessionId = generateSessionId();
      localStorage.setItem(SESSION_KEY, sessionId);
    }
    localStorage.setItem(SESSION_TS_KEY, String(now));
    return sessionId;
  } catch {
    return generateSessionId();
  }
};

export const usePageTracker = () => {
  const location = useLocation();
  const lastPath = useRef('');

  useEffect(() => {
    const currentPath = location.pathname;
    if (lastPath.current === currentPath) {
      return;
    }

    // Exclude internal admin & dev routes from public/merchant traffic analytics
    if (
      currentPath.startsWith('/kasisalienceadministration') ||
      currentPath.startsWith('/dev/') ||
      currentPath === '/mascot-lab'
    ) {
      return;
    }

    lastPath.current = currentPath;
    const sessionId = getOrRefreshSessionId();

    const payload = JSON.stringify({
      path: currentPath,
      referrer: document.referrer || '',
      session_id: sessionId,
    });

    // Use lightweight fetch with keepalive so tracking never triggers auth 401 refresh interceptors
    try {
      fetch(`${API_URL}/api/analytics/track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {});
    } catch {
      // Silent fail in offline environments
    }
  }, [location.pathname]);
};

export default usePageTracker;
