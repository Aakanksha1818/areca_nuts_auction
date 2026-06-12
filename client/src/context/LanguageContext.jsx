import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

const translations = {
  en: {
    // Common
    home: 'Home',
    about: 'About',
    contact: 'Contact',
    login: 'Log in',
    signup: 'Sign up',
    logout: 'Sign out',
    profile: 'Profile',
    market: 'Market',
    varieties: 'Varieties',
    createLot: 'Create Lot',
    watchlist: 'Watchlist',
    portfolio: 'Portfolio',
    myLots: 'My Lots',
    adminPanel: 'Admin Panel',
    
    // Landing Page
    startTrading: 'Start Trading',
    learnMore: 'Learn More',
    liveMarketPrices: 'Live Market Prices',
    realTimePricing: 'Real-time pricing across top areca nut varieties',
    whyArecaBid: 'Why ArecaBid?',
    builtForTraders: 'Built for serious areca nut traders',
    realTimeBidding: 'Real-Time Bidding',
    priceCharts: 'Price Charts',
    secureTrading: 'Secure Trading',
    market247: '24/7 Market',
    readyToTrade: 'Ready to Start Trading?',
    createFreeAccount: 'Create Free Account',
    
    // Dashboard
    marketOverview: 'Market Overview',
    activeLots: 'Active Lots',
    totalVolume: 'Total Volume',
    yourLots: 'Your Lots',
    topVariety: 'Top Variety',
    arecaNutVarieties: 'Areca Nut Varieties',
    viewAll: 'View All',
    latestLots: 'Latest Lots',
    browseAll: 'Browse All',
    createFirstLot: 'Create First Lot',
    noActiveLots: 'No active lots yet',
    noVarieties: 'No varieties available yet',
    
    // Create Lot
    createNewLot: 'Create New Lot',
    variety: 'Areca Nut Variety',
    lotName: 'Lot Name',
    description: 'Description',
    quantity: 'Quantity (kg)',
    grade: 'Grade',
    origin: 'Origin',
    moistureContent: 'Moisture (%)',
    harvestDate: 'Harvest Date',
    startingPrice: 'Starting Price (Rs/kg)',
    startDate: 'Start Date',
    endDate: 'End Date',
    photo: 'Photo',
    selectVariety: 'Select a variety',
    selectGrade: 'Select grade',
    creatingLot: 'Creating Lot...',
    createLotBtn: 'Create Lot',
    tips: 'Tips for a Successful Lot',
    
    // Watchlist
    yourWatchlist: 'Watchlist',
    trackFavorites: 'Track your favorite varieties with live price updates',
    watchlistEmpty: 'Your watchlist is empty',
    browseVarieties: 'Browse varieties and tap the heart icon to add them here',
    remove: 'Remove from watchlist',
    
    // Portfolio
    yourPortfolio: 'Portfolio',
    trackBids: 'Track your bids and won auctions',
    activeBids: 'Active Bids',
    wonAuctions: 'Won Auctions',
    winRate: 'Win Rate',
    totalInvestment: 'Total Investment',
    won: 'Won',
    lot: 'Lot',
    yourBid: 'Your Bid',
    current: 'Current',
    status: 'Status',
    timeLeft: 'Time Left',
    view: 'View',
    leading: 'Leading',
    outbid: 'Outbid',
    noActiveBids: 'No active bids',
    browseLots: 'Browse lots to start bidding',
    noWonAuctions: 'No won auctions yet',
    winningBid: 'Winning Bid',
    qty: 'Qty',
    date: 'Date',
    
    // Notifications & Payments
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications yet',
    payments: 'Payments',
    noPayments: 'No payments yet',
    payNow: 'Pay Now',
    releasePayment: 'Release Payment',
    escrowProtected: 'Escrow Protected',
  },
  kn: {
    // Common
    home: 'ಮುಖಪುಟ',
    about: 'ನಮ್ಮ ಬಗ್ಗೆ',
    contact: 'ಸಂಪರ್ಕ',
    login: 'ಲಾಗಿನ್',
    signup: 'ಸೈನ್ ಅಪ್',
    logout: 'ಲೌಟ್',
    profile: 'ಪ್ರೊಫೈಲ್',
    market: 'ಮಾರುಕಟ್ಟೆ',
    varieties: 'ತಳಿಗಳು',
    createLot: 'ಲಾಟ್ ರಚಿಸಿ',
    watchlist: 'ವಾಚ್‌ಲಿಸ್ಟ್',
    portfolio: 'ಪೋರ್ಟ್‌ಫೋಲಿಯೋ',
    myLots: 'ನನ್ನ ಲಾಟ್‌ಗಳು',
    adminPanel: 'ಅಡ್ಮಿನ್ ಪ್ಯಾನಲ್',
    
    // Landing Page
    startTrading: 'ವ್ಯಾಪಾರ ಪ್ರಾರಂಭಿಸಿ',
    learnMore: 'ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ',
    liveMarketPrices: 'ಲೈವ್ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    realTimePricing: 'ಅಡಿಕೆ ತಳಿಗಳ ನೈಜ-ಸಮಯದ ಬೆಲೆ',
    whyArecaBid: 'ಏಕೆ ArecaBid?',
    builtForTraders: 'ಅಡಿಕೆ ವ್ಯಾಪಾರಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ',
    realTimeBidding: 'ನೈಜ-ಸಮಯದ ಬಿಡ್ಡಿಂಗ್',
    priceCharts: 'ಬೆಲೆ ಚಾರ್ಟ್‌ಗಳು',
    secureTrading: 'ಸುರಕ್ಷಿತ ವ್ಯಾಪಾರ',
    market247: '24/7 ಮಾರುಕಟ್ಟೆ',
    readyToTrade: 'ವ್ಯಾಪಾರ ಪ್ರಾರಂಭಿಸಲು ಸಿದ್ಧರಿದ್ದೀರಾ?',
    createFreeAccount: 'ಉಚಿತ ಖಾತೆ ರಚಿಸಿ',
    
    // Dashboard
    marketOverview: 'ಮಾರುಕಟ್ಟೆ ಅವಲೋಕನ',
    activeLots: 'ಸಕ್ರಿಯ ಲಾಟ್‌ಗಳು',
    totalVolume: 'ಒಟ್ಟು ಪ್ರಮಾಣ',
    yourLots: 'ನಿಮ್ಮ ಲಾಟ್‌ಗಳು',
    topVariety: 'ಪ್ರಮುಖ ತಳಿ',
    arecaNutVarieties: 'ಅಡಿಕೆ ತಳಿಗಳು',
    viewAll: 'ಎಲ್ಲವನ್ನೂ ವೀಕ್ಷಿಸಿ',
    latestLots: 'ಇತ್ತೀಚಿನ ಲಾಟ್‌ಗಳು',
    browseAll: 'ಎಲ್ಲವನ್ನೂ ಬ್ರೌಸ್ ಮಾಡಿ',
    createFirstLot: 'ಮೊದಲ ಲಾಟ್ ರಚಿಸಿ',
    noActiveLots: 'ಇನ್ನೂ ಯಾವುದೇ ಸಕ್ರಿಯ ಲಾಟ್‌ಗಳಿಲ್ಲ',
    noVarieties: 'ಇನ್ನೂ ಯಾವುದೇ ತಳಿಗಳು ಲಭ್ಯವಿಲ್ಲ',
    
    // Create Lot
    createNewLot: 'ಹೊಸ ಲಾಟ್ ರಚಿಸಿ',
    variety: 'ಅಡಿಕೆ ತಳಿ',
    lotName: 'ಲಾಟ್ ಹೆಸರು',
    description: 'ವಿವರಣೆ',
    quantity: 'ಪ್ರಮಾಣ (ಕೆಜಿ)',
    grade: 'ಗ್ರೇಡ್',
    origin: 'ಮೂಲ',
    moistureContent: 'ತೇವಾಂಶ (%)',
    harvestDate: 'ಕೊಯ್ಲು ದಿನಾಂಕ',
    startingPrice: 'ಪ್ರಾರಂಭಿಕ ಬೆಲೆ (ರೂ/ಕೆಜಿ)',
    startDate: 'ಪ್ರಾರಂಭ ದಿನಾಂಕ',
    endDate: 'ಅಂತ್ಯ ದಿನಾಂಕ',
    photo: 'ಫೋಟೋ',
    selectVariety: 'ತಳಿ ಆಯ್ಕೆಮಾಡಿ',
    selectGrade: 'ಗ್ರೇಡ್ ಆಯ್ಕೆಮಾಡಿ',
    creatingLot: 'ಲಾಟ್ ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    createLotBtn: 'ಲಾಟ್ ರಚಿಸಿ',
    tips: 'ಯಶಸ್ವಿ ಲಾಟ್ ಗೆ ಸಲಹೆಗಳು',
    
    // Watchlist
    yourWatchlist: 'ವಾಚ್‌ಲಿಸ್ಟ್',
    trackFavorites: 'ನೈಜ-ಸಮಯದ ಬೆಲೆ ನವೀಕರಣಗಳೊಂದಿಗೆ ನಿಮ್ಮ ನೆಚ್ಚಿನ ತಳಿಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    watchlistEmpty: 'ನಿಮ್ಮ ವಾಚ್‌ಲಿಸ್ಟ್ ಖಾಲಿ ಇದೆ',
    browseVarieties: 'ತಳಿಗಳನ್ನು ಬ್ರೌಸ್ ಮಾಡಿ ಮತ್ತು ಹೃದಯ ಐಕಾನ್ ಟ್ಯಾಪ್ ಮಾಡಿ',
    remove: 'ವಾಚ್‌ಲಿಸ್ಟ್ ನಿಂದ ತೆಗೆದುಹಾಕಿ',
    
    // Portfolio
    yourPortfolio: 'ಪೋರ್ಟ್‌ಫೋಲಿಯೋ',
    trackBids: 'ನಿಮ್ಮ ಬಿಡ್‌ಗಳು ಮತ್ತು ಗೆದ್ದ ಹರಾಜುಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    activeBids: 'ಸಕ್ರಿಯ ಬಿಡ್‌ಗಳು',
    wonAuctions: 'ಗೆದ್ದ ಹರಾಜುಗಳು',
    winRate: 'ಗೆಲ್ಲುವ ದರ',
    totalInvestment: 'ಒಟ್ಟು ಹೂಡಿಕೆ',
    won: 'ಗೆದ್ದ',
    lot: 'ಲಾಟ್',
    yourBid: 'ನಿಮ್ಮ ಬಿಡ್',
    current: 'ಪ್ರಸ್ತುತ',
    status: 'ಸ್ಥಿತಿ',
    timeLeft: 'ಉಳಿದ ಸಮಯ',
    view: 'ವೀಕ್ಷಿಸಿ',
    leading: 'ಮುನ್ನಡೆ',
    outbid: 'ಔಟ್‌ಬಿಡ್',
    noActiveBids: 'ಯಾವುದೇ ಸಕ್ರಿಯ ಬಿಡ್‌ಗಳಿಲ್ಲ',
    browseLots: 'ಬಿಡ್ಡಿಂಗ್ ಪ್ರಾರಂಭಿಸಲು ಲಾಟ್‌ಗಳನ್ನು ಬ್ರೌಸ್ ಮಾಡಿ',
    noWonAuctions: 'ಇನ್ನೂ ಯಾವುದೇ ಹರಾಜು ಗೆದ್ದಿಲ್ಲ',
    winningBid: 'ಗೆಲ್ಲುವ ಬಿಡ್',
    qty: 'ಪ್ರಮಾಣ',
    date: 'ದಿನಾಂಕ',
    
    // Notifications & Payments
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',
    markAllRead: 'ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ',
    noNotifications: 'ಇನ್ನೂ ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ',
    payments: 'ಪಾವತಿಗಳು',
    noPayments: 'ಇನ್ನೂ ಯಾವುದೇ ಪಾವತಿಗಳಿಲ್ಲ',
    payNow: 'ಈಗ ಪಾವತಿಸಿ',
    releasePayment: 'ಪಾವತಿ ಬಿಡುಗಡೆ',
    escrowProtected: 'ಎಸ್ಕ್ರೋ ರಕ್ಷಿತ',
  },
  hi: {
    // Common
    home: 'होम',
    about: 'हमारे बारे में',
    contact: 'संपर्क',
    login: 'लॉगिन',
    signup: 'साइन अप',
    logout: 'लॉगआउट',
    profile: 'प्रोफाइल',
    market: 'बाजार',
    varieties: 'किस्में',
    createLot: 'लॉट बनाएं',
    watchlist: 'वॉचलिस्ट',
    portfolio: 'पोर्टफोलियो',
    myLots: 'मेरे लॉट',
    adminPanel: 'एडमिन पैनल',
    
    // Landing Page
    startTrading: 'व्यापार शुरू करें',
    learnMore: 'और जानें',
    liveMarketPrices: 'लाइव बाजार मूल्य',
    realTimePricing: 'सुपारी किस्मों की रियल-टाइम कीमत',
    whyArecaBid: 'क्यों ArecaBid?',
    builtForTraders: 'सुपारी व्यापारियों के लिए बनाया गया',
    realTimeBidding: 'रियल-टाइम बोली',
    priceCharts: 'मूल्य चार्ट',
    secureTrading: 'सुरक्षित व्यापार',
    market247: '24/7 बाजार',
    readyToTrade: 'व्यापार शुरू करने के लिए तैयार?',
    createFreeAccount: 'मुफ्त खाता बनाएं',
    
    // Dashboard
    marketOverview: 'बाजार अवलोकन',
    activeLots: 'सक्रिय लॉट',
    totalVolume: 'कुल मात्रा',
    yourLots: 'आपके लॉट',
    topVariety: 'शीर्ष किस्म',
    arecaNutVarieties: 'सुपारी किस्में',
    viewAll: 'सभी देखें',
    latestLots: 'नवीनतम लॉट',
    browseAll: 'सभी ब्राउज़ करें',
    createFirstLot: 'पहला लॉट बनाएं',
    noActiveLots: 'अभी तक कोई सक्रिय लॉट नहीं',
    noVarieties: 'अभी तक कोई किस्म उपलब्ध नहीं',
    
    // Create Lot
    createNewLot: 'नया लॉट बनाएं',
    variety: 'सुपारी किस्म',
    lotName: 'लॉट का नाम',
    description: 'विवरण',
    quantity: 'मात्रा (किलो)',
    grade: 'ग्रेड',
    origin: 'मूल',
    moistureContent: 'नमी (%)',
    harvestDate: 'कटाई की तारीख',
    startingPrice: 'शुरुआती कीमत (रु/किलो)',
    startDate: 'शुरुआत की तारीख',
    endDate: 'समाप्ति की तारीख',
    photo: 'फोटो',
    selectVariety: 'किस्म चुनें',
    selectGrade: 'ग्रेड चुनें',
    creatingLot: 'लॉट बनाया जा रहा है...',
    createLotBtn: 'लॉट बनाएं',
    tips: 'सफल लॉट के लिए सुझाव',
    
    // Watchlist
    yourWatchlist: 'वॉचलिस्ट',
    trackFavorites: 'लाइव कीमत अपडेट के साथ अपनी पसंदीदा किस्मों को ट्रैक करें',
    watchlistEmpty: 'आपकी वॉचलिस्ट खाली है',
    browseVarieties: 'किस्मों को ब्राउज़ करें और हृदय आइकन टैप करें',
    remove: 'वॉचलिस्ट से हटाएं',
    
    // Portfolio
    yourPortfolio: 'पोर्टफोलियो',
    trackBids: 'अपनी बोली और जीती हुई नीलामियों को ट्रैक करें',
    activeBids: 'सक्रिय बोली',
    wonAuctions: 'जीती हुई नीलामियां',
    winRate: 'जीत दर',
    totalInvestment: 'कुल निवेश',
    won: 'जीता',
    lot: 'लॉट',
    yourBid: 'आपकी बोली',
    current: 'वर्तमान',
    status: 'स्थिति',
    timeLeft: 'शेष समय',
    view: 'देखें',
    leading: 'आगे',
    outbid: 'आउटबिड',
    noActiveBids: 'कोई सक्रिय बोली नहीं',
    browseLots: 'बोली लगाना शुरू करने के लिए लॉट ब्राउज़ करें',
    noWonAuctions: 'अभी तक कोई नीलामी नहीं जीती',
    winningBid: 'विजेता बोली',
    qty: 'मात्रा',
    date: 'तारीख',
    
    // Notifications & Payments
    notifications: 'सूचनाएं',
    markAllRead: 'सभी पढ़ा गया चिह्नित करें',
    noNotifications: 'अभी तक कोई सूचना नहीं',
    payments: 'भुगतान',
    noPayments: 'अभी तक कोई भुगतान नहीं',
    payNow: 'अभी भुगतान करें',
    releasePayment: 'भुगतान जारी करें',
    escrowProtected: 'एस्क्रो सुरक्षित',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const t = (key) => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  const changeLanguage = (lang) => setLanguage(lang);

  return (
    <LanguageContext.Provider value={{ language, t, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};
