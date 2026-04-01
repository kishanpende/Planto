import React, { createContext, useState, useContext, useEffect } from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const translationData = {
  en: {
    // General
    app_name: "ARVeda",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",

    // Ayurvedic Remedy
    ayurvedic_remedy: "Ayurvedic Remedy",
    get_remedy: "Get Ayurvedic Remedy",
    health_consultation: "Ayurvedic Health Consultation",
    provide_health_info: "Please provide your health information",
    voice_input: "Voice Input",
    stop_listening: "Stop Listening",
    processing: "Processing your health information...",

    // Form Fields
    full_name: "Full Name",
    age: "Age",
    gender: "Gender",
    weight: "Weight (kg)",
    height: "Height (cm)",
    symptoms: "Symptoms Description",
    duration: "Duration of Symptoms",
    conditions: "Existing Medical Conditions",
    medications: "Current Medications",
    lifestyle: "Lifestyle Type",
    allergies: "Known Allergies",

    // Remedy Display
    your_remedy: "Your Ayurvedic Remedy",
    recommended_remedy: "Recommended Remedy",
    recommended_herbs: "Recommended Herbs",
    precautions: "Precautions",
    disclaimer:
      "Disclaimer: This is an AI-generated Ayurvedic recommendation. Please consult with a qualified healthcare professional before following any health advice.",
    new_consultation: "New Consultation",

    // Menu Items
    home: "Home",
    marketplace: "Marketplace",
    plant_cards: "Plant Cards",
    quiz: "Quiz",
    leaderboard: "Leaderboard",
    assistant: "Assistant",
    profile: "Profile",
    settings: "Settings",
    logout: "Log Out",
  },
  hi: {
    // General
    app_name: "आरवेदा",
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    success: "सफलता",
    cancel: "रद्द करें",
    save: "सहेजें",
    delete: "हटाएं",
    edit: "संपादित करें",

    // Ayurvedic Remedy
    ayurvedic_remedy: "आयुर्वेदिक उपचार",
    get_remedy: "आयुर्वेदिक उपचार प्राप्त करें",
    health_consultation: "आयुर्वेदिक स्वास्थ्य परामर्श",
    provide_health_info: "कृपया अपनी स्वास्थ्य जानकारी प्रदान करें",
    voice_input: "आवाज इनपुट",
    stop_listening: "सुनना बंद करें",
    processing: "आपकी स्वास्थ्य जानकारी संसाधित की जा रही है...",

    // Form Fields
    full_name: "पूरा नाम",
    age: "उम्र",
    gender: "लिंग",
    weight: "वजन (किग्रा)",
    height: "ऊंचाई (सेमी)",
    symptoms: "लक्षण विवरण",
    duration: "लक्षणों की अवधि",
    conditions: "मौजूदा चिकित्सा स्थितियां",
    medications: "वर्तमान दवाएं",
    lifestyle: "जीवनशैली प्रकार",
    allergies: "ज्ञात एलर्जी",

    // Remedy Display
    your_remedy: "आपका आयुर्वेदिक उपचार",
    recommended_remedy: "अनुशंसित उपचार",
    recommended_herbs: "अनुशंसित जड़ी-बूटियां",
    precautions: "सावधानियां",
    disclaimer:
      "अस्वीकरण: यह एक AI-जनित आयुर्वेदिक अनुशंसा है। कृपया किसी भी स्वास्थ्य सलाह का पालन करने से पहले योग्य स्वास्थ्य देखभाल पेशेवर से परामर्श करें।",
    new_consultation: "नया परामर्श",

    // Menu Items
    home: "होम",
    marketplace: "मार्केटप्लेस",
    plant_cards: "पौधों के कार्ड",
    quiz: "क्विज",
    leaderboard: "लीडरबोर्ड",
    assistant: "सहायक",
    profile: "प्रोफाइल",
    settings: "सेटिंग्स",
    logout: "लॉग आउट",
  },
  mr: {
    // General
    app_name: "आरवेदा",
    loading: "लोड होत आहे...",
    error: "त्रुटी",
    success: "यश",
    cancel: "रद्द करा",
    save: "जतन करा",
    delete: "हटवा",
    edit: "संपादित करा",

    // Ayurvedic Remedy
    ayurvedic_remedy: "आयुर्वेदिक उपचार",
    get_remedy: "आयुर्वेदिक उपचार मिळवा",
    health_consultation: "आयुर्वेदिक आरोग्य सल्ला",
    provide_health_info: "कृपया आपली आरोग्य माहिती प्रदान करा",
    voice_input: "आवाज इनपुट",
    stop_listening: "ऐकणे थांबवा",
    processing: "आपली आरोग्य माहिती प्रक्रिया करत आहे...",

    // Form Fields
    full_name: "पूर्ण नाव",
    age: "वय",
    gender: "लिंग",
    weight: "वजन (किलो)",
    height: "उंची (सेमी)",
    symptoms: "लक्षणे वर्णन",
    duration: "लक्षणांचा कालावधी",
    conditions: "विद्यमान वैद्यकीय स्थिती",
    medications: "सध्याची औषधे",
    lifestyle: "जीवनशैली प्रकार",
    allergies: "ज्ञात अॅलर्जी",

    // Remedy Display
    your_remedy: "तुमचा आयुर्वेदिक उपचार",
    recommended_remedy: "शिफारस केलेला उपचार",
    recommended_herbs: "शिफारस केलेल्या जडीबुटी",
    precautions: "सावधगिरी",
    disclaimer:
      "अस्वीकरण: हे एक AI-निर्मित आयुर्वेदिक शिफारस आहे. कृपया कोणत्याही आरोग्य सल्ल्याचे पालन करण्यापूर्वी पात्र आरोग्य व्यावसायिकांचा सल्ला घ्या.",
    new_consultation: "नवीन सल्ला",

    // Menu Items
    home: "होम",
    marketplace: "मार्केटप्लेस",
    plant_cards: "वनस्पती कार्ड्स",
    quiz: "क्विझ",
    leaderboard: "लीडरबोर्ड",
    assistant: "सहाय्यक",
    profile: "प्रोफाइल",
    settings: "सेटिंग्ज",
    logout: "लॉग आउट",
  },
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [translations, setTranslations] = useState(translationData);
  const [isLoading, setIsLoading] = useState(true);

  // Language options
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी (Hindi)' },
    { code: 'mr', name: 'मराठी (Marathi)' },
    { code: 'te', name: 'తెలుగు (Telugu)' },
    { code: 'bn', name: 'বাংলা (Bengali)' },
    { code: 'sa', name: 'संस्कृतम् (Sanskrit)' }
  ];

  // Load saved language preference
  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const savedLanguage = await AsyncStorage.getItem('userLanguage');
        if (savedLanguage) {
          setLanguage(savedLanguage);
        }
      } catch (error) {
        console.error('Error loading language preference:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguage();
  }, []);

  // Change language
  const changeLanguage = async (languageCode) => {
    try {
      await AsyncStorage.setItem('userLanguage', languageCode);
      setLanguage(languageCode);
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        languages,
        translations,
        isLoading
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
