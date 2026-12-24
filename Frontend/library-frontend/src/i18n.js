
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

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
            security: "Security",
            helpSupport: "Help & Support",

            selectLanguage: "Select Language",
            languageDescription: "Choose your preferred language for LibraryHub.",
            languageSaved: "Your language preference is saved to your account.",

            darkMode: "Dark Mode",
            darkModeSelected: "Dark Mode Enabled",
            lightModeSelected: "Light Mode Enabled",

            notificationDescription: "Manage how you receive library notifications.",

            emailNotifications: "Email Notifications",
            emailNotificationsDescription: "Receive important library updates through email.",

            dueDateReminders: "Book Due Date Reminders",
            dueDateRemindersDescription: "Receive reminders before your borrowed books are due.",

            reservationUpdates: "Reservation Updates",
            reservationUpdatesDescription: "Get notified about your book reservation status.",

            newBookNotifications: "New Book Notifications",
            newBookNotificationsDescription: "Receive updates when new books are added to the library."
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
            security: "பாதுகாப்பு",
            helpSupport: "உதவி மற்றும் ஆதரவு",

            selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
            languageDescription: "LibraryHub-க்கு விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்.",
            languageSaved: "உங்கள் மொழி விருப்பம் கணக்கில் சேமிக்கப்படுகிறது.",

            darkMode: "இருண்ட பயன்முறை",
            darkModeSelected: "இருண்ட பயன்முறை இயக்கப்பட்டுள்ளது",
            lightModeSelected: "ஒளி பயன்முறை இயக்கப்பட்டுள்ளது",

            notificationDescription: "நூலக அறிவிப்புகளை எவ்வாறு பெற வேண்டும் என்பதை நிர்வகிக்கவும்.",

            emailNotifications: "மின்னஞ்சல் அறிவிப்புகள்",
            emailNotificationsDescription: "முக்கியமான நூலக புதுப்பிப்புகளை மின்னஞ்சல் மூலம் பெறவும்.",

            dueDateReminders: "புத்தகத் திருப்பித் தரும் தேதி நினைவூட்டல்கள்",
            dueDateRemindersDescription: "கடன் பெற்ற புத்தகங்களைத் திருப்பித் தர வேண்டிய தேதிக்கு முன் நினைவூட்டல்களைப் பெறவும்.",

            reservationUpdates: "முன்பதிவு புதுப்பிப்புகள்",
            reservationUpdatesDescription: "உங்கள் புத்தக முன்பதிவு நிலை குறித்த அறிவிப்புகளைப் பெறவும்.",

            newBookNotifications: "புதிய புத்தக அறிவிப்புகள்",
            newBookNotificationsDescription: "நூலகத்தில் புதிய புத்தகங்கள் சேர்க்கப்படும்போது அறிவிப்புகளைப் பெறவும்."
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
            security: "सुरक्षा",
            helpSupport: "सहायता और समर्थन",

            selectLanguage: "भाषा चुनें",
            languageDescription: "LibraryHub के लिए अपनी पसंदीदा भाषा चुनें।",
            languageSaved: "आपकी भाषा प्राथमिकता आपके खाते में सहेजी जाती है।",

            darkMode: "डार्क मोड",
            darkModeSelected: "डार्क मोड चालू है",
            lightModeSelected: "लाइट मोड चालू है",

            notificationDescription: "लाइब्रेरी सूचनाएँ प्राप्त करने की प्राथमिकताएँ प्रबंधित करें।",

            emailNotifications: "ईमेल सूचनाएँ",
            emailNotificationsDescription: "ईमेल के माध्यम से महत्वपूर्ण लाइब्रेरी अपडेट प्राप्त करें।",

            dueDateReminders: "पुस्तक वापसी की तारीख के रिमाइंडर",
            dueDateRemindersDescription: "पुस्तक लौटाने की अंतिम तारीख से पहले रिमाइंडर प्राप्त करें।",

            reservationUpdates: "आरक्षण अपडेट",
            reservationUpdatesDescription: "अपने पुस्तक आरक्षण की स्थिति के बारे में सूचनाएँ प्राप्त करें।",

            newBookNotifications: "नई पुस्तक सूचनाएँ",
            newBookNotificationsDescription: "लाइब्रेरी में नई पुस्तकें जोड़े जाने पर सूचनाएँ प्राप्त करें।"
        }
    }
};

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: "en",
        fallbackLng: "en",
        interpolation: {
            escapeValue: false
        }
    });

i18n.on("languageChanged", (language) => {
    document.documentElement.lang = language;
});

export default i18n;
