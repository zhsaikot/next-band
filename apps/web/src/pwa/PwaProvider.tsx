import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Download, CheckCircle2, WifiOff, RefreshCw, Info } from 'lucide-react';
import { Button, Card } from '@nextband/ui';

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaState {
  installed: boolean;
  canInstall: boolean;
  online: boolean;
  offlineReady: boolean;
  unavailable: boolean;
  updateWaiting: boolean;
  install: () => Promise<boolean>;
}

function standalone() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

const Context = createContext<PwaState | null>(null);

function ownController() {
  const expected = new URL(import.meta.env.BASE_URL + 'sw.js', window.location.href).href;
  return navigator.serviceWorker?.controller?.scriptURL === expected;
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(standalone);
  const [online, setOnline] = useState(navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(ownController);
  const [unavailable, setUnavailable] = useState(false);
  const [updateWaiting, setUpdateWaiting] = useState(false);

  useEffect(() => {
    const mode = window.matchMedia('(display-mode: standalone)');
    const modeChanged = () => setInstalled(standalone());
    const capture = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const didInstall = () => { setPrompt(null); setInstalled(true); };
    const connection = () => setOnline(navigator.onLine);

    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', didInstall);
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    mode.addEventListener?.('change', modeChanged);
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    let installingWorker: ServiceWorker | undefined;
    const updateStatus = () => {
      if (!disposed) {
        setUpdateWaiting(Boolean(registration?.waiting && ownController()));
        setOfflineReady(ownController());
      }
    };
    const onUpdate = () => {
      installingWorker?.removeEventListener('statechange', updateStatus);
      installingWorker = registration?.installing ?? undefined;
      installingWorker?.addEventListener('statechange', updateStatus);
      updateStatus();
    };
    const checkUpdate = () => {
      if (navigator.onLine && document.visibilityState === 'visible') {
        void registration?.update().then(updateStatus).catch(() => {});
      }
    };
    if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.addEventListener('controllerchange', updateStatus);
      navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', {
        scope: import.meta.env.BASE_URL,
        updateViaCache: 'none',
      }).then(reg => {
        if (disposed) return;
        registration = reg;
        registration.addEventListener('updatefound', onUpdate);
        onUpdate();
        void navigator.serviceWorker.ready.then(updateStatus);
        document.addEventListener('visibilitychange', checkUpdate);
      }).catch(() => { if (!disposed) setUnavailable(true); });
    } else {
      setUnavailable(true);
    }
    return () => {
      disposed = true;
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', didInstall);
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
      mode.removeEventListener?.('change', modeChanged);
      navigator.serviceWorker?.removeEventListener('controllerchange', updateStatus);
      registration?.removeEventListener('updatefound', onUpdate);
      installingWorker?.removeEventListener('statechange', updateStatus);
      document.removeEventListener('visibilitychange', checkUpdate);
    };
  }, []);

  const install = useCallback(async () => {
    if (!prompt) return false;
    setPrompt(null);
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;
      if (result.outcome === 'accepted') setInstalled(true);
      return true;
    } catch {
      return false;
    }
  }, [prompt]);

  return (
    <Context.Provider value={{ installed, canInstall: Boolean(prompt), online, offlineReady, unavailable, updateWaiting, install }}>
      {children}
    </Context.Provider>
  );
}

export function usePwa() {
  const value = useContext(Context);
  if (!value) throw new Error('PWA provider required');
  return value;
}

export function PwaNotice() {
  const { online, offlineReady, updateWaiting } = usePwa();
  if (online && !updateWaiting) return null;
  return (
    <div className="nb-pwa-notice" role="status">
      {updateWaiting ? <RefreshCw size={17} /> : <WifiOff size={17} />}
      <span>{updateWaiting
        ? 'Update ready. Finish your practice, then close all NextBand windows and reopen.'
        : offlineReady ? 'Offline · Your local study tools are available.' : 'Offline · Reconnect to prepare study content.'}</span>
    </div>
  );
}

export function PwaInstallPanel({ compact = false }: { compact?: boolean }) {
  const { installed, canInstall, online, offlineReady, unavailable, install } = usePwa();
  const [help, setHelp] = useState(false);
  const handleInstall = async () => {
    const prompted = await install();
    if (!prompted) setHelp(current => !current);
  };
  return (
    <Card className={'nb-pwa-panel' + (compact ? ' nb-pwa-panel-compact' : '')}>
      <div className="nb-pwa-panel-content">
        <div className="nb-pwa-icon" aria-hidden="true">{installed ? <CheckCircle2 size={22} /> : <Download size={22} />}</div>
        <div>
          <h3>{installed ? 'NextBand is installed' : 'Install NextBand'}</h3>
          <p>{offlineReady
            ? 'Ready for offline study. Your progress stays on this device.'
            : unavailable ? 'Installation options depend on your browser.'
            : online ? 'Preparing offline study content…' : 'Connect once to prepare offline study.'}</p>
        </div>
      </div>
      {!installed && (
        <Button variant="secondary" size="sm" onClick={handleInstall} aria-expanded={help}>
          {canInstall ? 'Install app' : 'How to install'} <Download size={15} />
        </Button>
      )}
      {help && !installed && (
        <div className="nb-pwa-help" role="region" aria-label="Install instructions">
          <Info size={16} />
          <div>
            <strong>Android:</strong> Open Chrome’s menu and choose Install app or Add to Home screen.
            <br /><strong>iPhone or iPad:</strong> In Safari, tap Share, then Add to Home Screen.
            <br /><strong>Desktop:</strong> Use the browser’s install option when available.
          </div>
        </div>
      )}
    </Card>
  );
}
