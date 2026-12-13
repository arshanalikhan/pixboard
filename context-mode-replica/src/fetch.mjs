// Fetch one URL for ctx_index. Refuses private, loopback and link-local addresses, checks every address a
// host name resolves to, connects to the address it checked, and checks again on each redirect.
import dns from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import net from "node:net";
import tls from "node:tls";
import { FETCH_MAX_BYTES, FETCH_MAX_REDIRECTS, FETCH_TIMEOUT_MS } from "./constants.mjs";

function v4Private(ip) {
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && (b === 18 || b === 19));
}

export function isPrivateAddress(ip) {
  if (net.isIPv4(ip)) return v4Private(ip);
  if (!net.isIPv6(ip)) return true;
  const x = ip.toLowerCase();
  const mapped = x.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return v4Private(mapped[1]);
  return x === "::" || x === "::1" || /^f[cd]/.test(x) || /^fe[89ab]/.test(x) || x.startsWith("ff");
}

function proxyFor(u, env = process.env) {
  const p = u.protocol === "https:" ? env.HTTPS_PROXY || env.https_proxy : env.HTTP_PROXY || env.http_proxy;
  if (!p) return null;
  const no = (env.NO_PROXY || env.no_proxy || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (no.some((n) => n === "*" || u.hostname === n || u.hostname.endsWith(n.startsWith(".") ? n : "." + n))) return null;
  return new URL(p);
}

async function vet(u) {
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error(`Only http and https URLs can be fetched (got ${u.protocol})`);
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost")) throw new Error(`Refused: ${host} is a local address`);
  if (net.isIP(host)) {
    if (isPrivateAddress(host)) throw new Error(`Refused: ${host} is a private or local address`);
    return { address: host, family: net.isIPv6(host) ? 6 : 4 };
  }
  let addrs;
  try {
    addrs = await dns.lookup(host, { all: true, verbatim: true });
  } catch (e) {
    if (proxyFor(u)) return null; // behind a proxy the proxy resolves the name; the literal checks above still ran
    throw e;
  }
  const bad = addrs.find((a) => isPrivateAddress(a.address));
  if (bad) throw new Error(`Refused: ${host} resolves to ${bad.address}, a private or local address`);
  return addrs[0];
}

function headers(u) {
  return { host: u.host, "user-agent": "context-mode-replica", accept: "text/html,text/plain,application/json,*/*;q=0.5" };
}

function viaProxy(u, proxy, signal) {
  const auth = proxy.username ? { "proxy-authorization": "Basic " + Buffer.from(decodeURIComponent(proxy.username) + ":" + decodeURIComponent(proxy.password)).toString("base64") } : {};
  const pport = Number(proxy.port) || (proxy.protocol === "https:" ? 443 : 80);
  if (u.protocol === "http:") {
    return new Promise((resolve, reject) => {
      const req = http.request({ host: proxy.hostname, port: pport, path: u.href, signal, headers: { ...headers(u), ...auth } }, resolve);
      req.on("error", reject);
      req.end();
    });
  }
  return new Promise((resolve, reject) => {
    const authority = `${u.hostname}:${u.port || 443}`;
    const tunnel = http.request({ host: proxy.hostname, port: pport, method: "CONNECT", path: authority, signal, headers: { host: authority, ...auth } });
    tunnel.on("connect", (res, socket) => {
      if (res.statusCode !== 200) return reject(new Error(`Proxy refused CONNECT: HTTP ${res.statusCode}`));
      const req = https.request({ host: u.hostname, path: u.pathname + u.search, signal, headers: headers(u), createConnection: () => tls.connect({ socket, servername: u.hostname }) }, resolve);
      req.on("error", reject);
      req.end();
    });
    tunnel.on("error", reject);
    tunnel.end();
  });
}

function direct(u, addr, signal) {
  const mod = u.protocol === "https:" ? https : http;
  const lookup = (_h, opts, cb) => (opts?.all ? cb(null, [addr]) : cb(null, addr.address, addr.family));
  return new Promise((resolve, reject) => {
    const req = mod.request({ host: u.hostname, port: u.port || undefined, path: u.pathname + u.search, signal, lookup, servername: u.hostname, headers: headers(u) }, resolve);
    req.on("error", reject);
    req.end();
  });
}

/** -> { url, status, contentType, text } */
export async function safeFetch(url, { signal } = {}) {
  const ac = AbortSignal.any([AbortSignal.timeout(FETCH_TIMEOUT_MS), ...(signal ? [signal] : [])]);
  let u = new URL(url);
  for (let hop = 0; hop <= FETCH_MAX_REDIRECTS; hop++) {
    const addr = await vet(u);
    const proxy = proxyFor(u);
    const res = proxy ? await viaProxy(u, proxy, ac) : await direct(u, addr, ac);
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      res.resume();
      u = new URL(res.headers.location, u);
      continue;
    }
    const parts = [];
    let size = 0;
    for await (const b of res) {
      size += b.length;
      if (size > FETCH_MAX_BYTES) {
        res.destroy();
        throw new Error(`Page is over ${FETCH_MAX_BYTES} bytes`);
      }
      parts.push(b);
    }
    const contentType = String(res.headers["content-type"] ?? "");
    const raw = Buffer.concat(parts).toString("utf8");
    return { url: u.href, status: res.statusCode, contentType, text: /html/i.test(contentType) || /^\s*<(!doctype|html)/i.test(raw) ? htmlToText(raw) : raw };
  }
  throw new Error(`More than ${FETCH_MAX_REDIRECTS} redirects`);
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "-", ndash: "-", hellip: "...", copy: "(c)" };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
}

/** Readable Markdown-ish text from HTML: headings, lists and code blocks survive, scripts and styles go. */
export function htmlToText(html) {
  let s = html.replace(/<!--[\s\S]*?-->/g, "");
  s = s.replace(/<(script|style|noscript|svg|template|iframe|head)\b[\s\S]*?<\/\1\s*>/gi, "");
  s = s.replace(/<(nav|footer)\b[\s\S]*?<\/\1\s*>/gi, "");
  s = s.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, body) => "\n```\n" + decode(body.replace(/<[^>]+>/g, "")).replace(/\n+$/, "") + "\n```\n");
  s = s.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, body) => "\n\n" + "#".repeat(Number(n)) + " " + body.replace(/<[^>]+>/g, "").trim() + "\n\n");
  s = s.replace(/<li\b[^>]*>/gi, "\n- ");
  s = s.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, b) => "`" + b.replace(/<[^>]+>/g, "") + "`");
  s = s.replace(/<(br|hr)\b[^>]*>/gi, "\n");
  s = s.replace(/<\/(p|div|section|article|tr|table|ul|ol|blockquote|dd|dt)>/gi, "\n\n");
  s = s.replace(/<[^>]+>/g, "");
  s = decode(s);
  // keep code fences as they are; tidy the rest
  return s
    .split(/(```[\s\S]*?```)/g)
    .map((part, i) => (i % 2 ? part : part.replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n")))
    .join("")
    .trim();
}
