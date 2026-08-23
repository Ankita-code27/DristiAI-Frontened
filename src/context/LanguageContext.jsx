import { createContext, useContext, useState } from 'react';

const STRINGS = {
  en: {
    appName: 'DrishtiAI',
    tagline: 'Diabetic retinopathy screening, explained.',
    dashboard: 'Dashboard',
    newScreening: 'New screening',
    patients: 'Patients',
    referrals: 'Referrals',
    analytics: 'Analytics',
    settings: 'Settings',
    logout: 'Log out',
    furtherEvaluation: 'Further evaluation recommended',
  },
  hi: {
    appName: 'दृष्टिAI',
    tagline: 'डायबिटिक रेटिनोपैथी जांच, समझाई गई।',
    dashboard: 'डैशबोर्ड',
    newScreening: 'नई जांच',
    patients: 'मरीज़',
    referrals: 'रेफरल',
    analytics: 'विश्लेषण',
    settings: 'सेटिंग्स',
    logout: 'लॉग आउट',
    furtherEvaluation: 'आगे की जाँच की सलाह दी जाती है',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const t = (key) => STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
