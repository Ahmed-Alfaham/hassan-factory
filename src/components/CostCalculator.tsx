import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  MessageCircle,
  Settings2,
} from 'lucide-react';
import {
  FACTORY_PHONE_LOCAL,
  FACTORY_WHATSAPP_NUMBER,
  formatIQD,
  formatNumber,
} from '../data/defaults';
import {
  GlassOptionItem,
  MeasurementUnit,
  ProfileColorItem,
  WorkTypeItem,
} from '../types';

interface CostCalculatorProps {
  workTypes: WorkTypeItem[];
  profileColors: ProfileColorItem[];
  glassOptions: GlassOptionItem[];
  selectedWorkTypeId: string;
  onChangeWorkTypeId: (id: string) => void;
  isOwner: boolean;
  onOpenCatalogManager: () => void;
}

export function CostCalculator({
  workTypes,
  profileColors,
  glassOptions,
  selectedWorkTypeId,
  onChangeWorkTypeId,
  isOwner,
  onOpenCatalogManager,
}: CostCalculatorProps) {
  const [unit, setUnit] = useState<MeasurementUnit>('cm');
  const [widthInput, setWidthInput] = useState<string>('150');
  const [heightInput, setHeightInput] = useState<string>('120');
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedColorId, setSelectedColorId] = useState<string>(
    profileColors[0]?.id || ''
  );
  const [selectedGlassId, setSelectedGlassId] = useState<string>(
    glassOptions[0]?.id || ''
  );

  // Keep selections valid if owner adds/deletes items
  useEffect(() => {
    if (!workTypes.some((w) => w.id === selectedWorkTypeId) && workTypes[0]) {
      onChangeWorkTypeId(workTypes[0].id);
    }
  }, [workTypes, selectedWorkTypeId, onChangeWorkTypeId]);

  useEffect(() => {
    if (!profileColors.some((c) => c.id === selectedColorId) && profileColors[0]) {
      setSelectedColorId(profileColors[0].id);
    }
  }, [profileColors, selectedColorId]);

  useEffect(() => {
    if (!glassOptions.some((g) => g.id === selectedGlassId) && glassOptions[0]) {
      setSelectedGlassId(glassOptions[0].id);
    }
  }, [glassOptions, selectedGlassId]);

  const activeWorkType =
    workTypes.find((w) => w.id === selectedWorkTypeId) || workTypes[0];
  const activeColor =
    profileColors.find((c) => c.id === selectedColorId) || profileColors[0];
  const activeGlass =
    glassOptions.find((g) => g.id === selectedGlassId) || glassOptions[0];

  const handleUnitChange = (nextUnit: MeasurementUnit) => {
    if (nextUnit === unit) return;
    const w = parseFloat(widthInput);
    const h = parseFloat(heightInput);
    if (!Number.isNaN(w) && w > 0) {
      setWidthInput(
        nextUnit === 'm'
          ? String(Number((w / 100).toFixed(2)))
          : String(Math.round(w * 100))
      );
    }
    if (!Number.isNaN(h) && h > 0) {
      setHeightInput(
        nextUnit === 'm'
          ? String(Number((h / 100).toFixed(2)))
          : String(Math.round(h * 100))
      );
    }
    setUnit(nextUnit);
  };

  const calculation = useMemo(() => {
    const rawW = parseFloat(widthInput);
    const rawH = parseFloat(heightInput);
    const isValid =
      !Number.isNaN(rawW) &&
      !Number.isNaN(rawH) &&
      rawW > 0 &&
      rawH > 0 &&
      quantity >= 1;

    if (!isValid || !activeWorkType || !activeColor || !activeGlass) {
      return {
        isValid: false,
        widthM: 0,
        heightM: 0,
        unitArea: 0,
        totalArea: 0,
        unitPricePerSqm: 0,
        estimatedTotal: 0,
      };
    }

    const widthM = unit === 'cm' ? rawW / 100 : rawW;
    const heightM = unit === 'cm' ? rawH / 100 : rawH;
    const unitArea = widthM * heightM;
    const totalArea = unitArea * quantity;
    const unitPricePerSqm = Math.max(
      0,
      activeWorkType.basePricePerSqm +
        activeColor.priceDeltaPerSqm +
        activeGlass.priceDeltaPerSqm
    );
    const estimatedTotal = totalArea * unitPricePerSqm;

    return {
      isValid: true,
      widthM,
      heightM,
      unitArea,
      totalArea,
      unitPricePerSqm,
      estimatedTotal,
    };
  }, [widthInput, heightInput, unit, quantity, activeWorkType, activeColor, activeGlass]);

  const whatsappHref = useMemo(() => {
    if (!calculation.isValid || !activeWorkType || !activeColor || !activeGlass) {
      return '';
    }

    const unitLabel = unit === 'cm' ? 'سم' : 'متر';
    const messageLines = [
      'السلام عليكم، أرغب بطلب تسعيرة وتنفيذ من *مصنع حسن للألمنيوم والـ PVC*:',
      '',
      `• نوع العمل: ${activeWorkType.label}`,
      `• القياسات: العرض ${widthInput} ${unitLabel} × الارتفاع ${heightInput} ${unitLabel}`,
      `• العدد: ${quantity}`,
      `• لون المقطع: ${activeColor.name}`,
      `• نوع/لون الزجاج: ${activeGlass.name}`,
      `• مساحة القطعة الواحدة: ${formatNumber(calculation.unitArea)} م²`,
      `• إجمالي المساحة: ${formatNumber(calculation.totalArea)} م²`,
      `• التكلفة التقديرية: ${formatIQD(calculation.estimatedTotal)} دينار عراقي`,
      '',
      'يرجى تأكيد السعر النهائي وموعد أخذ القياس.',
    ];

    return `https://wa.me/${FACTORY_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      messageLines.join('\n')
    )}`;
  }, [calculation, activeWorkType, activeColor, activeGlass, unit, widthInput, heightInput, quantity]);

  // Compute safe visual aspect ratio for the live architectural frame preview
  const previewDimensions = useMemo(() => {
    const w = calculation.isValid ? calculation.widthM : 1.5;
    const h = calculation.isValid ? calculation.heightM : 1.2;
    const maxW = 240;
    const maxH = 190;
    const ratio = w / h;
    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    return {
      width: Math.max(84, Math.round(drawW)),
      height: Math.max(72, Math.round(drawH)),
    };
  }, [calculation.isValid, calculation.widthM, calculation.heightM]);

  return (
    <section
      id="calculator"
      className="relative bg-gradient-to-b from-[#EAF1F6] via-[#F2F6FA] to-[#EAF1F6] dark:from-[#171B20] dark:via-[#191E24] dark:to-[#171B20] py-14 sm:py-20 transition-colors duration-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#3A6B8C] dark:text-[#7BB2D9]">
              حاسبة المساحة والتكلفة
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#2E3238] dark:text-[#F1F5F9]">
              احسب تكلفة مشروعك التقديرية فوراً
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#3A3D42]/85 dark:text-[#A9B4C2]">
              اختر نوع العمل والقياسات ولون المقطع والزجاج، ثم أرسل جميع التفاصيل مباشرة إلى واتساب المصنع ({FACTORY_PHONE_LOCAL}).
            </p>
          </div>

          {isOwner && (
            <button
              type="button"
              onClick={onOpenCatalogManager}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2E3238] dark:bg-[#262E39] dark:border dark:border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3D42] dark:hover:bg-[#313B49] transition-colors whitespace-nowrap shrink-0"
            >
              <Settings2 className="h-4 w-4 text-[#7BB2D9]" />
              <span>تعديل الأسعار والألوان والمقاطع</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Controls Panel */}
          <div className="glass-surface rounded-2xl p-5 sm:p-7 shadow-lg shadow-[#2E3238]/6 dark:shadow-black/30 lg:col-span-7 space-y-6">
            {/* 1. Work Type */}
            <div>
              <label className="block text-sm font-bold text-[#2E3238] dark:text-[#F1F5F9] mb-2.5">
                1. نوع العمل
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {workTypes.map((wt) => {
                  const active = wt.id === activeWorkType?.id;
                  return (
                    <button
                      key={wt.id}
                      type="button"
                      onClick={() => onChangeWorkTypeId(wt.id)}
                      className={`rounded-xl border px-3 py-3 text-center text-sm font-bold transition-all duration-150 ${
                        active
                          ? 'border-[#3A6B8C] bg-[#3A6B8C] text-white shadow-sm'
                          : 'border-[#2E3238]/12 bg-white text-[#2E3238] hover:border-[#3A6B8C]/40 hover:bg-[#F4F8FB] dark:border-white/12 dark:bg-[#232932] dark:text-[#E6ECF2] dark:hover:border-[#7BB2D9]/50 dark:hover:bg-[#2A323D]'
                      }`}
                    >
                      {wt.label}
                    </button>
                  );
                })}
              </div>
              {activeWorkType?.description && (
                <p className="mt-2 text-xs text-[#3A3D42]/80 dark:text-[#94A3B8]">
                  {activeWorkType.description}
                </p>
              )}
            </div>

            {/* 2. Dimensions & Unit */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <label className="text-sm font-bold text-[#2E3238] dark:text-[#F1F5F9]">
                  2. القياسات والعدد
                </label>
                <div className="inline-flex rounded-lg bg-[#EAF1F6] p-1 border border-[#2E3238]/8 dark:bg-[#15191E] dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('cm')}
                    className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                      unit === 'cm'
                        ? 'bg-white text-[#2E3238] shadow-xs dark:bg-[#2A333F] dark:text-white'
                        : 'text-[#3A3D42]/75 hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:text-white'
                    }`}
                  >
                    سنتيمتر (سم)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('m')}
                    className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${
                      unit === 'm'
                        ? 'bg-white text-[#2E3238] shadow-xs dark:bg-[#2A333F] dark:text-white'
                        : 'text-[#3A3D42]/75 hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:text-white'
                    }`}
                  >
                    متر (م)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="calc-width"
                    className="block text-xs font-medium text-[#3A3D42] dark:text-[#B6C0CC] mb-1"
                  >
                    العرض ({unit === 'cm' ? 'سم' : 'م'})
                  </label>
                  <input
                    id="calc-width"
                    type="number"
                    min="0.1"
                    step={unit === 'cm' ? '1' : '0.05'}
                    value={widthInput}
                    onChange={(e) => setWidthInput(e.target.value)}
                    placeholder={unit === 'cm' ? '150' : '1.5'}
                    className="w-full rounded-xl border border-[#2E3238]/15 bg-white px-4 py-2.5 text-base font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white tabular-nums focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:outline-none focus:ring-2 focus:ring-[#3A6B8C]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="calc-height"
                    className="block text-xs font-medium text-[#3A3D42] dark:text-[#B6C0CC] mb-1"
                  >
                    الارتفاع ({unit === 'cm' ? 'سم' : 'م'})
                  </label>
                  <input
                    id="calc-height"
                    type="number"
                    min="0.1"
                    step={unit === 'cm' ? '1' : '0.05'}
                    value={heightInput}
                    onChange={(e) => setHeightInput(e.target.value)}
                    placeholder={unit === 'cm' ? '120' : '1.2'}
                    className="w-full rounded-xl border border-[#2E3238]/15 bg-white px-4 py-2.5 text-base font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white tabular-nums focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:outline-none focus:ring-2 focus:ring-[#3A6B8C]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="calc-qty"
                    className="block text-xs font-medium text-[#3A3D42] dark:text-[#B6C0CC] mb-1"
                  >
                    العدد (قطع متطابقة)
                  </label>
                  <input
                    id="calc-qty"
                    type="number"
                    min="1"
                    max="200"
                    step="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(1, parseInt(e.target.value || '1', 10)))
                    }
                    className="w-full rounded-xl border border-[#2E3238]/15 bg-white px-4 py-2.5 text-base font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white tabular-nums focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:outline-none focus:ring-2 focus:ring-[#3A6B8C]/15"
                  />
                </div>
              </div>
            </div>

            {/* 3. Profile Color */}
            <div>
              <label className="block text-sm font-bold text-[#2E3238] dark:text-[#F1F5F9] mb-2.5">
                3. لون المقطع
              </label>
              <div className="flex flex-wrap gap-2.5">
                {profileColors.map((color) => {
                  const active = color.id === activeColor?.id;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedColorId(color.id)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                        active
                          ? 'border-[#3A6B8C] bg-white text-[#2E3238] shadow-sm ring-1 ring-[#3A6B8C]/30 dark:border-[#7BB2D9] dark:bg-[#2B3543] dark:text-white dark:ring-[#7BB2D9]/35'
                          : 'border-[#2E3238]/12 bg-white/80 text-[#3A3D42] hover:border-[#3A6B8C]/35 hover:bg-white dark:border-white/12 dark:bg-[#232932] dark:text-[#CBD5E1] dark:hover:border-[#7BB2D9]/45 dark:hover:bg-[#2A323D]'
                      }`}
                    >
                      <span
                        className="relative inline-flex h-5 w-5 items-center justify-center rounded-md border"
                        style={{
                          backgroundColor: color.hex,
                          borderColor: color.borderHex || 'rgba(0,0,0,0.2)',
                        }}
                      >
                        {active && (
                          <Check
                            className="h-3.5 w-3.5"
                            style={{
                              color:
                                color.hex.toLowerCase() === '#f6f7f9' ||
                                color.hex.toLowerCase() === '#ffffff' ||
                                color.hex.toLowerCase() === '#c4ccd4'
                                  ? '#2E3238'
                                  : '#FFFFFF',
                            }}
                            strokeWidth={3}
                          />
                        )}
                      </span>
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Glass Color & Type */}
            <div>
              <label className="block text-sm font-bold text-[#2E3238] dark:text-[#F1F5F9] mb-2.5">
                4. لون ونوع الزجاج
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {glassOptions.map((glass) => {
                  const active = glass.id === activeGlass?.id;
                  return (
                    <button
                      key={glass.id}
                      type="button"
                      onClick={() => setSelectedGlassId(glass.id)}
                      className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition-all duration-150 ${
                        active
                          ? 'border-[#3A6B8C] bg-white shadow-sm ring-1 ring-[#3A6B8C]/30 dark:border-[#7BB2D9] dark:bg-[#2B3543] dark:ring-[#7BB2D9]/35'
                          : 'border-[#2E3238]/12 bg-white/75 hover:border-[#3A6B8C]/35 hover:bg-white dark:border-white/12 dark:bg-[#232932] dark:hover:border-[#7BB2D9]/45 dark:hover:bg-[#2A323D]'
                      }`}
                    >
                      <span
                        className="h-8 w-full rounded-lg border border-[#2E3238]/12 dark:border-white/15"
                        style={{
                          background: glass.previewBg,
                          opacity: glass.previewOpacity,
                        }}
                      />
                      <span className="text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2]">
                        {glass.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              {activeGlass?.description && (
                <p className="mt-2 text-xs text-[#3A3D42]/80 dark:text-[#94A3B8]">
                  {activeGlass.description}
                </p>
              )}
            </div>
          </div>

          {/* Live Summary & Visual Frame Preview */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#2E3238] dark:bg-[#101317] dark:border dark:border-white/10 p-5 sm:p-7 text-white shadow-xl shadow-[#2E3238]/15 dark:shadow-black/45 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/12">
                <div className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-[#7BB2D9]" />
                  <h3 className="font-[var(--font-display)] text-lg font-bold">
                    ملخص التكلفة التقديرية
                  </h3>
                </div>
                <span className="text-xs text-white/65">
                  {activeWorkType?.label}
                </span>
              </div>

              {/* Architectural Frame Live Preview */}
              <div className="my-5 flex flex-col items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 px-4 py-6 min-h-[225px]">
                <div
                  className="relative transition-all duration-200 flex items-center justify-center shadow-lg"
                  style={{
                    width: `${previewDimensions.width}px`,
                    height: `${previewDimensions.height}px`,
                    backgroundColor: activeColor?.hex || '#3A3D42',
                    padding: activeWorkType?.kind === 'glass' ? '5px' : '11px',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  {/* Glass Interior */}
                  <div
                    className="relative h-full w-full overflow-hidden"
                    style={{
                      background:
                        activeGlass?.previewBg ||
                        'linear-gradient(135deg, #d7e7f2 0%, #eef5fa 100%)',
                      opacity: activeGlass?.previewOpacity ?? 0.8,
                    }}
                  >
                    {/* Sash Divider for Windows */}
                    {(activeWorkType?.kind === 'window-aluminum' ||
                      activeWorkType?.kind === 'window-pvc') && (
                      <div
                        className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[5px]"
                        style={{ backgroundColor: activeColor?.hex || '#3A3D42' }}
                      />
                    )}
                    {/* Subtle Handle for Door or Window */}
                    {activeWorkType?.kind === 'door' && (
                      <div
                        className="absolute top-1/2 -translate-y-1/2 left-3 h-10 w-1.5 rounded-full bg-white/85 shadow-sm"
                      />
                    )}
                    {/* Diagonal Glass Specular Reflection */}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(125deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.05) 38%, transparent 55%)',
                      }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3 text-xs text-white/75 tabular-nums">
                  <span>
                    العرض: {calculation.isValid ? formatNumber(calculation.widthM) : '—'} م
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    الارتفاع: {calculation.isValid ? formatNumber(calculation.heightM) : '—'} م
                  </span>
                </div>
              </div>

              {/* Breakdown Rows */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-white/80">
                  <span>لون المقطع</span>
                  <span className="font-semibold text-white">{activeColor?.name}</span>
                </div>
                <div className="flex items-center justify-between text-white/80">
                  <span>نوع الزجاج</span>
                  <span className="font-semibold text-white">{activeGlass?.name}</span>
                </div>
                <div className="flex items-center justify-between text-white/80">
                  <span>مساحة القطعة الواحدة</span>
                  <span className="font-semibold text-white tabular-nums">
                    {calculation.isValid ? `${formatNumber(calculation.unitArea)} م²` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-white/80">
                  <span>إجمالي المساحة ({quantity} قطعة)</span>
                  <span className="font-semibold text-white tabular-nums">
                    {calculation.isValid ? `${formatNumber(calculation.totalArea)} م²` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-white/80">
                  <span>سعر المتر المربع التقديري</span>
                  <span className="font-semibold text-white tabular-nums">
                    {calculation.isValid ? `${formatIQD(calculation.unitPricePerSqm)} د.ع` : '—'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15">
              <div className="flex items-baseline justify-between gap-2 mb-4">
                <span className="text-sm text-white/80">التكلفة التقديرية</span>
                <div className="text-left">
                  <span className="font-[var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    {calculation.isValid
                      ? formatIQD(calculation.estimatedTotal)
                      : '0'}
                  </span>
                  <span className="mr-1.5 text-xs font-medium text-[#9BC6E4]">
                    د.ع
                  </span>
                </div>
              </div>

              {calculation.isValid ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-[#0F2A1A] transition-all duration-150 hover:bg-[#1ebe5a] active:scale-[0.98]"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>إرسال الطلب عبر واتساب</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366]/45 px-5 py-3.5 text-sm font-bold text-[#0F2A1A] cursor-not-allowed"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>إرسال الطلب عبر واتساب</span>
                </button>
              )}

              <p className="mt-2.5 text-center text-[11px] leading-relaxed text-white/60">
                الأسعار تقديرية وتشمل التصنيع والتركيب المبدئي؛ يُعتمد السعر النهائي بعد المعاينة وأخذ القياس الفعلي.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
