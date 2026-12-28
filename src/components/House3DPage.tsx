import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  DoorClosed,
  DoorOpen,
  Fan,
  Hand,
  Layers,
  Palette,
} from 'lucide-react';
import {
  buildHouseScene,
  CAMERA_PRESETS,
  CameraPresetId,
  DoorHotspotPosition,
  HouseSceneController,
} from '../three/buildHouseScene';
import { GlassOptionItem, ProfileColorItem } from '../types';

interface House3DPageProps {
  profileColors: ProfileColorItem[];
  glassOptions: GlassOptionItem[];
  onBackHome: () => void;
}

type DockTab = 'camera' | 'profile' | 'glass';

export default function House3DPage({
  profileColors,
  glassOptions,
  onBackHome,
}: House3DPageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<HouseSceneController | null>(null);

  const [selectedColorId, setSelectedColorId] = useState<string>(
    profileColors[0]?.id || ''
  );
  const [selectedGlassId, setSelectedGlassId] = useState<string>(
    glassOptions[0]?.id || ''
  );
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [windowsOpen, setWindowsOpen] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [exhaustFanOn, setExhaustFanOn] = useState(true);
  const [dockTab, setDockTab] = useState<DockTab>('camera');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hotspot, setHotspot] = useState<DoorHotspotPosition>({
    x: 0,
    y: 0,
    visible: false,
  });

  const activeColor =
    profileColors.find((c) => c.id === selectedColorId) || profileColors[0];
  const activeGlass =
    glassOptions.find((g) => g.id === selectedGlassId) || glassOptions[0];

  // Mount Three.js scene ONLY on this dedicated fullscreen page & completely dispose on unmount
  useEffect(() => {
    const container = mountRef.current;
    if (!container || !activeColor || !activeGlass) return;

    const controller = buildHouseScene(container, activeColor, activeGlass, {
      onDoorStateChange: (isOpen) => setDoorOpen(isOpen),
      onWindowsStateChange: (isOpen) => setWindowsOpen(isOpen),
      onFanStateChange: (isOn) => setExhaustFanOn(isOn),
      onDoorHotspotMove: (pos) => setHotspot(pos),
    });
    controllerRef.current = controller;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      controller.dispose();
      controllerRef.current = null;
    };
    // Initialize WebGL context once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (controllerRef.current && activeColor) {
      controllerRef.current.setProfileColor(activeColor);
    }
  }, [activeColor]);

  useEffect(() => {
    if (controllerRef.current && activeGlass) {
      controllerRef.current.setGlassOption(activeGlass);
    }
  }, [activeGlass]);

  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.setWindowsOpen(windowsOpen);
    }
  }, [windowsOpen]);

  const handleToggleDoor = () => {
    const next = !doorOpen;
    setDoorOpen(next);
    controllerRef.current?.setDoorOpen(next);
  };

  const handleToggleFan = () => {
    const next = !exhaustFanOn;
    setExhaustFanOn(next);
    controllerRef.current?.setExhaustFanOn(next);
  };

  const handleSelectPreset = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    controllerRef.current?.setCameraPreset(presetId);
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-[#C9D7E3] select-none"
    >
      {/* Dedicated Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Interactive 3D Handle Hotspot projected smoothly near the door lever handle */}
      {hotspot.visible && (
        <button
          type="button"
          onClick={handleToggleDoor}
          style={{
            transform: `translate(${Math.round(hotspot.x)}px, ${Math.round(hotspot.y)}px) translate(-50%, -135%)`,
          }}
          className="fixed top-0 left-0 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#2E3238]/92 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg border border-white/20 hover:bg-[#3A6B8C] transition-colors duration-150 whitespace-nowrap"
        >
          <Hand className="h-3.5 w-3.5 text-[#9BC6E4] shrink-0" />
          <span>{doorOpen ? 'اضغط للإغلاق' : 'اضغط للفتح / الإغلاق'}</span>
        </button>
      )}

      {/* Minimal Top Bar — NO backdrop-filter over active WebGL canvas */}
      <div className="pointer-events-none absolute top-0 right-0 left-0 z-20 flex items-center justify-between gap-3 p-3 sm:p-5">
        <button
          type="button"
          onClick={onBackHome}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-xl bg-[#2E3238]/92 px-4 py-2.5 text-sm font-bold text-white shadow-lg border border-white/15 hover:bg-[#3A3D42] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowRight className="h-4 w-4 shrink-0" />
          <span>العودة للرئيسية</span>
        </button>

        <div className="pointer-events-auto hidden sm:flex items-center gap-2.5 rounded-xl bg-white/92 dark:bg-[#1C2128]/95 px-4 py-2 shadow-md border border-[#2E3238]/10 dark:border-white/15">
          <img
            src="/logo-card.jpg"
            alt="شعار مصنع حسن"
            className="h-7 w-7 rounded-md object-cover border border-[#2E3238]/10 dark:border-white/15 bg-white"
          />
          <span className="font-[var(--font-display)] text-sm font-bold text-[#2E3238] dark:text-[#F1F5F9]">
            معاينة المنزل 3D
          </span>
        </div>

        <button
          type="button"
          onClick={() => setWindowsOpen((prev) => !prev)}
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold shadow-lg border transition-colors whitespace-nowrap shrink-0 ${
            windowsOpen
              ? 'bg-[#3A6B8C] text-white border-[#3A6B8C]'
              : 'bg-white/94 text-[#2E3238] border-[#2E3238]/12 hover:bg-[#EAF1F6] dark:bg-[#1C2128]/95 dark:text-[#F1F5F9] dark:border-white/15 dark:hover:bg-[#262E39]'
          }`}
        >
          <Layers className="h-4 w-4 shrink-0" />
          <span>{windowsOpen ? 'إغلاق الشبابيك' : 'فتح الشبابيك السلايد'}</span>
        </button>
      </div>

      {/* Collapsible Unified Bottom Dock — NO backdrop-filter */}
      <div className="pointer-events-none absolute bottom-3 sm:bottom-5 left-1/2 z-20 w-[95vw] max-w-3xl -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-xl rounded-b-md bg-[#2E3238]/90 px-3.5 py-1.5 text-xs font-bold text-white shadow-md border border-white/15 hover:bg-[#3A3D42] transition-colors"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>إظهار لوحة التحكم</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>إخفاء اللوحة</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full rounded-2xl bg-[#FFFFFFF2] dark:bg-[#1C2128F2] shadow-2xl border border-[#2E3238]/12 dark:border-white/12 overflow-hidden">
            {/* Compact Tab Selector + Dedicated "فتح / إغلاق الباب" Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2E3238]/8 dark:border-white/10 px-3 py-2 bg-[#F4F8FB] dark:bg-[#15191E]">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDockTab('camera')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    dockTab === 'camera'
                      ? 'bg-[#3A6B8C] text-white'
                      : 'text-[#3A3D42] hover:bg-[#EAF1F6] dark:text-[#CBD5E1] dark:hover:bg-white/10'
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>التنقل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDockTab('profile')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    dockTab === 'profile'
                      ? 'bg-[#3A6B8C] text-white'
                      : 'text-[#3A3D42] hover:bg-[#EAF1F6] dark:text-[#CBD5E1] dark:hover:bg-white/10'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>لون المقطع</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDockTab('glass')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    dockTab === 'glass'
                      ? 'bg-[#3A6B8C] text-white'
                      : 'text-[#3A3D42] hover:bg-[#EAF1F6] dark:text-[#CBD5E1] dark:hover:bg-white/10'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>الزجاج</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {/* Bathroom Exhaust Fan Toggle */}
                <button
                  type="button"
                  onClick={handleToggleFan}
                  aria-pressed={exhaustFanOn}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
                    exhaustFanOn
                      ? 'bg-[#3A6B8C] text-white border-[#3A6B8C]'
                      : 'bg-white text-[#2E3238] border-[#2E3238]/20 hover:bg-[#EAF1F6] dark:bg-[#232932] dark:text-[#E6ECF2] dark:border-white/15 dark:hover:bg-[#2D3541]'
                  }`}
                >
                  <Fan className={`h-3.5 w-3.5 ${exhaustFanOn ? 'text-[#CBE6FA]' : 'text-[#3A6B8C] dark:text-[#7BB2D9]'}`} />
                  <span>{exhaustFanOn ? 'إيقاف المفرغة' : 'مفرغة الحمام'}</span>
                </button>

                {/* Dedicated Main Door Swing Toggle */}
                <button
                  type="button"
                  onClick={handleToggleDoor}
                  aria-pressed={doorOpen}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
                    doorOpen
                      ? 'bg-[#2E3238] text-white border-[#2E3238] dark:bg-[#2E3744] dark:border-white/25'
                      : 'bg-white text-[#2E3238] border-[#3A6B8C]/40 hover:bg-[#EAF1F6] dark:bg-[#232932] dark:text-[#E6ECF2] dark:border-white/15 dark:hover:bg-[#2D3541]'
                  }`}
                >
                  {doorOpen ? (
                    <DoorOpen className="h-3.5 w-3.5 text-[#9BC6E4]" />
                  ) : (
                    <DoorClosed className="h-3.5 w-3.5 text-[#3A6B8C] dark:text-[#7BB2D9]" />
                  )}
                  <span>{doorOpen ? 'إغلاق الباب' : 'فتح / إغلاق الباب'}</span>
                </button>
              </div>
            </div>

            {/* Active Control Content */}
            <div className="p-3">
              {dockTab === 'camera' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {CAMERA_PRESETS.map((preset) => {
                    const active = activePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 border ${
                          active
                            ? 'bg-[#2E3238] text-white border-[#2E3238] dark:bg-[#3A6B8C] dark:border-[#3A6B8C]'
                            : 'bg-[#F4F8FB] text-[#2E3238] border-[#2E3238]/12 hover:bg-[#EAF1F6] dark:bg-[#232932] dark:text-[#E6ECF2] dark:border-white/12 dark:hover:bg-[#2C3542]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {dockTab === 'profile' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {profileColors.map((color) => {
                    const active = color.id === activeColor?.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => setSelectedColorId(color.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#3A6B8C] bg-[#EAF1F6] text-[#2E3238] dark:border-[#7BB2D9] dark:bg-[#2B3543] dark:text-white'
                            : 'border-[#2E3238]/12 bg-white text-[#3A3D42] hover:bg-[#F4F8FB] dark:border-white/12 dark:bg-[#232932] dark:text-[#CBD5E1] dark:hover:bg-[#2C3542]'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-sm border"
                          style={{
                            backgroundColor: color.hex,
                            borderColor: color.borderHex || 'rgba(0,0,0,0.2)',
                          }}
                        />
                        <span>{color.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {dockTab === 'glass' && (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {glassOptions.map((glass) => {
                    const active = glass.id === activeGlass?.id;
                    return (
                      <button
                        key={glass.id}
                        type="button"
                        onClick={() => setSelectedGlassId(glass.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#3A6B8C] bg-[#EAF1F6] text-[#2E3238] dark:border-[#7BB2D9] dark:bg-[#2B3543] dark:text-white'
                            : 'border-[#2E3238]/12 bg-white text-[#3A3D42] hover:bg-[#F4F8FB] dark:border-white/12 dark:bg-[#232932] dark:text-[#CBD5E1] dark:hover:bg-[#2C3542]'
                        }`}
                      >
                        <span
                          className="h-4 w-6 rounded-sm border border-[#2E3238]/15"
                          style={{
                            background: glass.previewBg,
                            opacity: glass.previewOpacity,
                          }}
                        />
                        <span>{glass.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
