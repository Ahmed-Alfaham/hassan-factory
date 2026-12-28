import { Calculator, MessageCircle, Phone } from 'lucide-react';
import {
  FACTORY_PHONE_INTL,
  FACTORY_PHONE_LOCAL,
  FACTORY_WHATSAPP_NUMBER,
  HERO_IMAGE_URL,
} from '../data/defaults';
import { PWAInstallButton } from './PWAInstallButton';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  const whatsappHref = `https://wa.me/${FACTORY_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'السلام عليكم، أرغب بالاستفسار عن تصنيع وتركيب الشبابيك والأبواب لدى مصنع حسن للألمنيوم والـ PVC.'
  )}`;

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#EAF1F6] via-[#F4F8FB] to-white dark:from-[#1B222C] dark:via-[#161A20] dark:to-[#13161A] transition-colors duration-200"
    >
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Content Column */}
          <div className="flex flex-col justify-center lg:col-span-6 lg:pl-6">
            <div className="flex items-center gap-3.5 mb-5">
              <img
                src="/logo-card.jpg"
                alt="شعار مصنع حسن للألمنيوم والـ PVC"
                className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-xl object-cover shadow-sm border border-[#2E3238]/10 dark:border-white/15 bg-white"
              />
              <div className="text-sm leading-snug">
                <p className="font-[var(--font-display)] font-bold text-[#2E3238] dark:text-[#F1F5F9] text-base">
                  Hassan Factory for Aluminum &amp; PVC
                </p>
                <p className="text-[#3A3D42]/80 dark:text-[#A9B4C2]">
                  تصنيع وتركيب · شبابيك · أبواب · زجاج معماري
                </p>
              </div>
            </div>

            <h1 className="font-[var(--font-display)] text-[clamp(2rem,4vw,3.35rem)] font-extrabold leading-[1.2] tracking-tight text-[#2E3238] dark:text-[#F8FAFC]">
              دقة معمارية في تصنيع الألمنيوم والـ PVC والزجاج
            </h1>

            <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#3A3D42]/90 dark:text-[#C5CFDB]">
              ننفذ الشبابيك والأبواب ومقاطع الألمنيوم وأنظمة الـ PVC العازلة للصوت والحرارة وأعمال الدبل كلاس والسيكوريت بمقاسات دقيقة وتشطيب يليق بمشروعك السكني أو التجاري.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#calculator"
                className="inline-flex items-center gap-2 rounded-lg steel-gradient-btn px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#3A6B8C]/20 transition-all duration-150 hover:shadow-lg active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Calculator className="h-4 w-4 shrink-0" />
                <span>احسب تكلفة مشروعك</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#2E3238]/15 bg-white px-6 py-3 text-sm font-bold text-[#2E3238] transition-all duration-150 hover:border-[#3A6B8C]/40 hover:bg-[#EAF1F6] dark:border-white/15 dark:bg-[#1C2128] dark:text-[#F1F5F9] dark:hover:border-[#7BB2D9]/50 dark:hover:bg-[#252C36] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366] shrink-0" />
                <span>تواصل عبر واتساب</span>
              </a>
            </div>

            {/* Secondary Utilities: Direct Call & PWA Install */}
            <div className="mt-6 flex flex-wrap items-center gap-4 pt-5 border-t border-[#2E3238]/10 dark:border-white/10">
              <a
                href={`tel:${FACTORY_PHONE_INTL}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E3238] hover:text-[#3A6B8C] dark:text-[#E6ECF2] dark:hover:text-[#7BB2D9] transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 text-[#3A6B8C] dark:text-[#7BB2D9]" />
                <span>اتصال مباشر:</span>
                <span className="tabular-nums font-bold" dir="ltr">
                  {FACTORY_PHONE_LOCAL}
                </span>
              </a>
              <span className="hidden sm:inline text-[#2E3238]/20 dark:text-white/20" aria-hidden="true">
                |
              </span>
              <PWAInstallButton variant="compact" />
            </div>
          </div>

          {/* Architectural Showcase Image Column */}
          <div className="relative lg:col-span-6 min-h-[290px] sm:min-h-[380px] lg:min-h-[470px]">
            <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#2E3238]/10 dark:border-white/12 shadow-xl shadow-[#2E3238]/8 dark:shadow-black/40">
              <ResilientImage
                src={HERO_IMAGE_URL}
                alt="واجهة فيلا عصرية منفذة بمقاطع الألمنيوم وزجاج الدبل كلاس من مصنع حسن"
                className="h-full w-full object-cover"
                fallbackTitle="مصنع حسن للألمنيوم والـ PVC"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2E3238]/80 via-[#2E3238]/15 to-transparent" />
              <div className="absolute bottom-0 right-0 left-0 p-5 sm:p-6 text-white">
                <p className="text-xs font-medium text-white/80">
                  واجهات سكنية وتجارية · عزل حراري وصوتي
                </p>
                <p className="mt-1 font-[var(--font-display)] text-lg sm:text-xl font-bold">
                  جودة التنفيذ تبدأ من دقة القياس والمقطع
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Clean full-width specs strip below the split */}
        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#2E3238]/10 dark:border-white/10 pt-7 sm:grid-cols-3 sm:gap-8">
          <div>
            <p className="font-[var(--font-display)] text-base font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              01. مقاطع ألمنيوم وPVC معتمدة
            </p>
            <p className="mt-1 text-sm text-[#3A3D42]/80 dark:text-[#A9B4C2]">
              سماكات مدروسة وإكسسوارات متينة تتحمل أجواء العراق وتقلبات الحرارة.
            </p>
          </div>
          <div>
            <p className="font-[var(--font-display)] text-base font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              02. عزل صوتي وحراري فعّال
            </p>
            <p className="mt-1 text-sm text-[#3A3D42]/80 dark:text-[#A9B4C2]">
              أنظمة دبل كلاس ومقاطع محكمة تقلل الضوضاء وفقدان التبريد داخل المبنى.
            </p>
          </div>
          <div>
            <p className="font-[var(--font-display)] text-base font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              03. تسعير فوري وتواصل مباشر
            </p>
            <p className="mt-1 text-sm text-[#3A3D42]/80 dark:text-[#A9B4C2]">
              احسب مساحتك وتكلفتك التقديرية الآن وأرسل الطلب مباشرة عبر واتساب.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
