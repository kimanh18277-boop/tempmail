const ADJ = [
  "happy", "lucky", "swift", "brave", "calm", "epic", "neat", "wild",
  "cool", "kind", "smart", "fast", "slick", "fancy", "magic", "sunny",
  "cosmic", "lazy", "spicy", "fluffy", "silver", "golden", "mighty",
];
const NOUN = [
  "tiger", "lion", "panda", "eagle", "shark", "wolf", "fox", "otter",
  "lynx", "hawk", "raven", "koala", "panda", "robot", "ninja", "pirate",
  "wizard", "ghost", "comet", "nova", "pixel", "byte", "lambda", "echo",
];

export function randomLocal(): string {
  const a = ADJ[Math.floor(Math.random() * ADJ.length)];
  const n = NOUN[Math.floor(Math.random() * NOUN.length)];
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `${a}${n}${num}`;
}

export function isValidLocal(s: string): boolean {
  return /^[a-z0-9._+-]{1,40}$/i.test(s);
}

export function fmtRelative(ts: number): string {
  const diff = Math.max(0, Date.now() - ts);
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  return `${day}d`;
}

export function fmtNumber(n: number): string {
  return n.toLocaleString("vi-VN");
}

export function avatarColor(seed: string): string {
  const palette = [
    "linear-gradient(135deg,#7c3aed,#4f46e5)",
    "linear-gradient(135deg,#06b6d4,#0ea5e9)",
    "linear-gradient(135deg,#10b981,#059669)",
    "linear-gradient(135deg,#f59e0b,#ef4444)",
    "linear-gradient(135deg,#f43f5e,#ec4899)",
    "linear-gradient(135deg,#8b5cf6,#6366f1)",
  ];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return palette[Math.abs(h) % palette.length]!;
}

export function avatarInitial(name: string, addr: string): string {
  const s = (name || addr.split("@")[0] || "?").trim();
  return (s[0] ?? "?").toUpperCase();
}

export function loadStoredAddress(): string | null {
  try {
    return localStorage.getItem("tempmail.address");
  } catch {
    return null;
  }
}

export function saveStoredAddress(addr: string): void {
  try {
    localStorage.setItem("tempmail.address", addr);
  } catch {
    /* ignore */
  }
}
