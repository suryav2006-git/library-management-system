import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const savedLanguage = localStorage.getItem("libraryhub-language") || "English";

const languageMap = {
    English: "en",
    Tamil: "ta",
    Hindi: "hi"
};

const resources = {
    en: {
        translation: {
            settings: "Settings",
            settingsDescription: "Manage your LibraryHub account and preferences.",
            general: "General",
            myProfile: "My Profile",
            account: "Account",
            preferences: "Preferences",
            appearance: "Appearance",
            notifications: "Notifications",
            language: "Language",
            securitySupport: "Security & Support",
            selectLanguage: "Select Language",
            darkMode: "Dark Mode",
            emailNotifications: "Email Notifications",
            dueDateReminders: "Book Due Date Reminders",
            reservationUpdates: "Reservation Updates",
            newBookNotifications: "New Book Notifications"
        }
    },

    ta: {
        translation: {
            settings: "அமைப்புகள்",
            settingsDescription: "உங்கள் LibraryHub கணக்கு மற்றும் விருப்பங்களை நிர்வகிக்கவும்.",
            general: "பொது",
            myProfile: "எனது சுயவிவரம்",
            account: "கணக்கு",
            preferences: "விருப்பங்கள்",
            appearance: "தோற்றம்",
            notifications: "அறிவிப்புகள்",
            language: "மொழி",
            securitySupport: "பாதுகாப்பு மற்றும் ஆதரவு",
            selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
            darkMode: "இருண்ட பயன்முறை",
            emailNotifications: "மின்னஞ்சல் அறிவிப்புகள்",
            dueDateReminders: "புத்தகத் திருப்பித் தரும் தேதி நினைவூட்டல்கள்",
            reservationUpdates: "முன்பதிவு புதுப்பிப்புகள்",
            newBookNotifications: "புதிய புத்தக அறிவிப்புகள்"
        }
    },

    hi: {
        translation: {
            settings: "सेटिंग्स",
            settingsDescription: "अपना LibraryHub खाता और प्राथमिकताएँ प्रबंधित करें।",
            general: "सामान्य",
            myProfile: "मेरी प्रोफ़ाइल",
            account: "खाता",
            preferences: "प्राथमिकताएँ",
            appearance: "दिखावट",
            notifications: "सूचनाएँ",
            language: "भाषा",
            securitySupport: "सुरक्षा और सहायता",
            selectLanguage: "भाषा चुनें",
            darkMode: "डार्क मोड",
            emailNotifications: "ईमेल सूचनाएँ",
            dueDateReminders: "पुस्तक वापसी की तारीख के रिमाइंडर",
            reservationUpdates: "आरक्षण अपडेट",
            newBookNotifications: "नई पुस्तक सूचनाएँ"
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: languageMap[savedLanguage] || "en",
        fallbackLng: "en",
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;