(function (global) {
  const TOKEN_KEY = 'codealpha_token';
  const USER_KEY = 'codealpha_user';
  const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80';

  function getBackendOrigin() {
    if (
      window.location.protocol === 'file:' ||
      (window.location.hostname === 'localhost' && window.location.port && window.location.port !== '5000') ||
      (window.location.hostname === '127.0.0.1' && window.location.port && window.location.port !== '5000')
    ) {
      return 'http://localhost:5000';
    }
    return '';
  }

  function apiUrl(path) {
    return `${getBackendOrigin()}${path}`;
  }

  function resolveImageUrl(imageUrl) {
    if (!imageUrl) return FALLBACK_IMAGE;
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    if (imageUrl.startsWith('/')) {
      return `${getBackendOrigin()}${imageUrl}`;
    }
    return imageUrl;
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setAuth(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function isLoggedIn() {
    return Boolean(getToken() && getUser());
  }

  async function apiFetch(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(apiUrl(path), {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && token && path !== '/api/auth/login') {
        clearAuth();
      }
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  }

  function formatCurrency(amount) {
    return `$${Number(amount || 0).toFixed(2)}`;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.AppAPI = {
    FALLBACK_IMAGE,
    apiFetch,
    resolveImageUrl,
    getToken,
    getUser,
    setAuth,
    clearAuth,
    isLoggedIn,
    formatCurrency,
    escapeHtml,
  };
})(window);
