// House rule for every word on this site: say it the way you would to a child.
// One idea per line. If a line can go, it goes.

export const CHAPTERS = [
  { id: 'opening', label: 'Home', full: 'The Opening' },
  { id: 'naming', label: 'The Name', full: 'The Name' },
  { id: 'roots', label: 'The Roots', full: 'The Roots' },
  { id: 'context', label: 'Design Ethos', full: 'Design Ethos' },
  { id: 'purpose', label: 'Purpose', full: 'Purpose' },
  { id: 'positioning', label: 'Positioning', full: 'Positioning' },
  { id: 'mark', label: 'The Mark', full: 'The Mark' },
  { id: 'colour', label: 'Colour', full: 'Colour' },
  { id: 'typography', label: 'Type', full: 'Type' },
  { id: 'brand-world', label: 'Brand World', full: 'Brand World' },
  { id: 'close', label: 'Finale', full: 'Finale' },
];

export const STRATEGY_PILLARS = [
  {
    key: 'purpose',
    word: 'Purpose',
    question: 'Why are we here?',
    headline: 'To cook what this city has never tasted.',
    lead: 'A great dinner, without leaving town.',
  },
  {
    key: 'mission',
    word: 'Mission',
    question: 'What do we do every night?',
    headline: 'Cook on open fire. Serve with care.',
    lead: 'A small room, so every table is looked after.',
  },
  {
    key: 'vision',
    word: 'Vision',
    question: 'Where do we go next?',
    headline: 'From one city to the whole coast.',
    lead: 'Kakinada and Srikakulam come next.',
  },
];

export const HERO_QUESTIONS = [
  { id: 'A', tag: 'Any night', question: '“Where can we eat really well tonight?”', note: 'Here. Even on a Tuesday.' },
  { id: 'B', tag: 'The show', question: '“Where can we watch food being fired live?”', note: 'Here. The kitchen is open.' },
  { id: 'C', tag: 'The last course', question: '“Where do we go for dessert?”', note: 'Here. Dessert has its own room.' },
];

export const PERSONALITY_TRAITS = [
  { title: 'Confident', anti: 'Never loud', example: '“Doors open at 6:00 pm.”' },
  { title: 'Warm', anti: 'Never stiff', example: '“Good evening, welcome to Svanya.”' },
  { title: 'Generous', anti: 'Never pushy', example: '“Two starters are plenty. Save room for dessert.”' },
  { title: 'Clear', anti: 'Never vague', example: '“The biryani takes twenty-two minutes.”' },
];

export const MARK_PARTS = [
  {
    id: 'arc',
    num: '01',
    title: 'The Arc',
    maskFilter: [1, 0.14, 0.14],
    pin: { x: 24, y: 89, dir: 'br', label: 'One brushstroke' },
    copy: 'One stroke of a real brush.',
    rules: ['Use the supplied file.', 'Never fill it or outline it.'],
  },
  {
    id: 'opening',
    num: '02',
    title: 'The Opening',
    maskFilter: [1, 0.14, 0.14],
    pin: { x: 84, y: 26, dir: 'l', label: 'Left open' },
    copy: 'Left open for the guest to complete.',
    rules: ['Always at 2 o’clock.', 'Never rotate it.'],
  },
  {
    id: 'wordmark',
    num: '03',
    title: 'The Name',
    maskFilter: [0.2, 1, 0.16],
    pin: { x: 50, y: 38, dir: 'r', label: 'Spaced by hand' },
    copy: 'Our name, spaced by hand.',
    rules: ['Never retype it.', 'Below 120 px, use the arc or the name alone.'],
  },
  {
    id: 'descriptor',
    num: '04',
    title: 'The Descriptor',
    maskFilter: [0.2, 0.16, 1],
    pin: { x: 50, y: 58, dir: 'r', label: 'What we are' },
    copy: 'Three words that say what we are.',
    rules: ['Always sits with the name.', 'Never change the words.'],
  },
];

export const ROOM_SURFACES = [
  { img: './img/r-lobby.jpg', zoom: 2.35, focus: '8% 18%', tone: 'Black', hex: '#0B0B0B', room: 'Ribbed Wall' },
  { img: './img/r-sculpt.jpg', tone: 'Gold', hex: '#C9A227', room: 'Sculpture' },
  { img: './img/r-hall.jpg', tone: 'Bone', hex: '#ECE5D8', room: 'Plaster' },
  { img: './img/r-pdr.jpg', tone: 'Oxblood', hex: '#470204', room: 'Private Dining' },
  { img: './img/r-brass.jpg', tone: 'Bronze', hex: '#A8845A', room: 'Lobby Screens' },
  { img: './img/r-seat2.jpg', tone: 'Cognac', hex: '#8A5327', room: 'Leather' },
];

export const DESIGN_PHILOSOPHY_PILLARS = [
  { num: '01', title: 'The room was ready', body: 'Wood, gold, plaster, leather.' },
  { num: '02', title: 'We borrowed its feeling', body: 'Same colours. Same calm.' },
  { num: '03', title: 'Now it is everywhere', body: 'Door, menu, uniform, screen.' },
];

export const HANDSHAKE_BRIDGES = [
  {
    id: 'timber',
    label: 'Dark Wood',
    tones: ['Black'],
    surface: 'Dark ribbed wood',
    hex: '#0B0B0B',
    tactile: 'Black menus, mats and napkins.',
    digital: 'A pure black background.',
  },
  {
    id: 'gold',
    label: 'Gold',
    tones: ['Gold', 'Bronze'],
    surface: 'Gold screens and sculpture',
    hex: '#C9A227',
    tactile: 'Gold foil on cards and menus.',
    digital: 'Gold that shimmers.',
  },
  {
    id: 'limestone',
    label: 'Plaster & Linen',
    tones: ['Bone'],
    surface: 'Warm plaster and linen',
    hex: '#ECE5D8',
    tactile: 'Soft cotton paper.',
    digital: 'Warm white words.',
  },
  {
    id: 'lacquer',
    label: 'Red & Leather',
    tones: ['Oxblood', 'Cognac'],
    surface: 'Deep red walls, tan leather',
    hex: '#470204',
    tactile: 'Bar menus and leather trims.',
    digital: 'A little burgundy, for special things.',
  },
];

// Five approved brand tones, most used first: 50 / 20 / 15 / 10 / 5.
export const COLOUR_PROPORTIONS = [
  { id: 'black', rank: '01', name: 'Jet Black', short: 'Black', pct: 50, hex: '#000000', rgb: '0 · 0 · 0', desc: 'Half of everything we make.', rule: 'Never grey.', cls: 'k' },
  { id: 'forest', rank: '02', name: 'Forest Green', short: 'Forest', pct: 20, hex: '#0B2E20', rgb: '11 · 46 · 32', desc: 'Our second background.', rule: 'Only with gold or warm white.', cls: 'f' },
  { id: 'champagne', rank: '03', name: 'Champagne Gold', short: 'Champagne', pct: 15, hex: '#D4AF37', rgb: '212 · 175 · 55', desc: 'Logos and fine lines.', rule: 'Always metal, never flat paint.', cls: 'g' },
  { id: 'burgundy', rank: '04', name: 'Burgundy', short: 'Burgundy', pct: 10, hex: '#390517', rgb: '57 · 5 · 23', desc: 'The bar and private dining.', rule: 'Keep it rare.', cls: 'o' },
  { id: 'antique', rank: '05', name: 'Antique Gold', short: 'Antique', pct: 5, hex: '#3E3A1D', rgb: '62 · 58 · 29', desc: 'The shadow inside the gold.', rule: 'Just a touch.', cls: 'a' },
];

export const TYPE_ON_DARK = { name: 'Warm White', hex: '#ECE5D8' };

export const TYPE_ROLES = [
  { role: 'Headline', size: '48–120 pt', spec: 'The Seasons Light · −10' },
  { role: 'Subhead', size: '28–36 pt', spec: 'The Seasons Light · 0' },
  { role: 'Label', size: '8–10 pt', spec: 'Hanken Medium · +120' },
  { role: 'Voice Line', size: '20–28 pt', spec: 'The Seasons Italic · 1 max' },
  { role: 'Body', size: '9–11 pt', spec: 'Hanken Regular · 160%' },
  { role: 'Detail', size: '9–10 pt', spec: 'Hanken Medium · tabular' },
];

export const DRIFT_TEST_ITEMS = [
  { id: 'dt-1', area: 'Logo', check: 'Is the arc open, upright and uncrowded?' },
  { id: 'dt-2', area: 'Colour', check: 'Is it mostly black?' },
  { id: 'dt-3', area: 'Type', check: 'Are we using only our two typefaces?' },
  { id: 'dt-4', area: 'Voice', check: 'Do we sound like a good host?' },
  { id: 'dt-5', area: 'Light', check: 'Does the room glow warm?' },
  { id: 'dt-6', area: 'Uniform', check: 'Is everyone in the band collar?' },
];
