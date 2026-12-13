import React, { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'dashboard';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'dashboard',
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    if (variant === 'header') return null;
    return (
      <span className="text-sm font-semibold text-emerald-700">
        App installed on this device
      </span>
    );
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    const url = window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const buttonClasses =
    variant === 'header'
      ? 'min-h-[52px] px-3.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center gap-2 font-display text-sm font-bold cursor-pointer'
      : 'min-h-[44px] flex items-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] px-4 py-2 text-sm font-bold text-white border-2 border-[#1E3A5F] shadow-[0_3px_0_#1E3A5F] active:translate-y-0.5 cursor-pointer';

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className={buttonClasses}
        aria-label="Install App"
      >
        <Download className="w-5 h-5 shrink-0" />
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>
          {isInstallable ? 'Install App' : 'Install App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full max-w-md rounded-3xl bg-white border-4 border-[#1E3A5F] p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-100 border-2 border-[#1E3A5F] flex items-center justify-center text-[#0284C7]">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h3
                  id="pwa-install-title"
                  className="font-display text-xl font-bold text-[#1E293B]"
                >
                  {isIOS ? 'Install on iPhone / iPad' : 'Install App on Your Phone'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInIframe && (
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-3 text-xs text-amber-900 leading-relaxed">
                <strong>Preview Note:</strong> One-tap install is blocked inside an embedded preview frame. Open the app URL directly in Chrome on your phone (or outside the iframe) to install it.
              </div>
            )}

            {isIOS ? (
              <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Open this app in <strong>Safari</strong> on your iPhone or iPad.
                </li>
                <li>
                  Tap the <strong>Share</strong> button in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
              </ol>
            ) : (
              <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <div>
                  <p className="font-bold text-slate-900">Option 1: Direct in Chrome on Android</p>
                  <ol className="mt-1 space-y-1 list-decimal list-inside text-xs sm:text-sm text-slate-600">
                    <li>Open the app URL directly in <strong>Google Chrome</strong> on your phone.</li>
                    <li>
                      Tap the <strong>⋮</strong> menu (top-right) and choose{' '}
                      <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                    </li>
                  </ol>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <p className="font-bold text-slate-900 text-xs">
                    Option 2: Over USB Debugging (ADB)
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Forward port 3000 with{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-900 font-mono">
                      adb reverse tcp:3000 tcp:3000
                    </code>
                    , open{' '}
                    <code className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-900 font-mono">
                      http://localhost:3000
                    </code>{' '}
                    in Chrome on your phone, then tap <strong>⋮ → Install app</strong>.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>URL Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy App URL</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-h-[44px] px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-sm cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
