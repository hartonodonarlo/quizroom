// Shared helpers for host (index.html) and player (play.html) pages.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LETTERS = 'ABCD';
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
const ID_RE = /^[a-f0-9]{8,40}$/;

/* ---------------------------------------------------------------------
   Networking: free public MQTT relays over secure websockets.
   They work on Wi-Fi and mobile data alike (no direct phone-to-computer link).
   The host listens on all relays; each phone uses the first one that answers.
   --------------------------------------------------------------------- */
const MQTT_URLS = [
  'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js',
  'https://unpkg.com/mqtt@5.10.1/dist/mqtt.min.js',
];
const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
];
// Topics. Change the prefix if you fork this so your rooms never mix with others.
const T = {
  room: r => `quizroom1/${r}/all`,        // host -> every phone (host came online)
  host: r => `quizroom1/${r}/host`,       // phones -> host
  phone: (r, c) => `quizroom1/${r}/p/${c}`, // host -> one phone
};

function loadMqtt() {
  return new Promise((resolve, reject) => {
    const ready = () => (window.mqtt && window.mqtt.connect ? window.mqtt : null);
    if (ready()) return resolve(ready());
    let i = 0;
    const next = () => {
      if (i >= MQTT_URLS.length) return reject(new Error('Could not load the connection library. Check the internet connection.'));
      const s = document.createElement('script');
      s.src = MQTT_URLS[i++]; s.async = true;
      s.onload = () => (ready() ? resolve(ready()) : next());
      s.onerror = () => { s.remove(); next(); };
      document.head.appendChild(s);
    };
    next();
  });
}

/* Messages are encrypted (AES-GCM) with a key that only travels inside the
   QR link (after the #, which browsers never send to any server),
   so the public relays can't read or forge them. */
const b64u = {
  enc(bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec(str) { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; },
};
const KEY_RE = /^[A-Za-z0-9_-]{22}$/;
const Box = {
  newKey: () => b64u.enc(crypto.getRandomValues(new Uint8Array(16))),
  key: k => crypto.subtle.importKey('raw', b64u.dec(k), 'AES-GCM', false, ['encrypt', 'decrypt']),
  async seal(key, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return b64u.enc(out);
  },
  async open(key, str) {
    try {
      const b = b64u.dec(String(str));
      const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12));
      return JSON.parse(new TextDecoder().decode(pt));
    } catch { return null; }
  },
};

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2800);
}
