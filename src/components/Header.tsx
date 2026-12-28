import { useState } from 'react';
import { Box, ChevronLeft, Lock, LogOut, Menu, Moon, Phone, ShieldCheck, Sun, X } from 'lucide-react';
import { FACTORY_PHONE_INTL, FACTORY_PHONE_LOCAL } from '../data/defaults';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  isOwner: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOwnerModal: () => void;
  onLogoutOwner: () => void;
  onOpenCatalogManager: () => void;
  onOpen3DView: () => void;
}

const NAV_LINKS = [
  { href: '#home', label: 'الرئيسية' },
  { href: '#services', label: 'الخدمات' },
  { href: '#calculator', label: 'الحاسبة' },
  { href: '#gallery', label: 'المعرض' },
];

export function Header({
  isOwner,
  isDark,
  onToggleTheme,
  onOpenOwnerModal,
  onLogoutOwner,
  onOpenCatalogManager,
  onOpen3DView,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleOpen3D = () => {
    setMobileMenuOpen(false);
    onOpen3DView();
  };

  return (
    <>
      <header className="sticky top-0 z-40 glass-header">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single concise brand identity */}
          <a
            href="#home"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          >
            <img
              src="/logo-card.jpg"
              alt="شعار مصنع حسن للألمنيوم والـ PVC"
              className="h-10 w-10 rounded-lg object-cover border border-[#2E3238]/10 dark:border-white/15 bg-white transition-transform duration-150 group-hover:scale-[1.03]"
            />
            <span className="font-[var(--font-display)] text-base sm:text-lg font-bold text-[#2E3238] dark:text-[#F1F5F9] whitespace-nowrap shrink-0">
              مصنع حسن للألمنيوم
            </span>
          </a>

          {/* Zone 2: Clean single-line typography navigation links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3A3D42] dark:text-[#CBD5E1]"
            aria-label="التنقل الرئيسي"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 hover:text-[#3A6B8C] dark:hover:text-[#7BB2D9] transition-colors whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:right-0 after:h-[1.5px] after:w-0 after:bg-[#3A6B8C] dark:after:bg-[#7BB2D9] after:transition-all after:duration-200 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action + Theme toggle + Hamburger menu (☰) */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#calculator"
              className="hidden md:inline-flex items-center rounded-lg steel-gradient-btn px-4 py-2 text-xs font-semibold text-white transition-all duration-150 hover:shadow-md hover:shadow-[#3A6B8C]/20 whitespace-nowrap shrink-0 ml-0.5"
            >
              احسب التكلفة
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2E3238]/12 bg-white text-[#2E3238] hover:bg-[#EAF1F6] dark:border-white/15 dark:bg-[#1C2128] dark:text-[#F6C86E] dark:hover:bg-[#262D37] transition-all duration-200 active:scale-95 overflow-hidden"
              aria-label={isDark ? 'التبديل إلى الوضع الساطع' : 'التبديل إلى الوضع الداكن'}
              title={isDark ? 'الوضع الساطع' : 'الوضع الداكن'}
            >
              <Sun
                className={`absolute h-[18px] w-[18px] transition-all duration-300 ${
                  isDark
                    ? 'rotate-0 scale-100 opacity-100'
                    : 'rotate-90 scale-0 opacity-0'
                }`}
                strokeWidth={2}
              />
              <Moon
                className={`absolute h-[18px] w-[18px] transition-all duration-300 ${
                  isDark
                    ? '-rotate-90 scale-0 opacity-0'
                    : 'rotate-0 scale-100 opacity-100'
                }`}
                strokeWidth={2}
              />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2E3238]/12 bg-white text-[#2E3238] hover:bg-[#EAF1F6] dark:border-white/15 dark:bg-[#1C2128] dark:text-[#E6ECF2] dark:hover:bg-[#262D37] transition-colors"
              aria-label="فتح القائمة"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Owner Mode Active Strip — strictly hidden in default customer Read-Only mode */}
        {isOwner && (
          <div className="border-t border-[#3A6B8C]/20 bg-[#2E3238] text-white">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#7BB2D9] shrink-0" />
                <span className="font-semibold">وضع المالك نشط — يمكنك تعديل الأسعار والألوان وإدارة المعرض</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenCatalogManager}
                  className="rounded-md bg-white/12 px-3 py-1.5 font-medium text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
                >
                  إدارة الألوان والأسعار
                </button>
                <button
                  type="button"
                  onClick={onLogoutOwner}
                  className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>تسجيل خروج المالك</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Slide-Over Navigation Drawer (☰) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0D1014]/65 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الجانبية"
        >
          <aside
            className="fixed top-0 left-0 h-full w-[85%] max-w-xs bg-white dark:bg-[#1C2128] dark:border-r dark:border-white/10 shadow-2xl flex flex-col justify-between p-5 transition-colors duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#2E3238]/10 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo-card.jpg"
                    alt="شعار مصنع حسن"
                    className="h-10 w-10 rounded-lg object-cover border border-[#2E3238]/10 dark:border-white/15 bg-white"
                  />
                  <span className="font-[var(--font-display)] text-sm font-bold text-[#2E3238] dark:text-[#F1F5F9]">
                    مصنع حسن
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#3A3D42] hover:bg-[#EAF1F6] dark:text-[#CBD5E1] dark:hover:bg-white/10 transition-colors"
                  aria-label="إغلاق القائمة"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Prominent Dedicated 3D House Preview Action */}
              <button
                type="button"
                onClick={handleOpen3D}
                className="mt-5 w-full flex items-center justify-between gap-3 rounded-xl steel-gradient-btn px-4 py-3.5 text-white shadow-md shadow-[#3A6B8C]/25 transition-all duration-150 hover:shadow-lg active:scale-[0.98]"
              >
                <span className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/18 shrink-0">
                    <Box className="h-5 w-5 text-white" strokeWidth={2.1} />
                  </span>
                  <span className="text-right leading-tight">
                    <span className="block font-[var(--font-display)] text-sm font-bold">
                      معاينة المنزل 3D
                    </span>
                    <span className="block text-[11px] text-white/80 font-medium">
                      صفحة تفاعلية مستقلة بالكامل
                    </span>
                  </span>
                </span>
                <ChevronLeft className="h-4 w-4 text-white/90 shrink-0" />
              </button>

              <nav className="mt-5 flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#2E3238] hover:bg-[#EAF1F6] hover:text-[#3A6B8C] dark:text-[#E6ECF2] dark:hover:bg-white/8 dark:hover:text-[#7BB2D9] transition-colors"
                  >
                    <span>{link.label}</span>
                  </a>
                ))}
                <a
                  href={`tel:${FACTORY_PHONE_INTL}`}
                  className="mt-2 flex items-center gap-2.5 rounded-lg bg-[#EAF1F6] px-3.5 py-2.5 text-sm font-semibold text-[#2E3238] hover:bg-[#dbe7f0] dark:bg-[#252C36] dark:text-[#E6ECF2] dark:hover:bg-[#2E3744] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#3A6B8C] dark:text-[#7BB2D9]" />
                  <span className="tabular-nums" dir="ltr">
                    {FACTORY_PHONE_LOCAL}
                  </span>
                </a>
              </nav>

              <div className="mt-4">
                <PWAInstallButton variant="full" />
              </div>
            </div>

            <div className="pt-4 border-t border-[#2E3238]/10 dark:border-white/10 space-y-2.5">
              {isOwner ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenCatalogManager();
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#EAF1F6] py-2.5 text-sm font-semibold text-[#2E3238] hover:bg-[#dbe7f0] dark:bg-[#252C36] dark:text-[#E6ECF2] dark:hover:bg-[#2E3744] transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#3A6B8C] dark:text-[#7BB2D9]" />
                    <span>إدارة الأسعار والألوان</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogoutOwner();
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>تسجيل خروج المالك</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenOwnerModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 rounded-lg border border-[#2E3238]/15 bg-[#F4F8FB] py-2.5 text-sm font-semibold text-[#2E3238] hover:bg-[#EAF1F6] dark:border-white/15 dark:bg-[#252C36] dark:text-[#E6ECF2] dark:hover:bg-[#2E3744] transition-colors"
                >
                  <Lock className="h-4 w-4 text-[#3A6B8C] dark:text-[#7BB2D9]" />
                  <span>دخول المالك</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
