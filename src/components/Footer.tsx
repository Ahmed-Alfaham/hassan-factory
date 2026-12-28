import { Lock, LogOut, MessageCircle, Phone } from 'lucide-react';
import {
  FACTORY_PHONE_INTL,
  FACTORY_PHONE_LOCAL,
  FACTORY_WHATSAPP_NUMBER,
} from '../data/defaults';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  isOwner: boolean;
  onOpenOwnerModal: () => void;
  onLogoutOwner: () => void;
}

export function Footer({
  isOwner,
  onOpenOwnerModal,
  onLogoutOwner,
}: FooterProps) {
  const whatsappUrl = `https://wa.me/${FACTORY_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'السلام عليكم، أرغب بالتواصل مع مصنع حسن للألمنيوم والـ PVC.'
  )}`;

  return (
    <>
      <footer id="contact" className="bg-[#2E3238] dark:bg-[#0D1014] dark:border-t dark:border-white/10 text-white transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/logo-card.jpg"
                  alt="شعار مصنع حسن للألمنيوم والـ PVC"
                  className="h-14 w-14 rounded-xl object-cover border border-white/15 bg-white"
                />
                <div>
                  <p className="font-[var(--font-display)] text-lg font-bold text-white">
                    مصنع حسن للألمنيوم والـ PVC
                  </p>
                  <p className="text-xs text-white/70">
                    Hassan Factory for Aluminum &amp; PVC
                  </p>
                </div>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-white/75">
                متخصصون في تصنيع وتركيب الشبابيك، الأبواب، مقاطع الألمنيوم، أنظمة الـ PVC العازلة للصوت والحرارة، وأعمال الزجاج المعماري والدبل كلاس والسيكوريت.
              </p>
              <div className="pt-1">
                <PWAInstallButton variant="dark" />
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="font-[var(--font-display)] text-sm font-bold text-[#9BC6E4]">
                روابط سريعة
              </h3>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li>
                  <a href="#home" className="hover:text-white transition-colors">
                    الرئيسية
                  </a>
                </li>
                <li>
                  <a
                    href="#services"
                    className="hover:text-white transition-colors"
                  >
                    الخدمات والمنتجات
                  </a>
                </li>
                <li>
                  <a
                    href="#calculator"
                    className="hover:text-white transition-colors"
                  >
                    حاسبة التكلفة
                  </a>
                </li>
                <li>
                  <a
                    href="#gallery"
                    className="hover:text-white transition-colors"
                  >
                    معرض الأعمال
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Actions */}
            <div className="md:col-span-4 space-y-3">
              <h3 className="font-[var(--font-display)] text-sm font-bold text-[#9BC6E4]">
                تواصل معنا مباشرة
              </h3>
              <p className="text-2xl font-bold text-white tabular-nums tracking-wide" dir="ltr">
                {FACTORY_PHONE_LOCAL}
              </p>
              <p className="text-xs text-white/65" dir="ltr">
                {FACTORY_PHONE_INTL}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href={`tel:${FACTORY_PHONE_INTL}`}
                  className="inline-flex items-center gap-2 rounded-lg steel-gradient-btn px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="h-4 w-4" />
                  <span>اتصال مباشر</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#0F2A1A] hover:bg-[#1ebe5a] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>واتساب</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Bar with Owner Login / Logout */}
          <div className="mt-10 flex flex-col gap-4 border-t border-white/12 pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-white/65">
            <p>
              © {new Date().getFullYear()} مصنع حسن للألمنيوم والـ PVC. جميع الحقوق محفوظة.
            </p>

            {isOwner ? (
              <button
                type="button"
                onClick={onLogoutOwner}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>تسجيل خروج المالك</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenOwnerModal}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white/90 hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>دخول المالك</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (compact single button respecting mobile viewport) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل عبر واتساب 07700300311"
        className="fixed bottom-5 left-5 z-30 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#2E3238]/30 transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        <MessageCircle className="h-7 w-7 fill-current" strokeWidth={1.6} />
      </a>
    </>
  );
}
