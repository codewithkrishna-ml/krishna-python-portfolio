import { useEffect, useState } from 'react';
import { Download, MonitorDown, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#141517] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Install Laptop App
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowGuide((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCDCD5] bg-white px-3 py-1.5 text-xs font-medium text-[#141517] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors whitespace-nowrap"
      >
        <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
        {isIOS ? 'Add to Home Screen' : 'Install on Laptop'}
      </button>

      {showGuide && (
        <div className="rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] p-3 text-xs text-[#52565E] leading-relaxed max-w-md">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <strong className="text-[#141517]">
              {isIOS ? 'Install on iPhone / iPad' : 'How to Install on Laptop (No .exe download needed)'}
            </strong>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="text-[#2563EB] font-medium hover:underline"
            >
              Close
            </button>
          </div>
          {isIOS ? (
            <p>
              Tap <strong>Share</strong> in Safari, then choose <strong>Add to Home Screen</strong>.
            </p>
          ) : (
            <ol className="space-y-1">
              <li>
                <strong className="text-[#141517]">Chrome:</strong> Click top-right <strong>⋮</strong> → <strong>Cast, save, and share</strong> → <strong>Install page as app...</strong>
              </li>
              <li>
                <strong className="text-[#141517]">Edge:</strong> Click top-right <strong>⋯</strong> → <strong>Apps</strong> → <strong>Install this site as an app</strong>.
              </li>
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-[#141517] shadow-md"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
      Offline Mode — Showing cached portfolio
    </div>
  );
}
