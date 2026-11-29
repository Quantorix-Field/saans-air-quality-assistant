/** English strings for the Plan page. Window and worst-hour lines reuse the "today.*" keys. */
export const enPlan = {
  'plan.title': 'Plan your outing in {place}',
  'plan.lead':
    'Choose how long you will be out and what you will do. We pick the cleanest hours inside your outdoor hours.',
  'plan.duration': 'How long will you be out?',
  'plan.activity': 'What will you do?',
  'plan.minutes.30': '30 minutes',
  'plan.minutes.60': '1 hour',
  'plan.minutes.90': '1 hour 30 minutes',
  'plan.minutes.120': '2 hours',
  'plan.minutes.180': '3 hours',
  'plan.activity.walk': 'Walk',
  'plan.activity.cycle': 'Cycle',
  'plan.activity.run': 'Run',
  'plan.nowHeading': 'The air right now',
  'plan.pm25Now': 'PM2.5 is {pm25} µg/m³',
  'plan.whoMultiple': '{times} times the WHO 24-hour guideline of {guideline} µg/m³',
  'plan.noReading': 'No current PM2.5 reading is available.',
  'plan.windowsHeading': 'Cleanest times to go out',
  'plan.windowsNote': 'Windows are whole hours. A {minutes}-minute outing fits in a window of {hours} h.',
  'plan.doseHeading': 'Estimated dose for this outing',
  'plan.doseNote': 'Estimate: {activity}, {minutes} minutes',
  'plan.doseNoteMask': 'Estimate: {activity}, {minutes} minutes, wearing your N95',
  'plan.doseSame': 'Going out now is about as clean as your best window.',
  'plan.noDose': 'A current PM2.5 reading and a clean window are needed to estimate your dose.',
  'plan.exerciseNote':
    'Cycling and running make you breathe in several times more air than walking, so the same air gives you a bigger dose.',
} as const;
