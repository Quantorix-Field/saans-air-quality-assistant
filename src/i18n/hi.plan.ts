import type { enPlan } from './en.plan.js';

/** Hindi strings for the Plan page. */
export const hiPlan: Record<keyof typeof enPlan, string> = {
  'plan.title': '{place} में अपनी बाहर जाने की योजना बनाएं',
  'plan.lead':
    'चुनें कि आप कितनी देर बाहर रहेंगे और क्या करेंगे। हम आपके बाहर रहने के घंटों में सबसे साफ़ समय चुनते हैं।',
  'plan.duration': 'आप कितनी देर बाहर रहेंगे?',
  'plan.activity': 'आप क्या करेंगे?',
  'plan.minutes.30': '30 मिनट',
  'plan.minutes.60': '1 घंटा',
  'plan.minutes.90': '1 घंटा 30 मिनट',
  'plan.minutes.120': '2 घंटे',
  'plan.minutes.180': '3 घंटे',
  'plan.activity.walk': 'पैदल चलना',
  'plan.activity.cycle': 'साइकिल चलाना',
  'plan.activity.run': 'दौड़ना',
  'plan.nowHeading': 'अभी की हवा',
  'plan.pm25Now': 'PM2.5 {pm25} µg/m³ है',
  'plan.whoMultiple': 'WHO के 24 घंटे के मानक ({guideline} µg/m³) का {times} गुना',
  'plan.noReading': 'अभी PM2.5 की कोई रीडिंग उपलब्ध नहीं है।',
  'plan.windowsHeading': 'बाहर जाने के सबसे साफ़ समय',
  'plan.windowsNote': 'समय-खंड पूरे घंटों के होते हैं। {minutes} मिनट का काम {hours} घंटे के खंड में आता है।',
  'plan.doseHeading': 'इस बार बाहर जाने का अनुमानित डोज़',
  'plan.doseNote': 'अनुमान: {activity}, {minutes} मिनट',
  'plan.doseNoteMask': 'अनुमान: {activity}, {minutes} मिनट, आपके N95 मास्क के साथ',
  'plan.doseSame': 'अभी बाहर जाना आपके सबसे अच्छे समय जितना ही साफ़ है।',
  'plan.noDose': 'डोज़ का अनुमान लगाने के लिए अभी की PM2.5 रीडिंग और एक साफ़ समय-खंड चाहिए।',
  'plan.exerciseNote':
    'साइकिल चलाने और दौड़ने में पैदल चलने से कई गुना ज़्यादा हवा साँस में जाती है, इसलिए उसी हवा में डोज़ बड़ा हो जाता है।',
};
