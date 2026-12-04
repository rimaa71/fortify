/**
 * Donation configuration.
 *
 * Fortify never sends anything anywhere, never connects to a wallet and never
 * asks for a seed phrase. The only things that exist here are public addresses
 * the user can copy or scan. The addresses are kept in a plain JSON file so the
 * QR build script and the app always read exactly the same values.
 */
import addresses from './donate.addresses.json';

export interface DonationNetwork {
  id: string;
  /** Full network name, shown on the Donate page. */
  name: string;
  /** Short badge, e.g. BSC. */
  short: string;
  /** Chain standard, e.g. BEP20. */
  note: string;
  /** Assets accepted on this network. */
  assets: readonly string[];
  /** Public block explorer; `{address}` is replaced at runtime. */
  explorer: string;
}

export interface DonationGroup {
  id: 'evm' | 'tron' | 'btc';
  label: string;
  hint: string;
  address: string;
  /** Matches the generated src/assets/donate-<id>-qr.png. */
  qr: string;
  networks: readonly DonationNetwork[];
}

export const DONATION_GROUPS: readonly DonationGroup[] = [
  {
    id: 'evm',
    label: 'EVM-compatible chains',
    hint: 'One address works on all of these networks. Choose the right network in your wallet before sending.',
    address: addresses.evm,
    qr: 'evm',
    networks: [
      {
        id: 'bsc',
        name: 'BNB Smart Chain',
        short: 'BSC',
        note: 'BEP20',
        assets: ['USDT', 'BNB'],
        explorer: 'https://bscscan.com/address/{address}',
      },
      {
        id: 'eth',
        name: 'Ethereum',
        short: 'ETH',
        note: 'ERC20',
        assets: ['USDT'],
        explorer: 'https://etherscan.io/address/{address}',
      },
      {
        id: 'arbitrum',
        name: 'Arbitrum One',
        short: 'ARB',
        note: 'Ethereum L2',
        assets: ['ETH'],
        explorer: 'https://arbiscan.io/address/{address}',
      },
      {
        id: 'optimism',
        name: 'OP Mainnet',
        short: 'OP',
        note: 'Ethereum L2',
        assets: ['ETH'],
        explorer: 'https://optimistic.etherscan.io/address/{address}',
      },
    ],
  },
  {
    id: 'tron',
    label: 'Tron',
    hint: 'Send USDT or TRX on the Tron network (TRC20) only.',
    address: addresses.tron,
    qr: 'tron',
    networks: [
      {
        id: 'trc20',
        name: 'Tron',
        short: 'TRON',
        note: 'TRC20',
        assets: ['USDT', 'TRX'],
        explorer: 'https://tronscan.org/#/address/{address}',
      },
    ],
  },
  {
    id: 'btc',
    label: 'Bitcoin',
    hint: 'Native BTC on the Bitcoin mainnet only.',
    address: addresses.btc,
    qr: 'btc',
    networks: [
      {
        id: 'bitcoin',
        name: 'Bitcoin',
        short: 'BTC',
        note: 'Mainnet',
        assets: ['BTC'],
        explorer: 'https://mempool.space/address/{address}',
      },
    ],
  },
];

/** Replace the `{address}` placeholder in an explorer URL. */
export function explorerUrl(template: string, address: string): string {
  return template.replace('{address}', address);
}

export const DONATION = {
  project: 'Fortify',
  /** Primary address (BSC / BEP20) — kept for callers that want a single value. */
  address: addresses.evm,
  network: 'BEP20',
  networkLabel: 'BNB Smart Chain (BEP20)',
  asset: 'USDT',
  explorer: explorerUrl(DONATION_GROUPS[0].networks[0].explorer, addresses.evm),
  /** Suggested amounts, in the primary asset. */
  presets: [5, 10, 25, 50],
  groups: DONATION_GROUPS,
} as const;

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

/**
 * Validates a base58check address (Tron and Bitcoin share the shape). This
 * lets the app warn immediately if an address is mistyped.
 */
function isValidBase58Check(address: string, prefixes: readonly string[], length: number): boolean {
  const trimmed = address.trim();
  if (trimmed.length !== length) return false;
  if (!prefixes.some((prefix) => trimmed.startsWith(prefix))) return false;

  let decoded = 0n;
  for (const char of trimmed) {
    const index = BASE58_ALPHABET.indexOf(char);
    if (index === -1) return false;
    decoded = decoded * 58n + BigInt(index);
  }

  const bytes: number[] = [];
  while (decoded > 0n) {
    bytes.unshift(Number(decoded & 0xffn));
    decoded >>= 8n;
  }
  // A leading '1' in base58 represents a leading zero byte in the decoded value.
  for (let i = 0; i < trimmed.length && trimmed[i] === '1'; i += 1) bytes.unshift(0);

  const payload = Uint8Array.from(bytes.slice(0, 21));
  const checksum = bytes.slice(21, 25);
  const first = sha256(sha256(payload)).slice(0, 4);
  return first.every((byte, index) => byte === checksum[index]);
}

export function isValidTronAddress(address: string): boolean {
  if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address.trim())) return false;
  return isValidBase58Check(address, ['T'], 34);
}

export function isValidBtcAddress(address: string): boolean {
  if (!/^[13][1-9A-HJ-NP-Za-km-z]{25,34}$/.test(address.trim())) return false;
  return isValidBase58Check(address, ['1', '3'], address.trim().length);
}

/** EVM addresses are a 0x prefix plus 20 bytes of hex. */
export function isValidEvmAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address.trim());
}

/** Minimal sha256 (used only for address validation, never for encryption). */
function sha256(input: Uint8Array): Uint8Array {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const length = input.length;
  const padded = new Uint8Array((((length + 8) >> 6) + 1) * 64);
  padded.set(input);
  padded[length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, length * 8, false);

  const w = new Uint32Array(64);
  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) outView.setUint32(i * 4, H[i], false);
  return out;
}

function rotr(value: number, bits: number): number {
  return ((value >>> bits) | (value << (32 - bits))) >>> 0;
}
