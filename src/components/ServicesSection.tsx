import { ArrowLeft } from 'lucide-react';
import { SERVICE_IMAGES } from '../data/defaults';
import { WorkTypeItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  workTypes: WorkTypeItem[];
  onSelectWorkTypeForCalc: (workTypeId: string) => void;
}

interface ServiceCardMeta {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string;
  imageUrl: string;
  spanClass: string;
  targetKind: WorkTypeItem['kind'];
}

const SERVICE_CARDS: ServiceCardMeta[] = [
  {
    number: '01',
    title: 'شبابيك وأبواب الألمنيوم',
    subtitle: 'أنظمة سحابة ومفصلية وقلابة',
    description:
      'تصنيع وتركيب شبابيك وأبواب الألمنيوم بمقاطع حرارية وعادية عالية التحمل مع إكسسوارات إغلاق محكمة ومقاومة للغبار والمطر.',
    highlights: 'أسود مطفي · رمادي أنثراسايت · أبيض · فضي · خشبي',
    imageUrl: SERVICE_IMAGES.aluminum,
    spanClass: 'lg:col-span-7',
    targetKind: 'window-aluminum',
  },
  {
    number: '02',
    title: 'أنظمة الـ PVC العازلة للصوت والحرارة',
    subtitle: 'عزل متعدد الغرف',
    description:
      'شبابيك وأبواب uPVC مصممة خصيصاً لعزل الضوضاء الخارجية والحفاظ على برودة المكان صيفاً ودفئه شتاءً مع سهولة التنظيف.',
    highlights: 'مقاوم للأشعة والرطوبة · إحكام إغلاق مطاطي مزدوج',
    imageUrl: SERVICE_IMAGES.pvc,
    spanClass: 'lg:col-span-5',
    targetKind: 'window-pvc',
  },
  {
    number: '03',
    title: 'الزجاج المزدوج دبل كلاس والسيكوريت',
    subtitle: 'أمان وعزل متقدم',
    description:
      'تجهيز وتركيب ألواح الزجاج المزدوج العازل للحرارة وزجاج السيكوريت المقوى المضاد للكسر بألوان شفافة وعاكسة وبرونزية ومثلجة.',
    highlights: 'شفاف · عاكس · برونزي · مثلج · دبل كلاس',
    imageUrl: SERVICE_IMAGES.doubleGlass,
    spanClass: 'lg:col-span-5',
    targetKind: 'glass',
  },
  {
    number: '04',
    title: 'قواطع وواجهات الزجاج المعماري',
    subtitle: 'حلول سكنية وتجارية ومكتبية',
    description:
      'تنفيذ واجهات المحلات والشركات، قواطع المكاتب الزجاجية، وأبواب المداخل والـ Showers بأطر ألمنيوم رفيعة وإكسسوارات ستانلس ستيل.',
    highlights: 'واجهات كيرتن وول · أبواب سيكوريت · فواصل داخلية',
    imageUrl: SERVICE_IMAGES.partitions,
    spanClass: 'lg:col-span-7',
    targetKind: 'door',
  },
];

export function ServicesSection({
  workTypes,
  onSelectWorkTypeForCalc,
}: ServicesSectionProps) {
  const handleChooseService = (kind: WorkTypeItem['kind']) => {
    const match = workTypes.find((wt) => wt.kind === kind) || workTypes[0];
    if (match) {
      onSelectWorkTypeForCalc(match.id);
    }
    const calcEl = document.getElementById('calculator');
    if (calcEl) {
      calcEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="services" className="bg-white dark:bg-[#13161A] py-14 sm:py-20 transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#3A6B8C] dark:text-[#7BB2D9]">
              الخدمات والمنتجات
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              حلول متكاملة للألمنيوم والـ PVC وأعمال الزجاج
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#3A3D42]/80 dark:text-[#A9B4C2]">
            اختر أي خدمة للاطلاع على التفاصيل أو الانتقال مباشرة إلى حاسبة التكلفة التقديرية.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {SERVICE_CARDS.map((card) => (
            <article
              key={card.number}
              className={`group flex flex-col overflow-hidden rounded-2xl border border-[#2E3238]/10 bg-[#F4F8FB]/70 dark:border-white/10 dark:bg-[#1C2128] transition-all duration-200 hover:border-[#3A6B8C]/35 dark:hover:border-[#7BB2D9]/45 hover:shadow-lg hover:shadow-[#2E3238]/6 dark:hover:shadow-black/35 ${card.spanClass}`}
            >
              <div className="relative h-56 sm:h-64 overflow-hidden bg-[#EAF1F6] dark:bg-[#232932]">
                <ResilientImage
                  src={card.imageUrl}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={card.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2E3238]/45 via-transparent to-transparent" />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-baseline gap-2.5 text-xs text-[#3A6B8C] dark:text-[#7BB2D9] font-semibold">
                    <span className="tabular-nums">{card.number}.</span>
                    <span aria-hidden="true">·</span>
                    <span>{card.subtitle}</span>
                  </div>
                  <h3 className="mt-2 font-[var(--font-display)] text-xl font-bold text-[#2E3238] dark:text-[#F1F5F9]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3A3D42]/85 dark:text-[#B6C0CC]">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#2E3238]/8 dark:border-white/10">
                  <span className="text-xs text-[#3A3D42]/75 dark:text-[#94A3B8]">
                    {card.highlights}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleChooseService(card.targetKind)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#3A6B8C] hover:text-[#2c536e] dark:text-[#7BB2D9] dark:hover:text-[#A4CEEB] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>احسب التكلفة</span>
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
