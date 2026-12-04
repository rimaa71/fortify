import { ArrowLeft } from 'lucide-react';
import { SupportPanel } from '../features/support/SupportPanel';
import { Button } from '../components/ui/button';
import { useAppStore } from '../store/app.store';

/** Donation lives as a sub-page of Settings. */
export function DonatePage() {
  const setRoute = useAppStore((state) => state.setRoute);

  return (
    <div className="flex flex-col gap-5 pb-24">
      <div>
        <Button variant="ghost" size="sm" onClick={() => setRoute('settings')}>
          <ArrowLeft className="h-4 w-4" />
          Back to settings
        </Button>
      </div>
      <SupportPanel />
    </div>
  );
}
