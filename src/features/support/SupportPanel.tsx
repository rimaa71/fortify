import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bitcoin, Check, Copy, ExternalLink, Heart, ShieldCheck } from 'lucide-react';
import evmQr from '../../assets/donate-evm-qr.png';
import tronQr from '../../assets/donate-tron-qr.png';
import btcQr from '../../assets/donate-btc-qr.png';
import { DONATION, DONATION_GROUPS, explorerUrl } from '@shared/donate';
import type { DonationGroup } from '@shared/donate';
import { Badge } from '../../components/ui/misc';
import { toast } from '../../store/app.store';

const QR_IMAGES: Record<string, string> = {
  evm: evmQr,
  tron: tronQr,
  btc: btcQr,
};

/**
 * Donations are deliberately dead simple: public addresses and QR codes.
 * Fortify never connects to a wallet, never asks for a seed phrase and never
 * makes a network request - the only links are ones the user opens themselves.
 */
export function SupportPanel() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (group: DonationGroup): Promise<void> => {
    try {
      await navigator.clipboard.writeText(group.address);
      setCopied(group.id);
      toast.success('Address copied', `Paste it into your wallet for ${group.label}.`);
      setTimeout(() => setCopied((current) => (current === group.id ? null : current)), 1800);
    } catch {
      toast.warning('Copy failed', 'Select the address and copy it manually.');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="surface gradient-surface relative overflow-hidden p-6">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full"
          style={{ background: 'radial-gradient(circle, hsl(var(--glow) / 0.12), transparent 65%)' }}
          aria-hidden="true"
        />
        <div className="relative flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border/70 bg-secondary/60">
            <Heart className="h-5 w-5 text-foreground" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Support Fortify</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Free, no ads, no accounts, no tracking. If Fortify helped you, a donation keeps it alive.
              Every amount helps, and none is required.
            </p>
          </div>
        </div>
      </div>

      {DONATION_GROUPS.map((group, index) => (
        <motion.section
          key={group.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.06 }}
          className="surface overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-border/70 bg-background/40">
                {group.id === 'btc' ? (
                  <Bitcoin className="h-4 w-4 text-foreground/80" aria-hidden="true" />
                ) : (
                  <Badge className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                )}
              </span>
              <h3 className="text-base font-semibold text-foreground">{group.label}</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {group.networks.map((network) => (
                <Badge key={network.id} variant="outline" className="border-foreground/15">
                  {network.short} · {network.note}
                </Badge>
              ))}
            </div>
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
                  network.assets.map((asset) => (
                    <button
                      key={`${network.id}-${asset}`}
                      type="button"
                      onClick={() => void copy(group)}
                      className="rounded-full border border-border/70 bg-background/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                      aria-label={`Copy the address for ${asset} on ${network.name}`}
                    >
                      {asset} · {network.short}
                    </button>
                  )),
                )}
                {group.networks.map((network) => {
                  const url = explorerUrl(network.explorer, group.address);
                  return (
                    <button
                      key={`explorer-${network.id}`}
                      type="button"
                      onClick={() => void window.fortify.app.openExternal(url)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {network.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      ))}

      <div className="flex items-start gap-2 rounded-2xl border border-border/70 bg-background/40 p-4 text-[11px] leading-relaxed text-muted-foreground/80">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Fortify never connects to your wallet and never asks for a seed phrase. Double-check the
          network and the address in your wallet before sending. If you cannot donate, using the app is
          enough. Primary address: {DONATION.address}.
        </span>
      </div>
    </div>
  );
}
