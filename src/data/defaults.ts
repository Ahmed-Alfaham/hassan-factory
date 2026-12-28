import { FactoryCatalogData } from '../types';

export const FACTORY_PHONE_LOCAL = '07700300311';
export const FACTORY_PHONE_INTL = '+9647700300311';
export const FACTORY_WHATSAPP_NUMBER = '9647700300311';
export const DEFAULT_OWNER_PASSWORD = '123456';

export const HERO_IMAGE_URL = '/src/assets/images/hero_aluminum_villa_1798482681807.jpg';

export const SERVICE_IMAGES = {
  aluminum: '/src/assets/images/gallery_aluminum_window_1798482681667.jpg',
  pvc: '/src/assets/images/gallery_pvc_window_1798482682091.jpg',
  doubleGlass: '/src/assets/images/gallery_double_glass_1798482682200.jpg',
  partitions: '/src/assets/images/gallery_glass_partition_1798482682560.jpg',
  door: '/src/assets/images/gallery_aluminum_door_1798482683192.jpg',
};

export const INITIAL_FACTORY_DATA: FactoryCatalogData = {
  workTypes: [
    {
      id: 'wt-aluminum-window',
      label: 'شباك ألمنيوم',
      description: 'مقاطع ألمنيوم متينة بإغلاق محكم وعزل ممتاز للأتربة ومياه الأمطار',
      basePricePerSqm: 165000,
      category: 'شبابيك',
      kind: 'window-aluminum',
    },
    {
      id: 'wt-pvc-window',
      label: 'شباك PVC',
      description: 'نظام متعدد الغرف لعزل فائق للصوت والحرارة وتوفير الطاقة',
      basePricePerSqm: 185000,
      category: 'PVC',
      kind: 'window-pvc',
    },
    {
      id: 'wt-door',
      label: 'باب',
      description: 'أبواب ألمنيوم وPVC للمداخل والحمامات والغرف بتصاميم عصرية ومفصلات ثقيلة',
      basePricePerSqm: 210000,
      category: 'أبواب',
      kind: 'door',
    },
    {
      id: 'wt-glass',
      label: 'زجاج',
      description: 'قواطع وواجهات زجاج سيكوريت ودبل كلاس بمقاسات وتصاميم معمارية دقيقة',
      basePricePerSqm: 120000,
      category: 'زجاج',
      kind: 'glass',
    },
  ],
  profileColors: [
    {
      id: 'col-matte-black',
      name: 'أسود مطفي',
      hex: '#22252A',
      borderHex: '#15171A',
      priceDeltaPerSqm: 15000,
    },
    {
      id: 'col-white',
      name: 'أبيض',
      hex: '#F6F7F9',
      borderHex: '#CBD3DC',
      priceDeltaPerSqm: 0,
    },
    {
      id: 'col-silver',
      name: 'فضي',
      hex: '#C4CCD4',
      borderHex: '#9BA6B2',
      priceDeltaPerSqm: 5000,
    },
    {
      id: 'col-anthracite',
      name: 'رمادي أنثراسايت',
      hex: '#3A3D42',
      borderHex: '#25282C',
      priceDeltaPerSqm: 15000,
    },
    {
      id: 'col-wooden',
      name: 'خشبي',
      hex: '#8C5B36',
      borderHex: '#684124',
      priceDeltaPerSqm: 25000,
    },
  ],
  glassOptions: [
    {
      id: 'gl-clear',
      name: 'شفاف',
      description: 'إضاءة طبيعية كاملة ورؤية صافية',
      previewBg: 'linear-gradient(135deg, #d7e7f2 0%, #eef5fa 55%, #cfe1ee 100%)',
      previewOpacity: 0.58,
      priceDeltaPerSqm: 0,
    },
    {
      id: 'gl-reflective',
      name: 'عاكس',
      description: 'خصوصية نهارية عالية وتقليل وهج الشمس',
      previewBg: 'linear-gradient(135deg, #3a6b8c 0%, #7da4bf 45%, #2c4e66 100%)',
      previewOpacity: 0.85,
      priceDeltaPerSqm: 15000,
    },
    {
      id: 'gl-bronze',
      name: 'برونزي',
      description: 'لون دافئ فاخر يقلل شدة الإضاءة المباشرة',
      previewBg: 'linear-gradient(135deg, #7c5c43 0%, #b59578 50%, #5e4430 100%)',
      previewOpacity: 0.78,
      priceDeltaPerSqm: 15000,
    },
    {
      id: 'gl-double',
      name: 'دبل كلاس',
      description: 'طبقتان مع فراغ عازل للصوت والحرارة',
      previewBg: 'linear-gradient(135deg, #5d8aa8 0%, #bcd5e5 50%, #3a6b8c 100%)',
      previewOpacity: 0.74,
      priceDeltaPerSqm: 35000,
    },
    {
      id: 'gl-frosted',
      name: 'مثلج',
      description: 'خصوصية تامة مع مرور ناعم للضوء الطبيعي',
      previewBg: 'linear-gradient(135deg, #e3eaef 0%, #f7fafc 50%, #d4dee6 100%)',
      previewOpacity: 0.94,
      priceDeltaPerSqm: 10000,
    },
  ],
  galleryItems: [
    {
      id: 'gal-1',
      title: 'شبابيك ألمنيوم سحابة بزاوية بانورامية',
      category: 'شبابيك',
      imageUrl: '/src/assets/images/gallery_aluminum_window_1798482681667.jpg',
      description: 'مقاطع ألمنيوم أسود مطفي رفيعة مع زجاج دبل كلاس شفاف لإطلالة واسعة على الفناء.',
      specs: 'ألمنيوم أسود مطفي · دبل كلاس شفاف',
    },
    {
      id: 'gal-2',
      title: 'شباك PVC أبيض عازل للصوت والحرارة',
      category: 'PVC',
      imageUrl: '/src/assets/images/gallery_pvc_window_1798482682091.jpg',
      description: 'نظام فتح قلاب ومفصلي متعدد الغرف يمنح هدوءاً تاماً داخل غرف النوم والمعيشة.',
      specs: 'PVC أبيض · زجاج عازل مزدوج',
    },
    {
      id: 'gal-3',
      title: 'باب مدخل ألمنيوم أنثراسايت مع زجاج مثلج',
      category: 'أبواب',
      imageUrl: '/src/assets/images/gallery_aluminum_door_1798482683192.jpg',
      description: 'تصميم معماري عصري بمقبض ستانلس طولي وألواح جانبية مثلجة تحافظ على الخصوصية.',
      specs: 'رمادي أنثراسايت · زجاج مثلج',
    },
    {
      id: 'gal-4',
      title: 'واجهة كيرتن وول دبل كلاس عاكس',
      category: 'زجاج',
      imageUrl: '/src/assets/images/gallery_double_glass_1798482682200.jpg',
      description: 'واجهات تجارية وسكنية بزجاج عاكس أزرق فولاذي وهياكل ألمنيوم عالية التحمل.',
      specs: 'رمادي أنثراسايت · دبل كلاس عاكس',
    },
    {
      id: 'gal-5',
      title: 'قاطع زجاج سيكوريت مع باب سحاب',
      category: 'زجاج',
      imageUrl: '/src/assets/images/gallery_glass_partition_1798482682560.jpg',
      description: 'فواصل داخلية للمكاتب والمنازل بزجاج سيكوريت مقوى ومسارات ألمنيوم رفيعة.',
      specs: 'زجاج سيكوريت شفاف · إطار أسود مطفي',
    },
    {
      id: 'gal-6',
      title: 'واجهة فيلا متكاملة من الألمنيوم والزجاج',
      category: 'شبابيك',
      imageUrl: '/src/assets/images/hero_aluminum_villa_1798482681807.jpg',
      description: 'تنفيذ متكامل لشبابيك وأبواب سحابة بارتفاع السقف مع عزل حراري وصوتي متقدم.',
      specs: 'رمادي أنثراسايت · دبل كلاس عاكس',
    },
  ],
};

export function formatIQD(amount: number): string {
  return new Intl.NumberFormat('ar-IQ', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
