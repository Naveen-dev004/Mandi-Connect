"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type Language = 'hi' | 'mr' | 'kn' | 'en'

interface Translations {
  // Navigation
  home: string
  listHarvest: string
  marketplace: string
  logistics: string
  payments: string
  profile: string
  
  // Sync Status
  syncStatus: string
  synced: string
  pending: string
  syncing: string
  offline: string
  online: string
  savedLocally: string
  waitingForSignal: string
  
  // Farmer Dashboard
  listMyHarvest: string
  cropName: string
  quantity: string
  pricePerKg: string
  harvestDate: string
  addPhoto: string
  submit: string
  
  // Crops
  sugarcane: string
  tobacco: string
  jaggery: string
  onion: string
  soybean: string
  cotton: string
  groundnut: string
  
  // Units
  kg: string
  quintal: string
  ton: string
  
  // Actions
  save: string
  cancel: string
  edit: string
  delete: string
  viewDetails: string
  
  // Logistics
  mandiConnect: string
  schedulePickup: string
  trackShipment: string
  availableTrucks: string
  
  // Payments
  payOnDelivery: string
  upiPrepay: string
  generateQR: string
  paymentReceived: string
  
  // Settings
  settings: string
  lowDataMode: string
  language: string
  
  // Misc
  welcome: string
  totalListings: string
  pendingSync: string
  recentOrders: string
  bulkBuy: string
  communityBulkBuying: string
  ussdFallback: string
}

const translations: Record<Language, Translations> = {
  hi: {
    home: 'होम',
    listHarvest: 'फसल सूचीबद्ध करें',
    marketplace: 'अपनी मंडी',
    logistics: 'व्यापारी कनेक्ट',
    payments: 'भुगतान',
    profile: 'प्रोफ़ाइल',
    syncStatus: 'सिंक स्थिति',
    synced: 'सिंक हो गया',
    pending: 'लंबित',
    syncing: 'सिंक हो रहा है...',
    offline: 'ऑफ़लाइन',
    online: 'ऑनलाइन',
    savedLocally: 'स्थानीय रूप से सहेजा गया',
    waitingForSignal: 'सिग्नल की प्रतीक्षा में',
    listMyHarvest: 'मेरी फसल सूचीबद्ध करें',
    cropName: 'फसल का नाम',
    quantity: 'मात्रा',
    pricePerKg: 'प्रति किलो कीमत',
    harvestDate: 'कटाई की तारीख',
    addPhoto: 'फोटो जोड़ें',
    submit: 'जमा करें',
    sugarcane: 'गन्ना',
    tobacco: 'तंबाकू',
    jaggery: 'गुड़',
    onion: 'प्याज',
    soybean: 'सोयाबीन',
    cotton: 'कपास',
    groundnut: 'मूंगफली',
    kg: 'किलो',
    quintal: 'क्विंटल',
    ton: 'टन',
    save: 'सहेजें',
    cancel: 'रद्द करें',
    edit: 'संपादित करें',
    delete: 'हटाएं',
    viewDetails: 'विवरण देखें',
    mandiConnect: 'मंडी कनेक्ट',
    schedulePickup: 'पिकअप शेड्यूल करें',
    trackShipment: 'शिपमेंट ट्रैक करें',
    availableTrucks: 'उपलब्ध ट्रक',
    payOnDelivery: 'डिलीवरी पर भुगतान',
    upiPrepay: 'UPI प्री-पे',
    generateQR: 'QR जनरेट करें',
    paymentReceived: 'भुगतान प्राप्त',
    settings: 'सेटिंग्स',
    lowDataMode: 'कम डेटा मोड',
    language: 'भाषा',
    welcome: 'स्वागत है',
    totalListings: 'कुल लिस्टिंग',
    pendingSync: 'सिंक लंबित',
    recentOrders: 'हाल के ऑर्डर',
    bulkBuy: 'थोक खरीद',
    communityBulkBuying: 'समुदायिक थोक खरीद',
    ussdFallback: 'SMS द्वारा सूचीबद्ध करें',
  },
  mr: {
    home: 'होम',
    listHarvest: 'पीक यादी करा',
    marketplace: 'आपली मंडी',
    logistics: 'व्यापारी कनेक्ट',
    payments: 'पेमेंट',
    profile: 'प्रोफाइल',
    syncStatus: 'सिंक स्थिती',
    synced: 'सिंक झाले',
    pending: 'प्रलंबित',
    syncing: 'सिंक होत आहे...',
    offline: 'ऑफलाइन',
    online: 'ऑनलाइन',
    savedLocally: 'स्थानिक पातळीवर सेव्ह केले',
    waitingForSignal: 'सिग्नलची वाट पाहत आहे',
    listMyHarvest: 'माझे पीक यादी करा',
    cropName: 'पिकाचे नाव',
    quantity: 'प्रमाण',
    pricePerKg: 'प्रति किलो किंमत',
    harvestDate: 'कापणीची तारीख',
    addPhoto: 'फोटो जोडा',
    submit: 'सबमिट करा',
    sugarcane: 'ऊस',
    tobacco: 'तंबाखू',
    jaggery: 'गूळ',
    onion: 'कांदा',
    soybean: 'सोयाबीन',
    cotton: 'कापूस',
    groundnut: 'भुईमूग',
    kg: 'किलो',
    quintal: 'क्विंटल',
    ton: 'टन',
    save: 'सेव्ह करा',
    cancel: 'रद्द करा',
    edit: 'संपादित करा',
    delete: 'हटवा',
    viewDetails: 'तपशील पहा',
    mandiConnect: 'मंडी कनेक्ट',
    schedulePickup: 'पिकअप शेड्यूल करा',
    trackShipment: 'शिपमेंट ट्रॅक करा',
    availableTrucks: 'उपलब्ध ट्रक',
    payOnDelivery: 'डिलिव्हरी वर पेमेंट',
    upiPrepay: 'UPI प्री-पे',
    generateQR: 'QR तयार करा',
    paymentReceived: 'पेमेंट मिळाले',
    settings: 'सेटिंग्ज',
    lowDataMode: 'कमी डेटा मोड',
    language: 'भाषा',
    welcome: 'स्वागत आहे',
    totalListings: 'एकूण यादी',
    pendingSync: 'सिंक प्रलंबित',
    recentOrders: 'अलीकडील ऑर्डर',
    bulkBuy: 'मोठ्या प्रमाणात खरेदी',
    communityBulkBuying: 'सामुदायिक मोठी खरेदी',
    ussdFallback: 'SMS द्वारे यादी करा',
  },
  kn: {
    home: 'ಮುಖಪುಟ',
    listHarvest: 'ಬೆಳೆ ಪಟ್ಟಿ ಮಾಡಿ',
    marketplace: 'ನಮ್ಮ ಮಂಡಿ',
    logistics: 'ವ್ಯಾಪಾರಿ ಕನೆಕ್ಟ್',
    payments: 'ಪಾವತಿಗಳು',
    profile: 'ಪ್ರೊಫೈಲ್',
    syncStatus: 'ಸಿಂಕ್ ಸ್ಥಿತಿ',
    synced: 'ಸಿಂಕ್ ಆಗಿದೆ',
    pending: 'ಬಾಕಿ ಇದೆ',
    syncing: 'ಸಿಂಕ್ ಆಗುತ್ತಿದೆ...',
    offline: 'ಆಫ್‌ಲೈನ್',
    online: 'ಆನ್‌ಲೈನ್',
    savedLocally: 'ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
    waitingForSignal: 'ಸಿಗ್ನಲ್‌ಗಾಗಿ ಕಾಯುತ್ತಿದೆ',
    listMyHarvest: 'ನನ್ನ ಬೆಳೆ ಪಟ್ಟಿ ಮಾಡಿ',
    cropName: 'ಬೆಳೆ ಹೆಸರು',
    quantity: 'ಪ್ರಮಾಣ',
    pricePerKg: 'ಪ್ರತಿ ಕೆಜಿ ಬೆಲೆ',
    harvestDate: 'ಕೊಯ್ಲು ದಿನಾಂಕ',
    addPhoto: 'ಫೋಟೋ ಸೇರಿಸಿ',
    submit: 'ಸಲ್ಲಿಸಿ',
    sugarcane: 'ಕಬ್ಬು',
    tobacco: 'ತಂಬಾಕು',
    jaggery: 'ಬೆಲ್ಲ',
    onion: 'ಈರುಳ್ಳಿ',
    soybean: 'ಸೋಯಾಬೀನ್',
    cotton: 'ಹತ್ತಿ',
    groundnut: 'ಕಡಲೆಕಾಯಿ',
    kg: 'ಕೆಜಿ',
    quintal: 'ಕ್ವಿಂಟಾಲ್',
    ton: 'ಟನ್',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    edit: 'ತಿದ್ದಿ',
    delete: 'ಅಳಿಸಿ',
    viewDetails: 'ವಿವರಗಳನ್ನು ನೋಡಿ',
    mandiConnect: 'ಮಂಡಿ ಕನೆಕ್ಟ್',
    schedulePickup: 'ಪಿಕಪ್ ಶೆಡ್ಯೂಲ್ ಮಾಡಿ',
    trackShipment: 'ಶಿಪ್‌ಮೆಂಟ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    availableTrucks: 'ಲಭ್ಯವಿರುವ ಟ್ರಕ್‌ಗಳು',
    payOnDelivery: 'ಡೆಲಿವರಿಯಲ್ಲಿ ಪಾವತಿ',
    upiPrepay: 'UPI ಪ್ರೀ-ಪೇ',
    generateQR: 'QR ರಚಿಸಿ',
    paymentReceived: 'ಪಾವತಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    lowDataMode: 'ಕಡಿಮೆ ಡೇಟಾ ಮೋಡ್',
    language: 'ಭಾಷೆ',
    welcome: 'ಸ್ವಾಗತ',
    totalListings: 'ಒಟ್ಟು ಪಟ್ಟಿಗಳು',
    pendingSync: 'ಸಿಂಕ್ ಬಾಕಿ',
    recentOrders: 'ಇತ್ತೀಚಿನ ಆರ್ಡರ್‌ಗಳು',
    bulkBuy: 'ಬೃಹತ್ ಖರೀದಿ',
    communityBulkBuying: 'ಸಮುದಾಯ ಬೃಹತ್ ಖರೀದಿ',
    ussdFallback: 'SMS ಮೂಲಕ ಪಟ್ಟಿ ಮಾಡಿ',
  },
  en: {
    home: 'Home',
    listHarvest: 'List Harvest',
    marketplace: 'Apni Mandi',
    logistics: 'Vyapari Connect',
    payments: 'Payments',
    profile: 'Profile',
    syncStatus: 'Sync Status',
    synced: 'Synced',
    pending: 'Pending',
    syncing: 'Syncing...',
    offline: 'Offline',
    online: 'Online',
    savedLocally: 'Saved Locally',
    waitingForSignal: 'Waiting for Signal',
    listMyHarvest: 'List My Harvest',
    cropName: 'Crop Name',
    quantity: 'Quantity',
    pricePerKg: 'Price per Kg',
    harvestDate: 'Harvest Date',
    addPhoto: 'Add Photo',
    submit: 'Submit',
    sugarcane: 'Sugarcane',
    tobacco: 'Nipani Tobacco',
    jaggery: 'Jaggery',
    onion: 'Onion',
    soybean: 'Soybean',
    cotton: 'Cotton',
    groundnut: 'Groundnut',
    kg: 'Kg',
    quintal: 'Quintal',
    ton: 'Ton',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    viewDetails: 'View Details',
    mandiConnect: 'Mandi Connect',
    schedulePickup: 'Schedule Pickup',
    trackShipment: 'Track Shipment',
    availableTrucks: 'Available Trucks',
    payOnDelivery: 'Pay on Delivery',
    upiPrepay: 'UPI Pre-pay',
    generateQR: 'Generate QR',
    paymentReceived: 'Payment Received',
    settings: 'Settings',
    lowDataMode: 'Low Data Mode',
    language: 'Language',
    welcome: 'Welcome',
    totalListings: 'Total Listings',
    pendingSync: 'Pending Sync',
    recentOrders: 'Recent Orders',
    bulkBuy: 'Bulk Buy',
    communityBulkBuying: 'Community Bulk Buying',
    ussdFallback: 'List via SMS',
  },
}

const languageNames: Record<Language, string> = {
  hi: 'हिंदी',
  mr: 'मराठी',
  kn: 'ಕನ್ನಡ',
  en: 'English',
}

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: Translations
  languageNames: typeof languageNames
  availableLanguages: Language[]
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('hi')

  useEffect(() => {
    const stored = localStorage.getItem('kisansetu_language') as Language | null
    if (stored && translations[stored]) {
      setLanguageState(stored)
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('kisansetu_language', lang)
    document.documentElement.lang = lang === 'en' ? 'en' : lang === 'kn' ? 'kn' : 'hi'
  }

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t: translations[language],
      languageNames,
      availableLanguages: ['hi', 'mr', 'kn', 'en'],
    }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
