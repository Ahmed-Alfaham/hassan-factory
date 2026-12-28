import { lazy, Suspense, useState } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { CostCalculator } from './components/CostCalculator';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import {
  AddGalleryModal,
  CatalogManagerModal,
  OwnerAuthModal,
} from './components/OwnerModals';
import { PortfolioGallery } from './components/PortfolioGallery';
import { ServicesSection } from './components/ServicesSection';
import { useFactoryStore } from './hooks/useFactoryStore';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';

// Strictly lazy-loaded so Three.js & WebGL resources NEVER load or consume memory on the main page
const House3DPage = lazy(() => import('./components/House3DPage'));

export default function App() {
  const {
    catalog,
    isOwner,
    loginOwner,
    logoutOwner,
    changeOwnerPassword,
    updateWorkType,
    upsertProfileColor,
    deleteProfileColor,
    upsertGlassOption,
    deleteGlassOption,
    addGalleryItem,
    deleteGalleryItem,
    resetCatalogDefaults,
  } = useFactoryStore();

  const isOnline = useOnlineStatus();
  const { isDark, toggleTheme } = useTheme();

  const [activePage, setActivePage] = useState<'home' | 'house3d'>('home');
  const [selectedWorkTypeId, setSelectedWorkTypeId] = useState<string>(
    catalog.workTypes[0]?.id || ''
  );
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [addGalleryOpen, setAddGalleryOpen] = useState(false);

  // Dedicated Fullscreen 3D House Preview View — zero other sections mounted
  if (activePage === 'house3d') {
    return (
      <Suspense
        fallback={
          <div
            dir="rtl"
            className="fixed inset-0 flex h-[100dvh] w-screen flex-col items-center justify-center gap-3 bg-[#EAF1F6] text-[#2E3238] dark:bg-[#13161A] dark:text-[#E6ECF2]"
          >
            <Loader2 className="h-9 w-9 animate-spin text-[#3A6B8C] dark:text-[#7BB2D9]" />
            <p className="font-[var(--font-display)] text-base font-bold">
              جارٍ تجهيز معاينة المنزل الـ 3D...
            </p>
          </div>
        }
      >
        <House3DPage
          profileColors={catalog.profileColors}
          glassOptions={catalog.glassOptions}
          onBackHome={() => setActivePage('home')}
        />
      </Suspense>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-white text-[#2E3238] dark:bg-[#13161A] dark:text-[#E6ECF2] transition-colors duration-200">
      <Header
        isOwner={isOwner}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenOwnerModal={() => setOwnerModalOpen(true)}
        onLogoutOwner={logoutOwner}
        onOpenCatalogManager={() => setCatalogModalOpen(true)}
        onOpen3DView={() => setActivePage('house3d')}
      />

      <main className="flex-1">
        <HeroSection />

        <ServicesSection
          workTypes={catalog.workTypes}
          onSelectWorkTypeForCalc={setSelectedWorkTypeId}
        />

        <CostCalculator
          workTypes={catalog.workTypes}
          profileColors={catalog.profileColors}
          glassOptions={catalog.glassOptions}
          selectedWorkTypeId={selectedWorkTypeId}
          onChangeWorkTypeId={setSelectedWorkTypeId}
          isOwner={isOwner}
          onOpenCatalogManager={() => setCatalogModalOpen(true)}
        />

        <PortfolioGallery
          items={catalog.galleryItems}
          isOwner={isOwner}
          onOpenAddModal={() => setAddGalleryOpen(true)}
          onDeleteItem={deleteGalleryItem}
        />
      </main>

      <Footer
        isOwner={isOwner}
        onOpenOwnerModal={() => setOwnerModalOpen(true)}
        onLogoutOwner={logoutOwner}
      />

      {/* Owner Authentication & Change Password Modal */}
      <OwnerAuthModal
        isOpen={ownerModalOpen}
        onClose={() => setOwnerModalOpen(false)}
        onLogin={loginOwner}
        onChangePassword={changeOwnerPassword}
      />

      {/* Owner Catalog Management Modals — mounted only when Owner Mode is active */}
      {isOwner && (
        <>
          <CatalogManagerModal
            isOpen={catalogModalOpen}
            onClose={() => setCatalogModalOpen(false)}
            catalog={catalog}
            onUpdateWorkType={updateWorkType}
            onUpsertColor={upsertProfileColor}
            onDeleteColor={deleteProfileColor}
            onUpsertGlass={upsertGlassOption}
            onDeleteGlass={deleteGlassOption}
            onResetDefaults={resetCatalogDefaults}
          />
          <AddGalleryModal
            isOpen={addGalleryOpen}
            onClose={() => setAddGalleryOpen(false)}
            onAdd={addGalleryItem}
          />
        </>
      )}

      {/* Subtle Offline Connectivity Banner */}
      {!isOnline && (
        <div
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-lg bg-[#2E3238] px-3.5 py-2 text-xs font-semibold text-white shadow-lg border border-white/15"
          role="status"
        >
          <WifiOff className="h-4 w-4 text-amber-400 shrink-0" />
          <span>وضع عدم الاتصال — تعمل الحاسبة بالبيانات المحفوظة</span>
        </div>
      )}
    </div>
  );
}
