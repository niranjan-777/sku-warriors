export const ARENA_WIDTH = 1280;
export const ARENA_HEIGHT = 720;
export const GROUND_Y = 605;
export const GRAVITY = 2150;
export const ROUND_TIME_SECONDS = 99;

export const AUDIO_EVENTS = [
  { id: 'intro', label: 'Intro / Entry', hint: 'Played when the round starts' },
  { id: 'attack', label: 'Attack Shout', hint: 'Occasional shout on heavy hit' },
  { id: 'hit', label: 'Taking Damage', hint: 'Played when fighter gets hit' },
  { id: 'signature', label: 'Signature Move', hint: 'Played on signature attack' },
  { id: 'super', label: 'Super Move', hint: 'Dramatic dialogue during Super' },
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

export const BODY_BUILDS = [
  { id: 'athletic', label: 'Athletic Fighter' },
  { id: 'muscular', label: 'Muscular Brawler' },
  { id: 'heavy', label: 'Heavy Powerhouse' },
  { id: 'lean', label: 'Lean Speedster' },
];

export const FACE_SHAPES = [
  { id: 'chiseled', label: 'Chiseled Hero' },
  { id: 'angular', label: 'Sharp Angular' },
  { id: 'broad', label: 'Broad Strong Jaw' },
  { id: 'round', label: 'Classic Balanced' },
];

export const HAIR_STYLES = [
  { id: 'spiky', label: 'Arcade Spiky' },
  { id: 'fade', label: 'Modern Taper Fade' },
  { id: 'side_part', label: 'Classic Side Part' },
  { id: 'curly', label: 'Textured Curls' },
  { id: 'ponytail', label: 'Warrior Ponytail' },
  { id: 'bun', label: 'Top Knot / Bun' },
  { id: 'buzz', label: 'Military Buzz Cut' },
  { id: 'bald', label: 'Clean Shaven / Bald' },
];

export const FACIAL_HAIR_STYLES = [
  { id: 'none', label: 'Clean Shaven' },
  { id: 'stubble', label: 'Rugged Stubble' },
  { id: 'mustache', label: 'Desi Mustache' },
  { id: 'handlebar', label: 'Royal Handlebar Mustache' },
  { id: 'goatee', label: 'Sharp Goatee' },
  { id: 'full_beard', label: 'Full Boss Beard' },
];

export const OUTFIT_STYLES = [
  { id: 'varsity', label: '3D Varsity Jacket' },
  { id: 'hoodie', label: '3D Campus Hoodie' },
  { id: 'kurta', label: '3D Desi Kurta & Bandi Vest' },
  { id: 'armor', label: '3D Tech Coat & Vest' },
  { id: 'street', label: '3D Puffer Vest & Wraps' },
  { id: 'martial', label: '3D Master Gi & Belt' },
  { id: 'referee_stripes', label: '3D Pro Referee Striped Kit' },
  { id: 'faculty_safari', label: '3D Campus Safari / Blazer' },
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
  { id: 'none', label: 'Bare Knuckles / Gloves' },
  { id: 'cricket', label: '3D Cricket Bat' },
  { id: 'laptop', label: '3D Tactical Laptop' },
  { id: 'chappal', label: '3D Power Chappal' },
  { id: 'wrench', label: '3D Heavy Mech Wrench' },
  { id: 'book', label: '3D Hardbound Record Book' },
  { id: 'mic', label: '3D Stage Microphone' },
  { id: 'whistle', label: '3D Referee Whistle' },
  { id: 'red_card', label: '3D Penalty Red/Yellow Card' },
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
  { id: 'sparks', label: 'Floating Ember Sparks' },
  { id: 'leaves', label: 'Campus Leaves Breeze' },
  { id: 'rain', label: 'Dramatic Rain Streaks' },
  { id: 'neon_rain', label: 'Cyber Light Rain' },
  { id: 'petals', label: 'Celebration Confetti/Petals' },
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
