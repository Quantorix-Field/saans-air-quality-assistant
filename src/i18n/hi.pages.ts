import type { enPages } from './en.pages.js';

/** Hindi strings for Landing, Not found, Shell and the preference controls. */
export const hiPages: Record<keyof typeof enPages, string> = {
  /* Shell */
  'shell.skip': 'मुख्य सामग्री पर जाएँ',
  'shell.mainNav': 'मुख्य नेविगेशन',
  'shell.navHome': 'होम',
  'shell.navApp': 'ऐप',
  'shell.title.landing': 'मुखपृष्ठ – साँस',
  'shell.title.today': 'आज – साँस',
  'shell.title.settings': 'सेटिंग्स – साँस',
  'shell.title.notFound': 'पृष्ठ नहीं मिला – साँस',
  'shell.attribution.before': 'वायु गुणवत्ता डेटा',
  'shell.attribution.after':
    'द्वारा (CC BY 4.0), Copernicus Atmosphere Monitoring Service की जानकारी पर आधारित।',
  'shell.disclaimer': 'साँस सामान्य मार्गदर्शन देता है, चिकित्सकीय सलाह नहीं।',

  /* Preference controls */
  'prefs.theme': 'थीम',
  'prefs.theme.system': 'सिस्टम',
  'prefs.theme.light': 'हल्का',
  'prefs.theme.dark': 'गहरा',
  'prefs.textSize': 'टेक्स्ट आकार',
  'prefs.smaller': 'छोटा टेक्स्ट',
  'prefs.larger': 'बड़ा टेक्स्ट',
  'prefs.textSizeValue': 'टेक्स्ट आकार {value}',
  'prefs.pause': 'एनिमेशन रोकें',
  'prefs.resume': 'एनिमेशन फिर शुरू करें',

  /* Not found */
  'notFound.title': 'पृष्ठ नहीं मिला',
  'notFound.body': 'आप जो पृष्ठ ढूँढ रहे हैं वह मौजूद नहीं है।',
  'notFound.home': 'होम पर जाएँ',

  /* Landing: hero and calls to action */
  'landing.hero.line1': 'अपनी हवा को जानिए।',
  'landing.hero.line2': 'अपनी साँस की रक्षा कीजिए।',
  'landing.hero.lead':
    'साँस लाइव वायु गुणवत्ता को रोज़ के फ़ैसलों में बदलता है – दौड़ने का सबसे सुरक्षित समय, घर के अंदर की हवा के लिए सही उपाय, और आपके सफ़र की असली क़ीमत। भारत के हर शहर के लिए, मुफ़्त और निजी।',
  'landing.hero.how': 'यह कैसे काम करता है',
  'landing.cta': 'अभी वायु गुणवत्ता देखें',

  /* Landing: how it works */
  'landing.how.heading': 'यह कैसे काम करता है',
  'landing.step1.title': 'अपना शहर चुनें',
  'landing.step1.desc':
    'भारत का कोई भी शहर खोजें। निर्देशांक आपके डिवाइस से निकलने से पहले गोल कर दिए जाते हैं।',
  'landing.step2.title': 'अपने बारे में बताएँ',
  'landing.step2.desc':
    'आयु वर्ग, स्वास्थ्य स्थितियाँ, आप कैसे सफ़र करते हैं। केवल आपके ब्राउज़र में सहेजा जाता है।',
  'landing.step3.title': 'सरल भाषा में मार्गदर्शन पाएँ',
  'landing.step3.desc':
    'जानिए कब बाहर निकलें, घर के अंदर खुद को कैसे बचाएँ, और हर चुनाव की पर्यावरण को क्या क़ीमत चुकानी पड़ती है।',

  /* Landing: features */
  'landing.features.heading': 'आपको क्या मिलता है',
  'landing.feature1.title': 'लाइव हवा + व्यक्तिगत जोखिम',
  'landing.feature1.desc':
    'Open-Meteo से रियल-टाइम NAQI, आपकी आयु, स्वास्थ्य स्थितियों और गतिविधि स्तर के अनुसार समायोजित।',
  'landing.feature2.title': 'बाहर जाने के सबसे अच्छे घंटे',
  'landing.feature2.desc':
    'अगले 48 घंटों की तीन सबसे साफ़ समय-खिड़कियाँ, आपकी गतिविधि के स्तर पर खुराक के आधार पर क्रमबद्ध।',
  'landing.feature3.title': 'घर के अंदर की हवा की गाइड',
  'landing.feature3.desc':
    'कब खिड़कियाँ खोलें, प्यूरीफ़ायर की सेटिंग, कॉर्सी–रोज़ेंथल बॉक्स का तरीक़ा और असल में क्या काम करता है।',
  'landing.feature4.title': 'असली असर वाले हरित विकल्प',
  'landing.feature4.desc':
    'आपका सफ़र प्रति माह किलोग्राम CO₂e में। मेट्रो बनाम कार, ईमानदार आँकड़े – खुराक के समझौते सहित।',
  'landing.feature5.title': 'अंग्रेज़ी या हिंदी में साँस से पूछें',
  'landing.feature5.desc':
    'Gemini द्वारा संचालित, केवल आपके कोड द्वारा गणना किए गए तथ्यों पर आधारित। AI के बिना विकल्प हमेशा चालू।',
  'landing.feature6.title': 'डिज़ाइन से ही गोपनीयता',
  'landing.feature6.desc':
    'कोई खाता नहीं, कोई कुकी नहीं, कोई एनालिटिक्स नहीं। आपकी प्रोफ़ाइल और स्थान आपके डिवाइस पर ही रहते हैं।',

  /* Landing: privacy promise */
  'landing.privacy.heading': 'आपका डेटा आपके डिवाइस से बाहर नहीं जाता',
  'landing.privacy.body':
    'कोई खाता नहीं। कोई ट्रैकिंग कुकी नहीं। कोई एनालिटिक्स नहीं। आपका शहर, स्वास्थ्य प्रोफ़ाइल और पसंद केवल आपके ब्राउज़र में सहेजे जाते हैं। जब आप वायु गुणवत्ता माँगते हैं, तो आपके निर्देशांक हमारे सर्वर तक पहुँचने से पहले दो दशमलव स्थानों तक गोल कर दिए जाते हैं।',

  /* Landing: FAQ */
  'landing.faq.heading': 'अक्सर पूछे जाने वाले प्रश्न',
  'landing.faq1.q': 'वायु गुणवत्ता का डेटा कहाँ से आता है?',
  'landing.faq1.a':
    'Open-Meteo से, जो Copernicus Atmosphere Monitoring Service (CAMS) का मॉडल-आधारित डेटा देता है। यह एक पूर्वानुमान मॉडल है, ज़मीनी सेंसर नहीं – हम हर स्क्रीन पर यह साफ़ बताते हैं। डेटा आमतौर पर हर घंटे अपडेट होता है।',
  'landing.faq2.q': 'क्या यह चिकित्सकीय सलाह है?',
  'landing.faq2.a':
    'नहीं। साँस सार्वजनिक रूप से उपलब्ध शोध और CPCB दिशानिर्देशों पर आधारित सामान्य मार्गदर्शन देता है। यह डॉक्टर की सलाह का विकल्प नहीं है। यदि आपको सीने में दर्द, गंभीर साँस फूलना, या ऐसी घरघराहट हो जो शांत न हो, तो तुरंत चिकित्सा सहायता लें।',
  'landing.faq3.q': 'मेरे बारे में कौन-सा डेटा सहेजा जाता है?',
  'landing.faq3.a':
    'आपके डिवाइस से कुछ भी बाहर नहीं जाता। आपका शहर, स्वास्थ्य प्रोफ़ाइल और पसंद केवल आपके ब्राउज़र के localStorage में सहेजे जाते हैं। हमारे पास कोई खाता, एनालिटिक्स या कुकी नहीं है।',
  'landing.faq4.q': 'NAQI की गणना कितनी सटीक है?',
  'landing.faq4.a':
    'हम प्रकाशित ब्रेकपॉइंट के साथ आधिकारिक CPCB NAQI सूत्र लागू करते हैं। अंतर्निहित सांद्रता डेटा एक मॉडल है, सेंसर रीडिंग नहीं, इसलिए श्रेणी (अच्छा / मध्यम / खराब आदि) को योजना बनाने का साधन मानें, नैदानिक माप नहीं।',

  /* Landing: final call to action */
  'landing.cta.heading': 'आज से समझदारी से साँस लें',
  'landing.cta.body': 'मुफ़्त, खुला और सत्यापित विज्ञान पर आधारित। साइन-अप की ज़रूरत नहीं।',
};
