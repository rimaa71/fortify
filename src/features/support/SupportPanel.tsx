import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import qr from '../../assets/donate-qr.png';
import { DONATION } from '@shared/donate';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/misc';
import { toast } from '../../store/app.store';

/**
 * Donations are deliberately dead simple: a public address and a QR code.
 * Fortify never connects to a wallet, never asks for a seed phrase and never
 * makes a network request - the only link is one the user opens themselves.
 */
export function SupportPanel({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(DONATION.address);
      setCopied(true);
      toast.success('Address copied', 'Paste it into your wallet to send.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.warning('Copy failed', 'Select the address and copy it manually.');
    }
  };

  return (
    <div
      className={
        compact
          ? 'surface gradient-surface relative overflow-hidden p-5'
          : 'surface gradient-surface relative overflow-hidden p-6'
      }
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full"
        style={{ background: 'radial-gradient(circle, hsl(var(--glow) / 0.12), transparent 65%)' }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-border/70 bg-secondary/60">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-foreground"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12C19 16.5 12 21 12 21z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Support Fortify
            </h2>
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
              Free, no ads, no accounts, no tracking. If it helped you, a donation keeps it alive.
            </p>
          </div>
        </div>

        <div className={compact ? 'grid gap-5' : 'grid gap-6 sm:grid-cols-[auto_1fr]'}>
          <div className="mx-auto w-full max-w-[210px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 500, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-foreground/10 bg-white p-3 shadow-[0_16px_40px_-20px_hsl(var(--shadow-color)/0.6)]"
            >
              <img
                src={qr}
                alt={`QR code for the ${DONATION.networkLabel} donation address`}
                width={186}
                height={186}
                className="h-auto w-full rounded-lg"
              />
            </motion.div>
            <p className="mt-2 text-center text-[11px] text-muted-foreground">
              Scan with your wallet app
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="border-foreground/15 text-foreground">
                  {DONATION.networkLabel}
                </Badge>
                <Badge variant="muted">{DONATION.asset}</Badge>
                {DONATION.secondaryAsset ? <Badge variant="muted">{DONATION.secondaryAsset}</Badge> : null}
              </div>
              <p className="text-xs text-muted-foreground">
                Send {DONATION.asset} on the Tron network to this address. Check it matches the one
                above before you send.
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-2xl border border-border/70 bg-background/50 p-3 sm:flex-row sm:items-center">
              <code className="mono-address min-w-0 flex-1 select-all text-foreground">
                {DONATION.address}
              </code>
              <Button variant="secondary" size="sm" onClick={() => void copy()} className="shrink-0">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {DONATION.presets.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => void copy()}
                  className="rounded-full border border-border/70 bg-background/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                  aria-label={`Donate ${amount} ${DONATION.asset} on ${DONATION.networkLabel}`}
                >
                  {amount} {DONATION.asset}
                </button>
              ))}
              <a
                href={DONATION.explorer}
                onClick={(event) => {
                  event.preventDefault();
                  void window.fortify.app.openExternal(DONATION.explorer);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/40 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                TronScan
              </a>
            </div>

            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground/80">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Fortify never connects to your wallet and never asks for a seed phrase. If you can’t
                donate, using the app is enough.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
