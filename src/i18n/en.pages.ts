/** English strings for Landing, Not found, Shell and the preference controls. */
export const enPages = {
  /* Shell */
  'shell.skip': 'Skip to main content',
  'shell.mainNav': 'Main navigation',
  'shell.navHome': 'Home',
  'shell.navApp': 'App',
  'shell.title.landing': 'Landing – Saans',
  'shell.title.today': 'Today – Saans',
  'shell.title.settings': 'Settings – Saans',
  'shell.title.notFound': 'Page not found – Saans',
  'shell.attribution.before': 'Air quality data by',
  'shell.attribution.after':
    '(CC BY 4.0), based on Copernicus Atmosphere Monitoring Service information.',
  'shell.disclaimer': 'Saans gives general guidance, not medical advice.',

  /* Preference controls */
  'prefs.theme': 'Theme',
  'prefs.theme.system': 'System',
  'prefs.theme.light': 'Light',
  'prefs.theme.dark': 'Dark',
  'prefs.textSize': 'Text size',
  'prefs.smaller': 'Smaller text',
  'prefs.larger': 'Larger text',
  'prefs.textSizeValue': 'Text size {value}',
  'prefs.pause': 'Pause animations',
  'prefs.resume': 'Resume animations',

  /* Not found */
  'notFound.title': 'Page not found',
  'notFound.body': "The page you're looking for doesn't exist.",
  'notFound.home': 'Go home',

  /* Landing: hero and calls to action */
  'landing.hero.line1': 'Know your air.',
  'landing.hero.line2': 'Protect your breath.',
  'landing.hero.lead':
    'Saans turns live air quality into daily decisions – the safest hour to run, the right indoor playbook, the real cost of your commute. For every city in India, free, private.',
  'landing.hero.how': 'How it works',
  'landing.cta': 'Check air quality now',

  /* Landing: how it works */
  'landing.how.heading': 'How it works',
  'landing.step1.title': 'Choose your city',
  'landing.step1.desc':
    'Search any Indian city. Coordinates are rounded before leaving your device.',
  'landing.step2.title': 'Tell us about yourself',
  'landing.step2.desc':
    'Age group, health conditions, how you commute. Stored only in your browser.',
  'landing.step3.title': 'Get plain-language guidance',
  'landing.step3.desc':
    'Know when to go out, how to protect yourself indoors, and what every choice costs the planet.',

  /* Landing: features */
  'landing.features.heading': 'What you get',
  'landing.feature1.title': 'Live air + personal risk',
  'landing.feature1.desc':
    'Real-time NAQI from Open-Meteo, adjusted for your age, health conditions and activity level.',
  'landing.feature2.title': 'Best hours to go out',
  'landing.feature2.desc':
    'The three cleanest windows in the next 48 hours, ranked by dose at your activity level.',
  'landing.feature3.title': 'Indoor air playbook',
  'landing.feature3.desc':
    'When to ventilate, purifier settings, the Corsi–Rosenthal box trick and what actually works.',
  'landing.feature4.title': 'Greener choices with real impact',
  'landing.feature4.desc':
    'Your commute in kg CO₂e per month. Metro vs car, the honest numbers – including the dose trade-off.',
  'landing.feature5.title': 'Ask Saans in English or Hindi',
  'landing.feature5.desc':
    'Powered by Gemini, grounded in facts only your code computed. AI-free fallback always on.',
  'landing.feature6.title': 'Privacy by design',
  'landing.feature6.desc':
    'No accounts, no cookies, no analytics. Your profile and location stay on your device.',

  /* Landing: privacy promise */
  'landing.privacy.heading': 'Your data never leaves your device',
  'landing.privacy.body':
    'No accounts. No tracking cookies. No analytics. Your city, health profile and preferences are stored only in your browser. When you request air quality, your coordinates are rounded to two decimal places before they reach our server.',

  /* Landing: FAQ */
  'landing.faq.heading': 'Frequently asked questions',
  'landing.faq1.q': 'Where does the air quality data come from?',
  'landing.faq1.a':
    'From Open-Meteo, which provides modelled data from the Copernicus Atmosphere Monitoring Service (CAMS). It is a forecast model, not a ground sensor – we say so clearly in every view. The data is typically updated every hour.',
  'landing.faq2.q': 'Is this medical advice?',
  'landing.faq2.a':
    "No. Saans gives general guidance based on publicly available research and CPCB guidelines. It is not a substitute for a doctor's advice. If you experience chest pain, severe breathlessness, or wheezing that does not settle, please seek medical care immediately.",
  'landing.faq3.q': 'What data is stored about me?',
  'landing.faq3.a':
    "Nothing leaves your device. Your city, health profile, and preferences are stored only in your browser's localStorage. We have no accounts, no analytics, and no cookies.",
  'landing.faq4.q': 'How accurate is the NAQI calculation?',
  'landing.faq4.a':
    'We implement the official CPCB NAQI formula with the published breakpoints. The underlying concentration data is a model, not a sensor reading, so treat the band (Good / Moderate / Poor, etc.) as a planning tool, not a clinical measurement.',

  /* Landing: final call to action */
  'landing.cta.heading': 'Breathe smarter, starting today',
  'landing.cta.body': 'Free, open, and built on verified science. No sign-up required.',
} as const;
