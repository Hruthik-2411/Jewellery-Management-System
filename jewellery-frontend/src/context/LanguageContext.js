import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

// All text translations — English and Telugu
export const translations = {
  en: {
    // Navbar
    home:           'Home',
    products:       'Our Collection',
    schemes:        'Gold Schemes',
    about:          'About Us',
    enquireNow:     'Enquire Now',

    // Home page
    heroTitle:      'Pure Gold & Silver Jewellery',
    heroSubtitle:   'Trusted craftsmanship since generations',
    heroBtn:        'View Collection',
    schemeBtn:      'Join Our Scheme',
    featuredTitle:  'Featured Collection',
    viewAll:        'View All',
    whyUs:          'Why Choose Us?',
    pureGold:       'BIS Hallmarked Gold',
    pureGoldDesc:   'All our gold jewellery is BIS hallmarked and certified',
    bestPrice:      'Best Price Guarantee',
    bestPriceDesc:  'We offer the most competitive prices in the market',
    trusted:        'Trusted for Generations',
    trustedDesc:    'Serving our community with honesty and quality',
    ourSchemes:     'Our Gold Saving Schemes',
    schemeDesc:     'Save monthly and get bonus on completion',
    joinScheme:     'Join at Shop',
    schemeBenefit:  '12th Month Free',
    enquireWhatsApp:'Enquire on WhatsApp',
    monthlyAmount:  'Monthly Amount',
    duration:       'Duration',
    months:         'Months',
    benefit:        'Benefit',

    // Products page
    ourCollection:  'Our Collection',
    filterGold:     'Gold',
    filterSilver:   'Silver',
    filterAll:      'All Items',
    searchProducts: 'Search products...',
    weight:         'Weight',
    purity:         'Purity',
    viewDetails:    'View Details',
    noProducts:     'No products found',
    grams:          'grams',
    inStock:        'In Stock',
    outOfStock:     'Out of Stock',

    // Product detail
    productDetail:  'Product Details',
    category:       'Category',
    metal:          'Metal',
    enquireProduct: 'Enquire About This Product',
    whatsappMsg:    'Send WhatsApp Message',
    backToShop:     'Back to Collection',

    // Scheme page
    schemePageTitle: 'Gold Saving Schemes',
    schemePageSub:   'Start saving today and secure your gold future',
    visitShop:       'Visit our shop to enroll',
    shopAddress:     'Shop Address',

    // Footer
    followUs:       'Follow Us',
    contactUs:      'Contact Us',
    rights:         'All Rights Reserved',

    // Common
    loading:        'Loading...',
    error:          'Something went wrong',
    noData:         'No data available',
  },

  te: {
    // Navbar
    home:           'హోమ్',
    products:       'మా సేకరణ',
    schemes:        'బంగారు పథకాలు',
    about:          'మా గురించి',
    enquireNow:     'ఇప్పుడు అడగండి',

    // Home page
    heroTitle:      'స్వచ్ఛమైన బంగారు & వెండి ఆభరణాలు',
    heroSubtitle:   'తరతరాల నమ్మకమైన చేతిపని',
    heroBtn:        'సేకరణ చూడండి',
    schemeBtn:      'మా పథకంలో చేరండి',
    featuredTitle:  'ప్రముఖ సేకరణ',
    viewAll:        'అన్నీ చూడండి',
    whyUs:          'మాలను ఎందుకు ఎంచుకోవాలి?',
    pureGold:       'BIS హాల్‌మార్క్ బంగారు',
    pureGoldDesc:   'మా అన్ని బంగారు ఆభరణాలు BIS ధృవీకరించబడ్డాయి',
    bestPrice:      'అత్యుత్తమ ధర హమీ',
    bestPriceDesc:  'మేము మార్కెట్‌లో అత్యంత పోటీ ధరలు అందిస్తాము',
    trusted:        'తరతరాలుగా నమ్మకమైన',
    trustedDesc:    'నిజాయితీ మరియు నాణ్యతతో మా సమాజానికి సేవ చేస్తున్నాము',
    ourSchemes:     'మా బంగారు పొదుపు పథకాలు',
    schemeDesc:     'ప్రతి నెలా పొదుపు చేయండి మరియు పూర్తిపై బోనస్ పొందండి',
    joinScheme:     'షాప్‌లో చేరండి',
    schemeBenefit:  '12వ నెల ఉచితం',
    enquireWhatsApp:'వాట్సాప్‌లో అడగండి',
    monthlyAmount:  'నెలవారీ మొత్తం',
    duration:       'వ్యవధి',
    months:         'నెలలు',
    benefit:        'ప్రయోజనం',

    // Products page
    ourCollection:  'మా సేకరణ',
    filterGold:     'బంగారు',
    filterSilver:   'వెండి',
    filterAll:      'అన్నీ',
    searchProducts: 'ఉత్పత్తులు వెతకండి...',
    weight:         'బరువు',
    purity:         'స్వచ్ఛత',
    viewDetails:    'వివరాలు చూడండి',
    noProducts:     'ఉత్పత్తులు కనుగొనబడలేదు',
    grams:          'గ్రాములు',
    inStock:        'స్టాక్‌లో ఉంది',
    outOfStock:     'స్టాక్ లేదు',

    // Product detail
    productDetail:  'ఉత్పత్తి వివరాలు',
    category:       'వర్గం',
    metal:          'లోహం',
    enquireProduct: 'ఈ ఉత్పత్తి గురించి అడగండి',
    whatsappMsg:    'వాట్సాప్ సందేశం పంపండి',
    backToShop:     'సేకరణకు తిరిగి వెళ్ళండి',

    // Scheme page
    schemePageTitle: 'బంగారు పొదుపు పథకాలు',
    schemePageSub:   'ఈరోజే పొదుపు ప్రారంభించండి',
    visitShop:       'నమోదు చేయడానికి మా షాప్‌ను సందర్శించండి',
    shopAddress:     'షాప్ చిరునామా',

    // Footer
    followUs:       'మమ్మల్ని అనుసరించండి',
    contactUs:      'మమ్మల్ని సంప్రదించండి',
    rights:         'అన్ని హక్కులు రిజర్వ్ చేయబడ్డాయి',

    // Common
    loading:        'లోడవుతోంది...',
    error:          'ఏదో తప్పు జరిగింది',
    noData:         'డేటా అందుబాటులో లేదు',
  },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState('en');

  const t = (key) => translations[lang][key] || translations.en[key] || key;

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'te' : 'en'));
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);