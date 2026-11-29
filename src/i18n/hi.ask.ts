import type { enAsk } from './en.ask.js';

/** Hindi strings for the Ask Saans page. */
export const hiAsk: Record<keyof typeof enAsk, string> = {
  'ask.title': 'साँस से पूछें',
  'ask.lead':
    '{place} की हवा के बारे में सवाल पूछें। साँस आपके स्थान और प्रोफ़ाइल के ताज़ा डेटा से जवाब देता है।',
  'ask.label': 'आपका सवाल',
  'ask.hint': 'अधिकतम {max} अक्षर। कृपया निजी जानकारी न लिखें।',
  'ask.send': 'पूछें',
  'ask.sending': 'साँस सोच रहा है…',
  'ask.suggestionsHeading': 'ये पूछकर देखें',
  'ask.suggestion.run': 'क्या आज दौड़ने के लिए अच्छा समय है?',
  'ask.suggestion.mask': 'क्या आने-जाने के लिए मुझे मास्क चाहिए?',
  'ask.suggestion.home': 'घर की हवा साफ़ कैसे रखूँ?',
  'ask.conversationHeading': 'बातचीत',
  'ask.empty': 'अभी कोई सवाल नहीं। ऊपर से चुनें या अपना सवाल लिखें।',
  'ask.you': 'आप',
  'ask.fromAi': 'साँस (AI का जवाब)',
  'ask.fromRules': 'साँस (नियम-आधारित जवाब)',
  'ask.note':
    'AI केवल समझाता है। संख्याएँ हमारे जाँचे हुए कोड से आती हैं, और जिस जवाब में तथ्यों से बाहर की संख्या हो, उसकी जगह नियम-आधारित सलाह दिखाई जाती है।',
};
