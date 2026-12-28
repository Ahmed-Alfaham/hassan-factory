import { ChangeEvent, FormEvent, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  FactoryCatalogData,
  GalleryCategory,
  GalleryItem,
  GlassOptionItem,
  ProfileColorItem,
  WorkTypeItem,
} from '../types';

interface OwnerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (password: string) => boolean;
  onChangePassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; message: string };
}

export function OwnerAuthModal({
  isOpen,
  onClose,
  onLogin,
  onChangePassword,
}: OwnerAuthModalProps) {
  const [tab, setTab] = useState<'login' | 'password'>('login');
  const [loginInput, setLoginInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const resetForms = () => {
    setLoginInput('');
    setLoginError('');
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setPwdFeedback(null);
  };

  const handleClose = () => {
    resetForms();
    setTab('login');
    onClose();
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const success = onLogin(loginInput);
    if (success) {
      handleClose();
    } else {
      setLoginError('كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleChangePwdSubmit = (e: FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);
    if (newPwd !== confirmPwd) {
      setPwdFeedback({
        ok: false,
        message: 'تأكيد كلمة المرور الجديدة غير متطابق.',
      });
      return;
    }
    const result = onChangePassword(currentPwd, newPwd);
    setPwdFeedback(result);
    if (result.ok) {
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1014]/70 backdrop-blur-sm p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-auth-title"
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C2128] p-6 shadow-2xl border border-[#2E3238]/10 dark:border-white/12 text-right transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#2E3238]/10 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1F6] text-[#3A6B8C] dark:bg-[#25313F] dark:text-[#7BB2D9]">
              {tab === 'login' ? (
                <Lock className="h-5 w-5" />
              ) : (
                <KeyRound className="h-5 w-5" />
              )}
            </span>
            <div>
              <h3
                id="owner-auth-title"
                className="font-[var(--font-display)] text-lg font-bold text-[#2E3238] dark:text-[#F1F5F9]"
              >
                {tab === 'login' ? 'دخول المالك' : 'تغيير كلمة المرور'}
              </h3>
              <p className="text-xs text-[#3A3D42]/75 dark:text-[#94A3B8]">
                إدارة الأسعار والألوان ومعرض الأعمال
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-[#3A3D42]/70 hover:bg-[#EAF1F6] hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:bg-white/10 dark:hover:text-white transition-colors"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-[#EAF1F6] dark:bg-[#15191E] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setPwdFeedback(null);
            }}
            className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition-colors ${
              tab === 'login'
                ? 'bg-white text-[#2E3238] shadow-xs dark:bg-[#2A333F] dark:text-white'
                : 'text-[#3A3D42]/75 hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:text-white'
            }`}
          >
            دخول المالك
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('password');
              setLoginError('');
            }}
            className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition-colors ${
              tab === 'password'
                ? 'bg-white text-[#2E3238] shadow-xs dark:bg-[#2A333F] dark:text-white'
                : 'text-[#3A3D42]/75 hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:text-white'
            }`}
          >
            تغيير كلمة المرور
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="owner-password-input"
                className="block text-sm font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1.5"
              >
                كلمة مرور المالك
              </label>
              <input
                id="owner-password-input"
                type="password"
                autoComplete="current-password"
                value={loginInput}
                onChange={(e) => {
                  setLoginInput(e.target.value);
                  setLoginError('');
                }}
                placeholder="أدخل كلمة المرور"
                className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-4 py-2.5 text-base text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white dark:placeholder:text-[#7E8A9A] focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none focus:ring-2 focus:ring-[#3A6B8C]/15"
                required
              />
            </div>

            {loginError && (
              <p className="rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/50 dark:border-red-500/35 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl steel-gradient-btn py-3 text-sm font-bold text-white shadow-sm transition-all"
            >
              تأكيد الدخول
            </button>
          </form>
        ) : (
          <form onSubmit={handleChangePwdSubmit} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="current-owner-pwd"
                className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1"
              >
                كلمة المرور الحالية (مطلوبة)
              </label>
              <input
                id="current-owner-pwd"
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="أدخل كلمة المرور الحالية"
                className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2.5 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white dark:placeholder:text-[#7E8A9A] focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
                required
              />
            </div>
            <div>
              <label
                htmlFor="new-owner-pwd"
                className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1"
              >
                كلمة المرور الجديدة
              </label>
              <input
                id="new-owner-pwd"
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="4 أحرف أو أرقام على الأقل"
                className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2.5 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white dark:placeholder:text-[#7E8A9A] focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
                required
              />
            </div>
            <div>
              <label
                htmlFor="confirm-owner-pwd"
                className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1"
              >
                تأكيد كلمة المرور الجديدة
              </label>
              <input
                id="confirm-owner-pwd"
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="أعد كتابة كلمة المرور الجديدة"
                className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2.5 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white dark:placeholder:text-[#7E8A9A] focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
                required
              />
            </div>

            {pwdFeedback && (
              <div
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                  pwdFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-500/35 dark:text-emerald-300'
                    : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/50 dark:border-red-500/35 dark:text-red-300'
                }`}
              >
                {pwdFeedback.ok && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span>{pwdFeedback.message}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#2E3238] dark:bg-[#3A6B8C] py-3 text-sm font-bold text-white hover:bg-[#3A3D42] dark:hover:bg-[#315C7A] transition-colors"
            >
              حفظ كلمة المرور الجديدة
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface CatalogManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: FactoryCatalogData;
  onUpdateWorkType: (item: WorkTypeItem) => void;
  onUpsertColor: (color: ProfileColorItem) => void;
  onDeleteColor: (id: string) => void;
  onUpsertGlass: (glass: GlassOptionItem) => void;
  onDeleteGlass: (id: string) => void;
  onResetDefaults: () => void;
}

export function CatalogManagerModal({
  isOpen,
  onClose,
  catalog,
  onUpdateWorkType,
  onUpsertColor,
  onDeleteColor,
  onUpsertGlass,
  onDeleteGlass,
  onResetDefaults,
}: CatalogManagerModalProps) {
  const [section, setSection] = useState<'prices' | 'colors' | 'glass'>('prices');
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#4B5563');
  const [newColorDelta, setNewColorDelta] = useState('0');

  const [newGlassName, setNewGlassName] = useState('');
  const [newGlassDesc, setNewGlassDesc] = useState('');
  const [newGlassDelta, setNewGlassDelta] = useState('0');

  if (!isOpen) return null;

  const handleAddColor = (e: FormEvent) => {
    e.preventDefault();
    if (!newColorName.trim()) return;
    onUpsertColor({
      id: `col-${Date.now()}`,
      name: newColorName.trim(),
      hex: newColorHex,
      borderHex: 'rgba(0,0,0,0.2)',
      priceDeltaPerSqm: Math.max(0, Number(newColorDelta) || 0),
    });
    setNewColorName('');
    setNewColorDelta('0');
  };

  const handleAddGlass = (e: FormEvent) => {
    e.preventDefault();
    if (!newGlassName.trim()) return;
    onUpsertGlass({
      id: `gl-${Date.now()}`,
      name: newGlassName.trim(),
      description: newGlassDesc.trim() || 'زجاج معماري عالي الجودة',
      previewBg: 'linear-gradient(135deg, #648eaa 0%, #c8dceb 50%, #446f8d 100%)',
      previewOpacity: 0.78,
      priceDeltaPerSqm: Math.max(0, Number(newGlassDelta) || 0),
    });
    setNewGlassName('');
    setNewGlassDesc('');
    setNewGlassDelta('0');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1014]/70 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="catalog-mgr-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white dark:bg-[#1C2128] shadow-2xl border border-[#2E3238]/10 dark:border-white/12 overflow-hidden transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#2E3238]/10 dark:border-white/10 bg-[#F4F8FB] dark:bg-[#15191E]">
          <div>
            <h3
              id="catalog-mgr-title"
              className="font-[var(--font-display)] text-lg font-bold text-[#2E3238] dark:text-[#F1F5F9]"
            >
              إدارة الأسعار والمقاطع والألوان
            </h3>
            <p className="text-xs text-[#3A3D42]/75 dark:text-[#94A3B8]">
              تُحفظ جميع التعديلات فوراً وتنعكس مباشرة في الحاسبة
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#3A3D42]/70 hover:bg-[#EAF1F6] hover:text-[#2E3238] dark:text-[#94A3B8] dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-[#2E3238]/8 dark:border-white/10 bg-white dark:bg-[#1C2128]">
          {[
            { id: 'prices' as const, label: 'أسعار المقاطع (د.ع/م²)' },
            { id: 'colors' as const, label: 'ألوان المقاطع' },
            { id: 'glass' as const, label: 'أنواع الزجاج' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                section === tab.id
                  ? 'bg-[#3A6B8C] text-white'
                  : 'bg-[#EAF1F6] text-[#3A3D42] hover:bg-[#dce7f0] dark:bg-[#232932] dark:text-[#CBD5E1] dark:hover:bg-[#2C3542]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {section === 'prices' && (
            <div className="space-y-3">
              {catalog.workTypes.map((wt) => (
                <div
                  key={wt.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-[#2E3238]/10 bg-[#F4F8FB]/70 dark:border-white/10 dark:bg-[#232932] p-3.5"
                >
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      value={wt.label}
                      onChange={(e) =>
                        onUpdateWorkType({ ...wt, label: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#2E3238]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#171B20] dark:text-white"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] text-[#3A3D42]/75 dark:text-[#94A3B8] mb-0.5">
                      سعر المتر الأساسي (د.ع)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1000"
                      value={wt.basePricePerSqm}
                      onChange={(e) =>
                        onUpdateWorkType({
                          ...wt,
                          basePricePerSqm: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-lg border border-[#2E3238]/15 bg-white px-3 py-1.5 text-sm font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#171B20] dark:text-white tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-3 text-xs text-[#3A3D42]/75 dark:text-[#94A3B8]">
                    القسم: {wt.category}
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === 'colors' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {catalog.profileColors.map((color) => (
                  <div
                    key={color.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-[#2E3238]/10 bg-[#F4F8FB]/70 dark:border-white/10 dark:bg-[#232932] p-3"
                  >
                    <input
                      type="color"
                      value={color.hex}
                      onChange={(e) =>
                        onUpsertColor({ ...color, hex: e.target.value })
                      }
                      className="h-9 w-11 rounded-md border border-[#2E3238]/15 dark:border-white/20 cursor-pointer bg-white dark:bg-[#171B20] p-0.5"
                      aria-label={`لون ${color.name}`}
                    />
                    <input
                      type="text"
                      value={color.name}
                      onChange={(e) =>
                        onUpsertColor({ ...color, name: e.target.value })
                      }
                      className="flex-1 min-w-[130px] rounded-lg border border-[#2E3238]/15 bg-white px-3 py-1.5 text-sm font-semibold text-[#2E3238] dark:border-white/15 dark:bg-[#171B20] dark:text-white"
                    />
                    <div className="w-32">
                      <label className="block text-[10px] text-[#3A3D42]/75 dark:text-[#94A3B8]">
                        زيادة السعر/م²
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={color.priceDeltaPerSqm}
                        onChange={(e) =>
                          onUpsertColor({
                            ...color,
                            priceDeltaPerSqm: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-[#2E3238]/15 bg-white px-2.5 py-1 text-xs font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#171B20] dark:text-white tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteColor(color.id)}
                      disabled={catalog.profileColors.length <= 1}
                      className="rounded-lg p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30"
                      aria-label={`حذف ${color.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddColor}
                className="rounded-xl border border-dashed border-[#3A6B8C]/40 bg-[#EAF1F6]/50 dark:bg-[#15191E] dark:border-[#7BB2D9]/35 p-4 space-y-3"
              >
                <p className="text-xs font-bold text-[#2E3238] dark:text-[#F1F5F9]">
                  إضافة لون مقطع جديد
                </p>
                <div className="flex flex-wrap items-end gap-2.5">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="h-9 w-11 rounded-lg border border-[#2E3238]/15 dark:border-white/20 bg-white dark:bg-[#232932] p-0.5 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="اسم اللون (مثال: ذهبي شامبين)"
                    className="flex-1 min-w-[150px] rounded-lg border border-[#2E3238]/15 bg-white px-3 py-2 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white"
                    required
                  />
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={newColorDelta}
                    onChange={(e) => setNewColorDelta(e.target.value)}
                    placeholder="زيادة/م²"
                    className="w-28 rounded-lg border border-[#2E3238]/15 bg-white px-3 py-2 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white tabular-nums"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg steel-gradient-btn px-4 py-2 text-sm font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {section === 'glass' && (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {catalog.glassOptions.map((glass) => (
                  <div
                    key={glass.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-[#2E3238]/10 bg-[#F4F8FB]/70 dark:border-white/10 dark:bg-[#232932] p-3"
                  >
                    <span
                      className="h-9 w-12 rounded-md border border-[#2E3238]/15 dark:border-white/15 shrink-0"
                      style={{
                        background: glass.previewBg,
                        opacity: glass.previewOpacity,
                      }}
                    />
                    <input
                      type="text"
                      value={glass.name}
                      onChange={(e) =>
                        onUpsertGlass({ ...glass, name: e.target.value })
                      }
                      className="flex-1 min-w-[130px] rounded-lg border border-[#2E3238]/15 bg-white px-3 py-1.5 text-sm font-semibold text-[#2E3238] dark:border-white/15 dark:bg-[#171B20] dark:text-white"
                    />
                    <div className="w-32">
                      <label className="block text-[10px] text-[#3A3D42]/75 dark:text-[#94A3B8]">
                        زيادة السعر/م²
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1000"
                        value={glass.priceDeltaPerSqm}
                        onChange={(e) =>
                          onUpsertGlass({
                            ...glass,
                            priceDeltaPerSqm: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded-lg border border-[#2E3238]/15 bg-white px-2.5 py-1 text-xs font-bold text-[#2E3238] dark:border-white/15 dark:bg-[#171B20] dark:text-white tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteGlass(glass.id)}
                      disabled={catalog.glassOptions.length <= 1}
                      className="rounded-lg p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-30"
                      aria-label={`حذف ${glass.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddGlass}
                className="rounded-xl border border-dashed border-[#3A6B8C]/40 bg-[#EAF1F6]/50 dark:bg-[#15191E] dark:border-[#7BB2D9]/35 p-4 space-y-3"
              >
                <p className="text-xs font-bold text-[#2E3238] dark:text-[#F1F5F9]">
                  إضافة نوع زجاج جديد
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={newGlassName}
                    onChange={(e) => setNewGlassName(e.target.value)}
                    placeholder="اسم الزجاج (مثال: تربلكس أمان)"
                    className="sm:col-span-4 rounded-lg border border-[#2E3238]/15 bg-white px-3 py-2 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white"
                    required
                  />
                  <input
                    type="text"
                    value={newGlassDesc}
                    onChange={(e) => setNewGlassDesc(e.target.value)}
                    placeholder="وصف مختصر"
                    className="sm:col-span-4 rounded-lg border border-[#2E3238]/15 bg-white px-3 py-2 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white"
                  />
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={newGlassDelta}
                    onChange={(e) => setNewGlassDelta(e.target.value)}
                    placeholder="زيادة/م²"
                    className="sm:col-span-2 rounded-lg border border-[#2E3238]/15 bg-white px-3 py-2 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white tabular-nums"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-lg steel-gradient-btn px-3 py-2 text-sm font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>إضافة</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-[#2E3238]/10 dark:border-white/10 bg-[#F4F8FB] dark:bg-[#15191E]">
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3A3D42] dark:text-[#94A3B8] hover:text-red-700 dark:hover:text-red-400 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>استعادة الإعدادات الافتراضية</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#2E3238] dark:bg-[#3A6B8C] px-5 py-2 text-sm font-bold text-white hover:bg-[#3A3D42] dark:hover:bg-[#315C7A] transition-colors"
          >
            تم وحفظ التعديلات
          </button>
        </div>
      </div>
    </div>
  );
}

interface AddGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: Omit<GalleryItem, 'id'>) => void;
}

const CATEGORIES: GalleryCategory[] = ['شبابيك', 'أبواب', 'PVC', 'زجاج'];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1200;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const scale = maxSide / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export function AddGalleryModal({ isOpen, onClose, onAdd }: AddGalleryModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('شبابيك');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('يرجى اختيار ملف صورة صالح.');
      return;
    }
    setUploadError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
    } catch {
      setUploadError('تعذرت قراءة الصورة. جرب صورة أصغر حجماً.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      setUploadError('يرجى إدخال عنوان العمل ورفع صورة أو إضافة رابطها.');
      return;
    }
    onAdd({
      title: title.trim(),
      category,
      imageUrl: imageUrl.trim(),
      description: description.trim() || 'عمل منفذ بواسطة مصنع حسن للألمنيوم والـ PVC.',
      specs: specs.trim() || undefined,
    });
    setTitle('');
    setDescription('');
    setSpecs('');
    setImageUrl('');
    setUploadError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1014]/70 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-gallery-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1C2128] p-6 shadow-2xl border border-[#2E3238]/10 dark:border-white/12 text-right max-h-[90vh] overflow-y-auto transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#2E3238]/10 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <ImagePlus className="h-5 w-5 text-[#3A6B8C] dark:text-[#7BB2D9]" />
            <h3
              id="add-gallery-title"
              className="font-[var(--font-display)] text-lg font-bold text-[#2E3238] dark:text-[#F1F5F9]"
            >
              إضافة صورة جديدة للمعرض
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[#3A3D42]/70 hover:bg-[#EAF1F6] dark:text-[#94A3B8] dark:hover:bg-white/10"
            aria-label="إغلاق"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1.5">
              رفع صورة من الهاتف أو الحاسوب
            </label>
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#3A6B8C]/35 bg-[#F4F8FB] dark:border-[#7BB2D9]/35 dark:bg-[#232932] p-5 cursor-pointer hover:bg-[#EAF1F6] dark:hover:bg-[#2A323D] transition-colors">
              <Upload className="h-6 w-6 text-[#3A6B8C] dark:text-[#7BB2D9]" />
              <span className="text-sm font-semibold text-[#2E3238] dark:text-[#E6ECF2]">
                {uploading ? 'جارٍ معالجة الصورة...' : 'اضغط لاختيار صورة'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            {imageUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#2E3238]/10 dark:border-white/15">
                <img
                  src={imageUrl}
                  alt="معاينة الصورة المرفوعة"
                  className="h-40 w-full object-cover"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1">
              عنوان العمل
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: شباك ألمنيوم أنثراسايت لمنزل في المنصور"
              className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2.5 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1">
                التصنيف
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2.5 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1">
                المواصفات المختصرة (اختياري)
              </label>
              <input
                type="text"
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="أسود مطفي · دبل كلاس"
                className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2.5 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2E3238] dark:text-[#E6ECF2] mb-1">
              وصف قصير
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="نبذة عن نوع المقطع والزجاج..."
              className="w-full rounded-xl border border-[#2E3238]/15 bg-[#F4F8FB] px-3.5 py-2 text-sm text-[#2E3238] dark:border-white/15 dark:bg-[#232932] dark:text-white focus:border-[#3A6B8C] dark:focus:border-[#7BB2D9] focus:bg-white dark:focus:bg-[#28303B] focus:outline-none"
            />
          </div>

          {uploadError && (
            <p className="rounded-lg bg-red-50 border border-red-200 dark:bg-red-950/50 dark:border-red-500/35 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300">
              {uploadError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 rounded-xl steel-gradient-btn py-3 text-sm font-bold text-white"
            >
              نشر في المعرض
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#2E3238]/15 dark:border-white/15 px-5 py-3 text-sm font-semibold text-[#3A3D42] dark:text-[#CBD5E1] hover:bg-[#EAF1F6] dark:hover:bg-white/10"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
