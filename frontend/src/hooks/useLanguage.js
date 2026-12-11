// src/hooks/useLanguage.js
import { useSelector, useDispatch } from 'react-redux';
import { setLanguage } from '../store/slices/appSlice';
import { setLocale, isRTL } from '../utils/i18n';

export function useLanguage() {
  const dispatch = useDispatch();
  const language = useSelector(s => s.app.language);

  const toggleLanguage = async () => {
    const next = language === 'ar' ? 'en' : 'ar';
    await setLocale(next);
    dispatch(setLanguage(next));
  };

  const switchTo = async (lang) => {
    await setLocale(lang);
    dispatch(setLanguage(lang));
  };

  return {
    language,
    isArabic: language === 'ar',
    isRTL: isRTL(),
    toggleLanguage,
    switchTo,
  };
}
