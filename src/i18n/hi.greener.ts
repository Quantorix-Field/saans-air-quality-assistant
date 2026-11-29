import type { enGreener } from './en.greener.js';

/** Hindi strings for the Greener page. */
export const hiGreener: Record<keyof typeof enGreener, string> = {
  'greener.title': '{place} में हरित आवागमन',
  'greener.lead': 'देखें कि सफ़र का साफ़ तरीका जलवायु और आपकी साँस की हवा में क्या बदलता है।',
  'greener.km': 'एक तरफ़ की दूरी',
  'greener.kmOption': '{km} किमी',
  'greener.days': 'हफ़्ते में दिन',
  'greener.from': 'आप अभी कैसे सफ़र करते हैं',
  'greener.to': 'साफ़ विकल्प',
  'greener.impactHeading': 'आपका मासिक जलवायु प्रभाव',
  'greener.monthlyKm': 'इस सफ़र में महीने में लगभग {km} किमी।',
  'greener.fromTo': 'अभी महीने में {from} किग्रा CO2e, बदलाव के बाद {to} किग्रा।',
  'greener.saved': 'बदलाव से महीने में लगभग {kg} किग्रा CO2e की बचत होती है।',
  'greener.litres': 'यानी महीने में लगभग {litres} लीटर ईंधन की बचत।',
  'greener.more': 'इस विकल्प से महीने में लगभग {kg} किग्रा CO2e ज़्यादा निकलता है।',
  'greener.noChange': 'इस बदलाव से आपका उत्सर्जन नहीं बदलता।',
  'greener.estimateNote': 'यह सामान्य ईंधन खपत और उत्सर्जन कारकों से लगाया गया अनुमान है। आपका वाहन और रास्ता अलग हो सकता है।',
  'greener.doseHeading': 'आपकी साँस की हवा पर असर',
  'greener.tripTime': 'एक तरफ़ का सफ़र अभी लगभग {from} मिनट और बदलाव के बाद {to} मिनट का है।',
  'greener.doseToday': 'आज की हवा में, दिन की आना-जाना यात्रा में अभी लगभग {from} µg PM2.5 साँस में जाता है और बदलाव के बाद {to} µg।',
  'greener.doseUp':
    'पैदल चलने या साइकिल चलाने में आप ज़्यादा देर तक तेज़ साँस लेते हैं, इसलिए इस हवा में रोज़ लगभग {ug} µg PM2.5 ज़्यादा साँस में जाता है। साफ़ घंटा या शांत रास्ता चुनें।',
  'greener.doseDown': 'इस बदलाव से आपका रोज़ का PM2.5 डोज़ भी लगभग {ug} µg घटता है।',
  'greener.cleanWindow': 'आपके सबसे साफ़ समय-खंड ({window}) में यही सफ़र रोज़ लगभग {ug} µg का होगा।',
  'greener.noDose': 'डोज़ में बदलाव का अनुमान लगाने के लिए अभी की PM2.5 रीडिंग चाहिए।',
};
