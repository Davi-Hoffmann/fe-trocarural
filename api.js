// api.js - configurações e helper de fetch (com mensagens de erro do backend)
const API = {
  BASE_URL: 'http://localhost:3001', // ajuste se necessário
  headers: { 'Content-Type': 'application/json' },

  async get(path, params = {}) {
    const url = new URL(this.BASE_URL + path);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
    const r = await fetch(url, { method: 'GET' });
    if (!r.ok) throw new Error(await this._errText(r, 'GET ' + url));
    return r.json();
  },

  async post(path, body) {
    const r = await fetch(this.BASE_URL + path, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(await this._errText(r, 'POST ' + path));
    return r.json();
  },

  async put(path, body) {
    const r = await fetch(this.BASE_URL + path, {
      method: 'PUT',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(await this._errText(r, 'PUT ' + path));
    return r.json();
  },

  async del(path) {
    const r = await fetch(this.BASE_URL + path, { method: 'DELETE' });
    if (!r.ok && r.status !== 204) throw new Error(await this._errText(r, 'DELETE ' + path));
    return r.status === 204 ? { sucesso: true } : r.json();
  },

  async _errText(res, prefix) {
    try {
      const data = await res.json();
      return `${prefix} falhou (${res.status}): ${data.error || data.message || JSON.stringify(data)}`;
    } catch {
      return `${prefix} falhou (${res.status})`;
    }
  }
};
