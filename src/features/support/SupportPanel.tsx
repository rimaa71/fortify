import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bitcoin,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Heart,
  Info,
  Lock,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import evmQr from '../../assets/donate-evm-qr.png';
import tronQr from '../../assets/donate-tron-qr.png';
import btcQr from '../../assets/donate-btc-qr.png';
import { cn } from '../../lib/utils';
import {
  DONATION_GROUPS,
  explorerUrl,
  isValidBtcAddress,
  isValidEvmAddress,
  isValidTronAddress,
} from '@shared/donate';
import type { DonationGroup } from '@shared/donate';
import { Badge } from '../../components/ui/misc';
import { toast } from '../../store/app.store';

const QR_IMAGES: Record<string, string> = {
  evm: evmQr,
  tron: tronQr,
  btc: btcQr,
};

const ASSET_FILTERS = ['all', 'USDT', 'BNB', 'BTC', 'ETH', 'TRX'] as const;

const STEPS = [
  { title: 'Pick a network', body: 'Use the same network your wallet is set to. Sending on the wrong one can lose funds.' },
  { title: 'Scan or copy', body: 'Scan the QR with your wallet app, or copy the address and check the first and last characters.' },
  { title: 'Send any amount', body: 'Even a few cents helps. There is no minimum, no account and no receipt required.' },
];

function isValidAddress(group: DonationGroup): boolean {
  if (group.id === 'evm') return isValidEvmAddress(group.address);
  if (group.id === 'tron') return isValidTronAddress(group.address);
  return isValidBtcAddress(group.address);
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API is unavailable in some embedded contexts; fall back.
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(field);
      return ok;
    } catch {
      return false;
    }
  }
}

async function openExternal(url: string): Promise<void> {
  try {
    await window.fortify.app.openExternal(url);
  } catch {
    toast.warning('Could not open the link', 'Copy the address instead and search in your browser.');
  }
}

/**
 * Donations are deliberately dead simple: public addresses and QR codes.
 * Fortify never connects to a wallet, never asks for a seed phrase and never
 * makes a network request - the only links are ones the user opens themselves.
 */
export function SupportPanel() {
  const [copied, setCopied] = useState<string | null>(null);
  const [asset, setAsset] = useState<string>('all');

  const networks = useMemo(() => DONATION_GROUPS.reduce((sum, g) => sum + g.networks.length, 0), []);
  const assets = useMemo(
    () => new Set(DONATION_GROUPS.flatMap((g) => g.networks.flatMap((n) => [...n.assets]))).size,
    [],
  );
  const visible = useMemo(
    () =>
      DONATION_GROUPS.filter(
        (group) => asset === 'all' || group.networks.some((network) => network.assets.includes(asset)),
      ),
    [asset],
  );

  const copy = async (group: DonationGroup): Promise<void> => {
    const ok = await copyText(group.address);
    if (!ok) {
      toast.warning('Copy failed', 'Select the address and copy it manually.');
      return;
    }
    setCopied(group.id);
    toast.success('Address copied', `Paste it into your wallet for ${group.label}.`);
    setTimeout(() => setCopied((current) => (current === group.id ? null : current)), 1900);
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="surface gradient-surface relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--glow) / 0.16), transparent 65%)' }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border/70 bg-secondary/60">
              <Heart className="h-5 w-5 text-foreground" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Keep Fortify free, private and yours
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              No ads, no accounts, no tracking, no subscription. Everything runs on your device. If
              Fortify helped you get through a hard week, a small donation keeps it alive for the next
              person - but using the app is enough.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: DONATION_GROUPS.length, label: 'addresses' },
              { value: networks, label: 'networks' },
              { value: assets, label: 'assets' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex min-w-[76px] flex-col items-center rounded-2xl border border-border/60 bg-background/40 px-3 py-4 text-center"
              >
                <span className="stat-number text-2xl font-semibold text-foreground">{stat.value}</span>
                <span className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <div
            key={step.title}
            className="surface-flat flex flex-col gap-2 p-4"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground">
                {index + 1}
              </span>
              <p className="text-sm font-medium text-foreground">{step.title}</p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{step.body}</p>
          </div>
        ))}
      </section>

      <section className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Show:</span>
        {ASSET_FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setAsset(item)}
            aria-pressed={asset === item}
            className={cn(
              'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
              asset === item
                ? 'border-foreground/40 bg-secondary text-foreground'
                : 'border-border/70 bg-background/40 text-muted-foreground hover:text-foreground',
            )}
          >
            {item === 'all' ? 'Everything' : item}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">{visible.length} ways to give</span>
      </section>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/70 p-8 text-center text-sm text-muted-foreground">
          No addresses for that asset. Try another filter.
        </p>
      ) : null}

      {visible.map((group, index) => (
        <motion.section
          key={group.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: index * 0.05 }}
          className="surface overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-background/40">
                {group.id === 'btc' ? (
                  <Bitcoin className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                ) : group.id === 'evm' ? (
                  <Wallet className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                )}
              </span>
              <div>
                <h3 className="text-base font-semibold text-foreground">{group.label}</h3>
                <p className="text-[11px] text-muted-foreground">
                  {group.networks.map((network) => network.note).join(' · ')}
                </p>
              </div>
            </div>
            {isValidAddress(group) ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" />
                Address checked
              </Badge>
            ) : null}
          </div>

          <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-start">
            <div className="mx-auto w-full max-w-[210px]">
              <div className="rounded-2xl border border-foreground/10 bg-white p-3 shadow-[0_16px_40px_-20px_hsl(var(--shadow-color)/0.6)]">
                <img
                  src={QR_IMAGES[group.qr]}
                  alt={`QR code for the ${group.label} donation address`}
                  width={186}
                  height={186}
                  className="h-auto w-full rounded-lg"
                />
              </div>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">Scan with your wallet app</p>
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              <p className="text-sm leading-relaxed text-muted-foreground">{group.hint}</p>

              <div className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-background/50 p-3 sm:flex-row sm:items-center">
                <code className="mono-address min-w-0 flex-1 select-all text-foreground">{group.address}</code>
                <button
                  type="button"
                  onClick={() => void copy(group)}
                  className="inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-full border border-border/70 bg-secondary/70 px-3 text-xs font-medium text-secondary-foreground transition-colors hover:border-foreground/20"
                >
                  {copied === group.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied === group.id ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.networks.flatMap((network) =>
                  network.assets.map((assetName) => (
                    <button
                      key={`${network.id}-${assetName}`}
                      type="button"
                      onClick={() => void copy(group)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-3 py-1.5 text-xs font-medium text-foreground/80 transition-colors hover:border-foreground/25"
                      aria-label={`Copy the address for ${assetName} on ${network.name}`}
                    >
                      {assetName}
                      <span className="text-muted-foreground">· {network.short}</span>
                    </button>
                  )),
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border/50 pt-3">
                <span className="mr-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Check on
                </span>
                {group.networks.map((network) => (
                  <button
                    key={`explorer-${network.id}`}
                    type="button"
                    onClick={() => void openExternal(explorerUrl(network.explorer, group.address))}
                    className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <ExternalLink className="h-3 w-3" />
                    {network.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.section>
      ))}

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/40 p-4">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">Your safety comes first</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Fortify never asks for a seed phrase, a wallet connection or a transaction signature.
              Check the network and both ends of the address before sending anything.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/40 p-4">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">Nothing leaves this app silently</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              No analytics, no donation pop-ups, no network requests. The explorer links above open only
              when you click them.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-foreground/15 bg-secondary/40 p-5">
        <p className="flex items-center gap-2 text-sm text-foreground">
          <Heart className="h-4 w-4" aria-hidden="true" />
          Thank you for keeping Fortify in your corner.
        </p>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          No pressure at all - showing up for yourself is support too.
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </p>
      </div>
    </div>
  );
}
