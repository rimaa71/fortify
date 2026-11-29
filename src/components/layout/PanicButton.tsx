import { motion } from 'framer-motion';
import { Wind } from 'lucide-react';
import { useAppStore } from '../../store/app.store';

export function PanicButton() {
  const openUrge = useAppStore((state) => state.openUrge);

  return (
    <motion.button
      type="button"
      onClick={() => openUrge()}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-full border border-foreground/20 bg-foreground px-5 py-3 text-sm font-semibold text-background shadow-[0_20px_44px_-18px_hsl(var(--foreground)/0.5)] transition-[transform,box-shadow] duration-200 ease-out hover:shadow-[0_26px_56px_-16px_hsl(var(--foreground)/0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
      aria-label="Open Urge Mode — I am having an urge"
    >
      <Wind className="h-4 w-4" />
      <span className="hidden sm:inline">Urge mode</span>
    </motion.button>
  );
}
