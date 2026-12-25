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

export const OUTFIT_STYLES = [
  { id: 'hoodie', label: 'Campus Hoodie' },
  { id: 'varsity', label: 'Varsity Jacket' },
  { id: 'kurta', label: 'Desi Kurta & Scarf' },
  { id: 'armor', label: 'Lab Coat / Tech Gear' },
  { id: 'street', label: 'Street Tee & Vest' },
  { id: 'martial', label: 'Fighter Gi / Sash' },
];

export const ACCESSORY_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'shades', label: 'Boss Shades' },
  { id: 'headband', label: 'Warrior Headband' },
  { id: 'cap', label: 'Backward Cap' },
  { id: 'headphones', label: 'Studio Headphones' },
  { id: 'crown', label: 'Campus Crown' },
  { id: 'specs', label: 'Coder Glasses' },
];

export const PROP_OPTIONS = [
  { id: 'none', label: 'Fists Only' },
  { id: 'chappal', label: 'Power Chappal' },
  { id: 'laptop', label: 'Tactical Laptop' },
  { id: 'book', label: 'Drafter / Record Book' },
  { id: 'cricket', label: 'Cricket Bat' },
  { id: 'wrench', label: 'Mech Wrench' },
  { id: 'mic', label: 'Stage Mic' },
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
