export const ARENA_WIDTH = 1280;
export const ARENA_HEIGHT = 720;
export const GROUND_Y = 605;
export const GRAVITY = 2150;
export const ROUND_TIME_SECONDS = 99;

export const AUDIO_EVENTS = [
  { id: 'intro', label: 'Intro / Entry', hint: 'Played when the round starts' },
  { id: 'attack', label: 'Attack Shout', hint: 'Occasional shout on heavy hit' },
  { id: 'hit', label: 'Taking Damage', hint: 'Played when fighter gets hit' },
  { id: 'signature', label: 'Signature Skill', hint: 'Played on electrical / signature skill' },
  { id: 'super', label: 'Super Move', hint: 'Dramatic Anantapur slang during Super' },
  { id: 'win', label: 'Victory / KO Win', hint: 'Played when winning a round' },
  { id: 'loss', label: 'Defeat / KO Loss', hint: 'Played when knocked out' },
];

export const REFEREE_AUDIO_EVENTS = [
  { id: 'round_start', label: 'Round Announce', hint: 'Spoken when announcing the round' },
  { id: 'fight_call', label: 'Fight! Signal', hint: 'Spoken when chopping arm to start fight' },
  { id: 'super_react', label: 'Super Reaction', hint: 'Spoken in awe when a Super Move triggers' },
  { id: 'ko_call', label: 'K.O. Whistle / Call', hint: 'Spoken immediately on Knockout' },
  { id: 'winner_call', label: 'Winner Declaration', hint: 'Spoken when pointing to the winner' },
];

export const GENDERS = [
  { id: 'male', label: 'Male 3D Rig' },
  { id: 'female', label: 'Female 3D Rig (Indian Cultural / School)' },
];

export const BODY_BUILDS = [
  { id: 'athletic', label: 'Athletic Fighter' },
  { id: 'muscular', label: 'Muscular Brawler' },
  { id: 'heavy', label: 'Heavy Powerhouse' },
  { id: 'lean', label: 'Graceful / Lean Speedster' },
];

export const FACE_SHAPES = [
  { id: 'chiseled', label: 'Chiseled Hero' },
  { id: 'angular', label: 'Sharp Angular' },
  { id: 'broad', label: 'Broad Strong Jaw' },
  { id: 'round', label: 'Soft / Classic Balanced' },
];

export const HAIR_STYLES = [
  { id: 'spiky', label: 'Arcade Spiky' },
  { id: 'fade', label: 'Modern Taper Fade' },
  { id: 'side_part', label: 'Classic Side Part' },
  { id: 'curly', label: 'Textured Curls' },
  { id: 'twin_braids_ribbons', label: 'Indian School Twin Braids + Ribbons' },
  { id: 'long_plait_gajra', label: 'South Indian Long Jada + Mallepuvvu Gajra' },
  { id: 'saree_bun_gajra', label: 'Traditional Bun + Jasmine Gajra' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'bun', label: 'Warrior Top Knot' },
  { id: 'buzz', label: 'Buzz Cut' },
  { id: 'bald', label: 'Clean Bald' },
];

export const FACIAL_HAIR_STYLES = [
  { id: 'none', label: 'None / Clean' },
  { id: 'stubble', label: 'Rugged Stubble' },
  { id: 'mustache', label: 'Desi Mustache' },
  { id: 'handlebar', label: 'Rayalaseema Handlebar Mustache' },
  { id: 'goatee', label: 'Sharp Goatee' },
  { id: 'full_beard', label: 'Full Boss Beard' },
];

export const OUTFIT_STYLES = [
  { id: 'chudidar_dupatta', label: '3D Chudidar / Salwar Kameez + Dupatta' },
  { id: 'school_uniform', label: '3D Indian School Uniform + Pinned Dupatta & ID' },
  { id: 'half_saree', label: '3D Rayalaseema Half-Saree (Langa Voni / Pattu)' },
  { id: 'traditional_saree', label: '3D Traditional Indian Silk Saree' },
  { id: 'kurta', label: '3D Desi Kurta & Bandi Vest' },
  { id: 'varsity', label: '3D Campus Varsity Jacket' },
  { id: 'hoodie', label: '3D Campus Hoodie' },
  { id: 'armor', label: '3D EEE Lab Coat & Tech Gear' },
  { id: 'street', label: '3D Lineman Utility Vest & Wraps' },
  { id: 'martial', label: '3D Master Gi & Belt' },
  { id: 'referee_stripes', label: '3D Pro Referee Striped Kit' },
  { id: 'faculty_safari', label: '3D Faculty Safari / Blazer' },
];

export const ACCESSORY_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'shades', label: '3D Aviator Boss Shades' },
  { id: 'specs', label: '3D Rim Glasses' },
  { id: 'headband', label: '3D Warrior Headband' },
  { id: 'cap', label: '3D Street Cap' },
  { id: 'headphones', label: '3D Studio Headphones' },
  { id: 'crown', label: '3D Champion Crown' },
];

export const PROP_OPTIONS = [
  { id: 'screwdriver', label: '⚡ 3D Line Tester / Screwdriver (440V Neon)' },
  { id: 'pliers', label: '⚡ 3D Insulated Pliers ("Piller" / Wire Cutter)' },
  { id: 'multimeter', label: '⚡ 3D Digital Multimeter & Probes' },
  { id: 'soldering_iron', label: '⚡ 3D Hot Soldering Iron' },
  { id: 'copper_coil', label: '⚡ 3D High-Tension Copper Wire Coil' },
  { id: 'cricket', label: '3D Cricket Bat' },
  { id: 'laptop', label: '3D Tactical Laptop' },
  { id: 'chappal', label: '3D Power Chappal' },
  { id: 'wrench', label: '3D Heavy Mech Wrench' },
  { id: 'book', label: '3D School / Lab Record Book' },
  { id: 'mic', label: '3D Stage Microphone' },
  { id: 'whistle', label: '3D Referee Whistle' },
  { id: 'red_card', label: '3D Penalty Red Card' },
  { id: 'none', label: 'Bare Hands / Bangles' },
];

export const THEME_FILTERS = [
  { id: 'anime', label: 'Anime / Cel-Shaded', desc: 'Crisp vivid contrast, warm glow & inked mood' },
  { id: 'neon', label: 'Cyberpunk Neon', desc: 'Synthwave cyan/magenta tint & glowing lights' },
  { id: 'sunset', label: 'Anantapur Sunset', desc: 'Golden hour orange-violet dramatic sky wash' },
  { id: 'retro', label: 'Desi Retro Poster', desc: 'Vintage cinema warm sepia-gold punch' },
  { id: 'comic', label: 'Comic Halftone', desc: 'High-contrast graphic novel dots & bold shadow' },
  { id: 'dusk', label: 'Dramatic Dusk Storm', desc: 'Deep twilight blue-crimson boss fight vibe' },
  { id: 'natural', label: 'Enhanced Photo', desc: 'Clean brightness/contrast boost + animations' },
];

export const WEATHER_OPTIONS = [
  { id: 'sunbeams', label: 'Golden Sunbeams & Dust' },
  { id: 'sparks', label: 'Electric & Ember Sparks' },
  { id: 'leaves', label: 'Neem Leaves Breeze' },
  { id: 'rain', label: 'Monsoon Rain Streaks' },
  { id: 'neon_rain', label: 'High-Voltage Cyber Rain' },
  { id: 'petals', label: 'Fest Marigold Petals' },
];

export const SUPER_STYLES = [
  {
    id: 'style-default',
    name: 'Classic Campus Aura',
    cost: 0,
    desc: 'Signature character aura & balanced super power.',
    primaryOverride: null,
    secondaryOverride: null,
    dmgMult: 1.0,
    meterMult: 1.0,
  },
  {
    id: 'style-440v',
    name: '440V High-Tension Arc',
    cost: 150,
    desc: '+20% faster Super Meter charge & blinding electric cyan-blue voltage arcs!',
    primaryOverride: '#00f5d4',
    secondaryOverride: '#38bdf8',
    dmgMult: 1.05,
    meterMult: 1.2,
  },
  {
    id: 'style-rayalaseema-agni',
    name: 'Anantapur Solar Agni',
    cost: 300,
    desc: '+15% Super Move damage & blazing Rayalaseema golden-crimson solar flare!',
    primaryOverride: '#ff4d00',
    secondaryOverride: '#ffb703',
    dmgMult: 1.15,
    meterMult: 1.05,
  },
  {
    id: 'style-short-circuit',
    name: 'Substation Overload',
    cost: 450,
    desc: '+12% damage, +15% meter gain & violet-magenta plasma shockwaves!',
    primaryOverride: '#f72585',
    secondaryOverride: '#7209b7',
    dmgMult: 1.12,
    meterMult: 1.15,
  },
];

export const DAILY_CHALLENGES = [
  {
    id: 'mudda-440v',
    badge: 'నేటి సవాల్ • TODAY’S MUDDA',
    title: '440V Transformer Overload!',
    teluguTitle: '440 వోల్టుల కరెంట్ షాక్ సవాల్!',
    desc: 'Both fighters start at 100% Super Meter inside the EEE Transformer Yard with 1.35x Electrical Skill damage!',
    themeId: 'eee-transformer-yard',
    opponentId: 'eee-lineman',
    aiDifficulty: 'hard',
    rewardCoins: 180,
    modifiers: { startMeter: 100, specialDamageMult: 1.35, hpMult: 1.0, roundTime: 75 },
  },
  {
    id: 'mudda-school-bell',
    badge: 'నేటి సవాల్ • SCHOOL RUSH',
    title: 'ZP High School Bell Blitz!',
    teluguTitle: 'స్కూల్ బెల్ మోగేలోపు గెలువు!',
    desc: '45-second turbo bell countdown in the Raw Indian ZP High School Courtyard! Fast cooldowns!',
    themeId: 'zp-indian-school',
    opponentId: 'school-topper',
    aiDifficulty: 'medium',
    rewardCoins: 150,
    modifiers: { startMeter: 50, specialDamageMult: 1.15, hpMult: 0.9, roundTime: 45 },
  },
  {
    id: 'mudda-viva-sudden',
    badge: 'నేటి సవాల్ • VIVA SUDDEN DEATH',
    title: 'External Lab Viva Sudden Death!',
    teluguTitle: 'వైవా సడన్ డెత్ — ఒక్క తప్పు చేస్తే ఫెయిల్!',
    desc: 'Both warriors start at 45% HP in SKUCET B-Block! High tension, massive knockback!',
    themeId: 'skucet-b-block',
    opponentId: 'eee-spark-girl',
    aiDifficulty: 'hard',
    rewardCoins: 220,
    modifiers: { startMeter: 60, specialDamageMult: 1.25, hpMult: 0.45, roundTime: 60 },
  },
];

export const ANANTAPUR_TAUNTS = [
  { key: 'Digit1', label: '1 • ఏందబ్బా!', text: 'ఏందబ్బా నీ కథ? పక్కకి తప్పుకో!' },
  { key: 'Digit2', label: '2 • కరెంట్ షాక్!', text: 'టెస్టర్ పెడితే ఫ్యూజులు ఎగిరిపోతాయ్ సామీ!' },
  { key: 'Digit3', label: '3 • తగ్గేదే లే!', text: 'అనంతపురం బిడ్డ ఈడ... అట్టా ఇట్టా ఉండదు!' },
  { key: 'Digit4', label: '4 • రారా చూద్దాం!', text: 'రా సామీ చూసుకుందాం, ఒక్క దెబ్బకే అవుట్!' },
];

export const CAMPUS_RANKS = [
  { minXp: 0, title: 'ZP School Kid', icon: '🎒' },
  { minXp: 150, title: 'Campus Fresher', icon: '⚡' },
  { minXp: 400, title: 'Corridor Rebel', icon: '🔧' },
  { minXp: 800, title: 'EEE Lab Topper', icon: '🔌' },
  { minXp: 1400, title: 'SKUCET Block Don', icon: '👑' },
  { minXp: 2200, title: 'Rayalaseema Legend', icon: '🏆' },
];

export const DEFAULT_CONTROLS_P1 = {
  left: 'KeyA',
  right: 'KeyD',
  up: 'KeyW',
  down: 'KeyS',
  light: 'KeyF',
  heavy: 'KeyG',
  signature: 'KeyH',
  super: 'KeyJ',
  block: 'KeyE',
};

export const DEFAULT_CONTROLS_P2 = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  light: 'KeyK',
  heavy: 'KeyL',
  signature: 'Semicolon',
  super: 'Quote',
  block: 'ShiftRight',
};

export const EMPTY_INPUT = () => ({
  left: false,
  right: false,
  up: false,
  down: false,
  light: false,
  heavy: false,
  signature: false,
  super: false,
  block: false,
});
