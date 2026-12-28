import dns from 'node:dns/promises';
import net from 'node:net';

function isPrivateIPv4(ip) {
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a,b] = p;
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) ||
    (a === 192 && (b === 0 || b === 2 || (b === 88 && p[2] === 99))) || (a === 198 && (b === 18 || b === 19 || b === 51)) || (a === 203 && b === 0 && p[2] === 113);
}
function isPrivateIPv6(ip) {
  const v = ip.toLowerCase().split('%')[0];
  if (v.startsWith('::ffff:')) { const mapped=v.slice(7); if (net.isIP(mapped)===4) return isPrivateIPv4(mapped); }
  return v === '::' || v === '::1' || v.startsWith('fc') || v.startsWith('fd') ||
    v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') ||
    v.startsWith('feb') || v.startsWith('ff') || v.startsWith('2001:db8') ||
    v.startsWith('::ffff:127.') || v.startsWith('::ffff:10.');
}
export function isPublicAddress(ip) {
  const family = net.isIP(ip);
  if (family === 4) return !isPrivateIPv4(ip);
  if (family === 6) return !isPrivateIPv6(ip);
  return false;
}
export async function validatePublicUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { throw new Error('Enter a valid website URL.'); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only HTTP and HTTPS URLs are allowed.');
  if (url.username || url.password) throw new Error('URLs containing credentials are not allowed.');
  if (!url.hostname || url.hostname.length > 253) throw new Error('Invalid hostname.');
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Local and internal network targets are blocked.');
  }
  const literalFamily = net.isIP(host);
  const addresses = literalFamily ? [{ address: host, family: literalFamily }] : await dns.lookup(host, { all: true, verbatim: true }).catch(() => []);
  if (!addresses.length || addresses.some(x => !isPublicAddress(x.address))) {
    throw new Error('Website resolves to a private, reserved, or unreachable IP address.');
  }
  return url;
}
