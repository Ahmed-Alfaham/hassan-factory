import { useState } from 'react';
import { CheckCircle2, Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'default' | 'compact' | 'dark' | 'full';
  className?: string;
}

export function PWAInstallButton({
  variant = 'default',
  className = '',
}: PWAInstallButtonProps) {
  const { isInstallable, isStandalone, justInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide automatically when app is already launched as an installed standalone PWA
  if (isStandalone) {
    return null;
  }

  const sizeClass =
    variant === 'compact'
      ? 'px-3.5 py-2 text-xs'
      : variant === 'full'
        ? 'w-full justify-center px-5 py-3 text-sm'
        : 'px-5 py-3 text-sm';

  // Confirm installation immediately after the user accepts the native prompt
  if (justInstalled) {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-lg font-semibold whitespace-nowrap shrink-0 bg-[#EAF1F6] text-[#2E3238] border border-[#3A6B8C]/25 dark:bg-[#1E2A36] dark:text-[#E6ECF2] dark:border-[#7BB2D9]/35 ${sizeClass} ${className}`}
      >
        <CheckCircle2 className="h-4 w-4 text-[#3A6B8C] dark:text-[#7BB2D9] shrink-0" strokeWidth={2} />
        <span>التطبيق مثبّت</span>
      </span>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const surfaceClass =
    variant === 'dark'
      ? 'steel-gradient-btn text-white border border-white/15'
      : 'steel-gradient-btn text-white shadow-sm shadow-[#2E3238]/15';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center gap-2 rounded-lg font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 ${sizeClass} ${surfaceClass} ${className}`}
      >
        <Download className="h-4 w-4 shrink-0" strokeWidth={2} />
        <span>تثبيت التطبيق</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181A1D]/70 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C2128] p-6 shadow-2xl border border-[#2E3238]/10 dark:border-white/12 text-right transition-colors duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/icon-192.png?v=2"
                  alt="أيقونة تطبيق مصنع حسن"
                  className="h-12 w-12 rounded-xl object-cover border border-[#2E3238]/10 dark:border-white/15 bg-white"
                />
                <div>
                  <h3
                    id="pwa-guide-title"
                    className="text-lg font-bold text-[#2E3238] dark:text-[#F1F5F9]"
                  >
                    تثبيت تطبيق مصنع حسن
                  </h3>
                  <p className="text-xs text-[#3A3D42]/75 dark:text-[#94A3B8]">
                    افتح التطبيق مباشرة من شاشتك الرئيسية بدون متصفح
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-2 text-[#3A3D42]/70 hover:bg-[#EAF1F6] hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:bg-white/10 dark:hover:text-white transition-colors"
                aria-label="إغلاق"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-5 space-y-3 text-sm text-[#3A3D42] dark:text-[#CBD5E1]">
                <div className="flex items-start gap-3 rounded-xl bg-[#EAF1F6]/75 dark:bg-[#232932] p-3.5">
                  <Share className="h-5 w-5 text-[#3A6B8C] dark:text-[#7BB2D9] shrink-0 mt-0.5" />
                  <p>
                    1. اضغط على زر <strong className="text-[#2E3238] dark:text-white">المشاركة (Share)</strong> أسفل شاشة Safari.
                  </p>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-[#EAF1F6]/75 dark:bg-[#232932] p-3.5">
                  <PlusSquare className="h-5 w-5 text-[#3A6B8C] dark:text-[#7BB2D9] shrink-0 mt-0.5" />
                  <p>
                    2. مرّر للأسفل واختر{' '}
                    <strong className="text-[#2E3238] dark:text-white">إضافة إلى الشاشة الرئيسية / Add to Home Screen</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-3 text-sm text-[#3A3D42] dark:text-[#CBD5E1]">
                <div className="flex items-start gap-3 rounded-xl bg-[#EAF1F6]/75 dark:bg-[#232932] p-3.5">
                  <Smartphone className="h-5 w-5 text-[#3A6B8C] dark:text-[#7BB2D9] shrink-0 mt-0.5" />
                  <p>
                    1. اضغط على قائمة المتصفح (النقاط الثلاث أعلى الشاشة) أو زر{' '}
                    <strong className="text-[#2E3238] dark:text-white">المشاركة</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-[#EAF1F6]/75 dark:bg-[#232932] p-3.5">
                  <PlusSquare className="h-5 w-5 text-[#3A6B8C] dark:text-[#7BB2D9] shrink-0 mt-0.5" />
                  <p>
                    2. اختر <strong className="text-[#2E3238] dark:text-white">تثبيت التطبيق</strong> أو{' '}
                    <strong className="text-[#2E3238] dark:text-white">إضافة إلى الشاشة الرئيسية / Add to Home Screen</strong>.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full rounded-lg steel-gradient-btn py-2.5 text-sm font-semibold text-white transition-colors"
            >
              فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
}
