import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const LanguageContext = createContext();

const translations = {
  en: {
    selectLanguage: "Select Language",
    english: "English",
    french: "French",
    kinyarwanda: "Kinyarwanda",
    previous: "Previous",
    next: "Next",
  },
  fr: {
    selectLanguage: "Choisir la langue",
    english: "Anglais",
    french: "Français",
    kinyarwanda: "Kinyarwanda",
    previous: "Précédent",
    next: "Suivant",
  },
  rw: {
    selectLanguage: "Hitamo ururimi",
    english: "Icyongereza",
    french: "Igifaransa",
    kinyarwanda: "Ikinyarwanda",
    previous: "Inyuma",
    next: "Komeza",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState("en");

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem("app_language");
        if (savedLanguage) {
          setLanguageState(savedLanguage);
        }
      } catch (error) {
        console.log("Failed to load language:", error);
      }
    };

    loadLanguage();
  }, []);

  const setLanguage = async (lang) => {
    try {
      setLanguageState(lang);
      await AsyncStorage.setItem("app_language", lang);
    } catch (error) {
      console.log("Failed to save language:", error);
    }
  };

  const t = useMemo(() => {
    return (key) => translations[language]?.[key] || key;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}