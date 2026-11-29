import type { RuleId } from './rules.js';

export interface RuleText {
  title: string;
  why: string;
}

/** English rule text. Placeholders: {band} {index} {tier} {from} {to} {hours}. */
export const RULE_TEXT_EN: Record<RuleId, RuleText> = {
  'red-flags': {
    title: 'Know the warning signs',
    why: 'Chest pain, severe breathlessness or wheezing that does not settle need urgent medical care. Do not wait for the air to improve.',
  },
  'stale-data': {
    title: 'This data is {hours} hours old',
    why: 'The air may have changed since then. Refresh before you decide.',
  },
  'avoid-heavy-exercise': {
    title: 'Skip hard outdoor exercise today',
    why: 'Air is {band} (index {index}) and your caution level is {tier} of 5. Hard exercise makes you breathe in far more polluted air, so do light movement indoors instead.',
  },
  'child-indoor-play': {
    title: "Keep children's play indoors today",
    why: 'Children breathe faster and their lungs are still developing. At your caution level of {tier} of 5, indoor play is the safer choice.',
  },
  'n95-wear': {
    title: 'Wear your N95 when you go out',
    why: 'With {band} air, a snug N95 (or FFP2) blocks most fine particles. Cloth masks and scarves filter very little.',
  },
  'n95-get': {
    title: 'Keep an N95 mask for outings',
    why: 'With {band} air, cloth masks and scarves filter very little fine dust. A snug-fitting N95 (or FFP2) is the practical choice.',
  },
  'purifier-on': {
    title: 'Run your air purifier now',
    why: 'Indoor air also fills with fine dust when outdoor air is {band}. Keep the purifier on, doors closed and the filter clean.',
  },
  'inhaler-plan': {
    title: 'Keep your reliever inhaler handy',
    why: '{band} air can trigger asthma and COPD symptoms. Follow your doctor\'s action plan and carry your reliever with you.',
  },
  'closed-windows': {
    title: 'Keep windows and doors closed',
    why: 'With {band} air outside, closing up keeps most fine dust out. Open only briefly when the air is cleanest.',
  },
  'pregnancy-care': {
    title: 'Limit time outdoors, use an N95 if you must go',
    why: 'Poor air is best avoided during pregnancy. Keep outings short and talk to your doctor if you are worried.',
  },
  'heart-care': {
    title: 'Avoid exertion outdoors',
    why: 'Fine particles can strain the heart. With {band} air, rest more and follow your doctor\'s advice.',
  },
  'go-out-today': {
    title: 'Best time outside today: {from} to {to}',
    why: 'This is the cleanest stretch in your preferred hours. Going then means breathing in less than at other times.',
  },
  'go-out-tomorrow': {
    title: 'Best time outside: tomorrow {from} to {to}',
    why: 'The rest of today is dirtier than tomorrow in your preferred hours. Plan outdoor activity for then.',
  },
  'cyclist-route': {
    title: 'Choose quieter lanes and avoid rush hour',
    why: 'Walking and cycling make you breathe deeper, so busy roads in {band} air raise your dose. Side streets, parks and off-peak hours help.',
  },
  'senior-care': {
    title: 'Keep outings short, ask family to run errands',
    why: 'Older adults are more sensitive to fine particles. Tell someone if you feel unwell.',
  },
  'diy-filter-box': {
    title: 'Build a simple filter box (Corsi-Rosenthal)',
    why: 'No purifier at home? A box fan with four MERV-13 filters taped into a cube cleans room air cheaply. It helps most in the room where you sleep.',
  },
  'commute-switch': {
    title: 'Try metro or bus for some trips',
    why: 'Fewer private vehicles means less pollution on your street. See the Greener choices page for what your switch saves.',
  },
  'no-burning': {
    title: 'Do not burn waste, leaves or incense today',
    why: 'With {band} air, extra smoke adds to what everyone breathes. Report open burning to your local authority.',
  },
  'reduce-exertion': {
    title: 'Keep outdoor activity light',
    why: 'At your caution level of {tier} of 5, prefer easy walks over runs or hard rides, and keep them short.',
  },
  'ventilate-cleanest': {
    title: 'Air the home between {from} and {to}',
    why: 'Outdoor air is fairly clean and this is its cleanest hour today. About 10 minutes of open windows clears cooking smells and stale air.',
  },
  'trend-worsening': {
    title: 'Do outdoor errands soon',
    why: 'Fine particles are expected to rise over the next hours.',
  },
  'ozone-morning': {
    title: 'Exercise early in the morning',
    why: 'Ozone is the main pollutant right now and it peaks in the afternoon sun. Mornings are usually lower.',
  },
  'kitchen-exhaust': {
    title: 'Use the kitchen exhaust while cooking',
    why: 'Cooking is a big source of indoor fine particles. Run the chimney or exhaust fan during cooking and for 10 minutes after.',
  },
  'wet-mop': {
    title: 'Mop with a damp cloth instead of sweeping',
    why: 'Dry sweeping lifts settled dust back into the air you breathe.',
  },
  'engine-off': {
    title: 'Switch the engine off when waiting',
    why: 'Idling vehicles release fine particles and nitrogen oxides right where people stand.',
  },
  'trend-improving': {
    title: 'Air should improve: delay outdoor tasks',
    why: 'Fine particles are expected to fall over the next hours. If you can wait, you will breathe less.',
  },
  'partial-data': {
    title: 'Some pollutant data is missing',
    why: 'The index may be understated because fewer than three pollutants were available.',
  },
  'all-clear': {
    title: 'Air is fine for you today',
    why: 'With {band} air (index {index}), outdoor plans are low risk. Enjoy a walk or a ride.',
  },
  'myth-plants': {
    title: 'Myth: house plants clean the air',
    why: 'At home scale plants add very little. Filtering, sealing gaps and airing at the right time matter far more.',
  },
};
