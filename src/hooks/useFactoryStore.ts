import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_OWNER_PASSWORD, INITIAL_FACTORY_DATA } from '../data/defaults';
import {
  FactoryCatalogData,
  GalleryItem,
  GlassOptionItem,
  ProfileColorItem,
  WorkTypeItem,
} from '../types';

const CATALOG_STORAGE_KEY = 'hassan_factory_catalog_v1';
const PASSWORD_STORAGE_KEY = 'hassan_factory_owner_password_v1';

function readStoredCatalog(): FactoryCatalogData {
  try {
    const raw = localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return INITIAL_FACTORY_DATA;
    const parsed = JSON.parse(raw) as Partial<FactoryCatalogData>;
    return {
      workTypes:
        Array.isArray(parsed.workTypes) && parsed.workTypes.length > 0
          ? parsed.workTypes
          : INITIAL_FACTORY_DATA.workTypes,
      profileColors:
        Array.isArray(parsed.profileColors) &&
        parsed.profileColors.some((c) => c.id.endsWith('-sand'))
          ? parsed.profileColors
          : INITIAL_FACTORY_DATA.profileColors,
      glassOptions:
        Array.isArray(parsed.glassOptions) && parsed.glassOptions.length > 0
          ? parsed.glassOptions
          : INITIAL_FACTORY_DATA.glassOptions,
      galleryItems:
        Array.isArray(parsed.galleryItems) ? parsed.galleryItems : INITIAL_FACTORY_DATA.galleryItems,
    };
  } catch {
    return INITIAL_FACTORY_DATA;
  }
}

function readStoredPassword(): string {
  try {
    const raw = localStorage.getItem(PASSWORD_STORAGE_KEY);
    return raw && raw.length > 0 ? raw : DEFAULT_OWNER_PASSWORD;
  } catch {
    return DEFAULT_OWNER_PASSWORD;
  }
}

export function useFactoryStore() {
  const [catalog, setCatalog] = useState<FactoryCatalogData>(() => readStoredCatalog());
  const [isOwner, setIsOwner] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(catalog));
    } catch {
      // Ignore quota errors gracefully; state stays active in memory
    }
  }, [catalog]);

  const loginOwner = useCallback((password: string): boolean => {
    const current = readStoredPassword();
    if (password.trim() === current) {
      setIsOwner(true);
      return true;
    }
    return false;
  }, []);

  const logoutOwner = useCallback(() => {
    setIsOwner(false);
  }, []);

  const changeOwnerPassword = useCallback(
    (currentPassword: string, newPassword: string): { ok: boolean; message: string } => {
      const stored = readStoredPassword();
      if (currentPassword.trim() !== stored) {
        return { ok: false, message: 'كلمة المرور الحالية غير صحيحة.' };
      }
      const cleaned = newPassword.trim();
      if (cleaned.length < 4) {
        return { ok: false, message: 'يجب أن تتكون كلمة المرور الجديدة من 4 أحرف أو أرقام على الأقل.' };
      }
      try {
        localStorage.setItem(PASSWORD_STORAGE_KEY, cleaned);
      } catch {
        return { ok: false, message: 'تعذر حفظ كلمة المرور في المتصفح.' };
      }
      return { ok: true, message: 'تم تحديث كلمة المرور بنجاح وحفظها على هذا الجهاز.' };
    },
    []
  );

  const updateWorkType = useCallback((updated: WorkTypeItem) => {
    setCatalog((prev) => ({
      ...prev,
      workTypes: prev.workTypes.map((wt) => (wt.id === updated.id ? updated : wt)),
    }));
  }, []);

  const addWorkType = useCallback((item: Omit<WorkTypeItem, 'id'>) => {
    const newItem: WorkTypeItem = {
      ...item,
      id: `wt-${Date.now()}`,
    };
    setCatalog((prev) => ({
      ...prev,
      workTypes: [...prev.workTypes, newItem],
    }));
  }, []);

  const deleteWorkType = useCallback((id: string) => {
    setCatalog((prev) => {
      if (prev.workTypes.length <= 1) return prev;
      return {
        ...prev,
        workTypes: prev.workTypes.filter((wt) => wt.id !== id),
      };
    });
  }, []);

  const upsertProfileColor = useCallback((color: ProfileColorItem) => {
    setCatalog((prev) => {
      const exists = prev.profileColors.some((c) => c.id === color.id);
      return {
        ...prev,
        profileColors: exists
          ? prev.profileColors.map((c) => (c.id === color.id ? color : c))
          : [...prev.profileColors, color],
      };
    });
  }, []);

  const deleteProfileColor = useCallback((id: string) => {
    setCatalog((prev) => {
      if (prev.profileColors.length <= 1) return prev;
      return {
        ...prev,
        profileColors: prev.profileColors.filter((c) => c.id !== id),
      };
    });
  }, []);

  const upsertGlassOption = useCallback((glass: GlassOptionItem) => {
    setCatalog((prev) => {
      const exists = prev.glassOptions.some((g) => g.id === glass.id);
      return {
        ...prev,
        glassOptions: exists
          ? prev.glassOptions.map((g) => (g.id === glass.id ? glass : g))
          : [...prev.glassOptions, glass],
      };
    });
  }, []);

  const deleteGlassOption = useCallback((id: string) => {
    setCatalog((prev) => {
      if (prev.glassOptions.length <= 1) return prev;
      return {
        ...prev,
        glassOptions: prev.glassOptions.filter((g) => g.id !== id),
      };
    });
  }, []);

  const addGalleryItem = useCallback((item: Omit<GalleryItem, 'id'>) => {
    const newItem: GalleryItem = {
      ...item,
      id: `gal-${Date.now()}`,
    };
    setCatalog((prev) => ({
      ...prev,
      galleryItems: [newItem, ...prev.galleryItems],
    }));
  }, []);

  const deleteGalleryItem = useCallback((id: string) => {
    setCatalog((prev) => ({
      ...prev,
      galleryItems: prev.galleryItems.filter((item) => item.id !== id),
    }));
  }, []);

  const resetCatalogDefaults = useCallback(() => {
    setCatalog(INITIAL_FACTORY_DATA);
    try {
      localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(INITIAL_FACTORY_DATA));
    } catch {
      // ignore
    }
  }, []);

  return {
    catalog,
    isOwner,
    loginOwner,
    logoutOwner,
    changeOwnerPassword,
    updateWorkType,
    addWorkType,
    deleteWorkType,
    upsertProfileColor,
    deleteProfileColor,
    upsertGlassOption,
    deleteGlassOption,
    addGalleryItem,
    deleteGalleryItem,
    resetCatalogDefaults,
  };
}
