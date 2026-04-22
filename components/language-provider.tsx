"use client";

import * as React from "react";

type Language = "en" | "ar";

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Header
    "header.preview": "Preview",
    "header.project": "my-project",
    "header.openChat": "Open Chat",
    "header.startBuilding": "Start building",
    "header.startBuildingDesc":
      "Describe what you want to create and let AI help you build it",

    // Sidebar modules
    "sidebar.search": "Search",
    "sidebar.explorer": "Explorer",
    "sidebar.sourceControl": "Source Control",
    "sidebar.settings": "Settings",
    "sidebar.profile": "Profile",

    // Explorer
    "explorer.changes": "Changes",
    "explorer.files": "Files",

    // Search
    "search.placeholder": "Search files...",

    // Chat
    "chat.title": "Chat",
    "chat.placeholder": "Describe what you want to build...",
    "chat.send": "Send",
    "chat.pressEnter": "Press Enter to send",

    // Mobile drawers
    "mobile.files": "Files",

    // Theme / Language
    "theme.toggle": "Toggle theme",
    "lang.toggle": "العربية",
  },
  ar: {
    // Header
    "header.preview": "معاينة",
    "header.project": "مشروعي",
    "header.openChat": "فتح الدردشة",
    "header.startBuilding": "ابدأ البناء",
    "header.startBuildingDesc":
      "صف ما تريد إنشاءه ودع الذكاء الاصطناعي يساعدك",

    // Sidebar modules
    "sidebar.search": "بحث",
    "sidebar.explorer": "المستكشف",
    "sidebar.sourceControl": "التحكم بالمصدر",
    "sidebar.settings": "الإعدادات",
    "sidebar.profile": "الملف الشخصي",

    // Explorer
    "explorer.changes": "التغييرات",
    "explorer.files": "الملفات",

    // Search
    "search.placeholder": "ابحث عن الملفات...",

    // Chat
    "chat.title": "الدردشة",
    "chat.placeholder": "صف ما تريد بناءه...",
    "chat.send": "إرسال",
    "chat.pressEnter": "اضغط Enter للإرسال",

    // Mobile drawers
    "mobile.files": "الملفات",

    // Theme / Language
    "theme.toggle": "تبديل السمة",
    "lang.toggle": "English",
  },
};

const LanguageContext = React.createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
  dir: "ltr",
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = React.useState<Language>("en");

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  const t = (key: string): string => {
    return translations[language][key] ?? key;
  };

  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return React.useContext(LanguageContext);
}
