export const CHAPTERS = [
  { id: 'opening', num: '00', roman: '', label: 'Opening', full: 'Opening' },
  { id: 'strategy', num: '01', roman: 'I', label: 'Strategy', full: 'Brand Soul & Strategy' },
  { id: 'mark', num: '02', roman: 'II', label: 'The Mark', full: 'Anatomy & 3D Lustre' },
  { id: 'context', num: '03', roman: 'III', label: 'Context', full: 'The Room & Entrance' },
  { id: 'colour', num: '04', roman: 'IV', label: 'Colour', full: 'Colour Architecture' },
  { id: 'typography', num: '05', roman: 'V', label: 'Type', full: 'Kinetic Typography' },
  { id: 'collateral', num: '06', roman: 'VI', label: 'Collateral', full: 'Patterns & 7 Pieces' },
  { id: 'uniforms', num: '07', roman: 'VII', label: 'Uniforms', full: 'Uniforms & Menus' },
  { id: 'close', num: '08', roman: 'VIII', label: 'Stewardship', full: 'Drift Test & Close' },
];

export const STRATEGY_PILLARS = [
  {
    key: 'purpose',
    eyebrow: 'Purpose — Why We Exist',
    headline: 'To give Vizianagaram a table of its own, cooked with the care of a house that has kept its word for twenty years.',
    body: 'Hotel SVN Lake Palace has fed the city since 2007. Svanya turns that trust into a name people choose, not a room they end up in.',
  },
  {
    key: 'mission',
    eyebrow: 'Mission — What We Do Daily',
    headline: 'Cook modern Indian food in the open, serve every kind of table in one warm room, and end each meal on something sweet.',
    body: 'Eighty-odd covers. A live kitchen and a small bar. Lunch for colleagues and kitty parties; dinner for families and friends.',
  },
  {
    key: 'vision',
    eyebrow: 'Vision — Where It Goes',
    headline: 'A Svanya in every city the group opens in across Andhra Pradesh, each as trusted as the first.',
    body: 'Built to repeat: Kakinada, Srikakulam and beyond. The system in this identity is what travels.',
  },
];

export const HERO_QUESTIONS = [
  {
    id: 'A',
    tag: 'A · Recommended — Food & Trust',
    question: '“Where can we eat really well tonight?”',
    note: 'Anchors Svanya as the city’s default answer for a proper meal out without needing an occasion.',
  },
  {
    id: 'B',
    tag: 'B · The Live Kitchen',
    question: '“Where can we watch our food being made?”',
    note: 'Centres the open-fire theatricality and transparency of the kitchen inside the room.',
  },
  {
    id: 'C',
    tag: 'C · The Last Course',
    question: '“Where do we go for dessert?”',
    note: 'Claims the final course — a whitespace no competitor in Vizianagaram currently owns.',
  },
];

export const PERSONALITY_TRAITS = [
  {
    title: 'Assured',
    anti: 'Not showy',
    desc: 'Twenty years of kitchen trust. We don’t need to raise our voice.',
    rule: 'Few words. Say it once. If a line can lose a word, it loses it.',
  },
  {
    title: 'Warm',
    anti: 'Not familiar',
    desc: 'Low light, a kind welcome, a mint at the table. Polite, never chummy.',
    rule: 'Name the thing. The ingredient, the fire, the place — never an adjective in its place.',
  },
  {
    title: 'Generous',
    anti: 'Not excessive',
    desc: 'Enough on the table, a course you didn’t expect. Abundance without waste.',
    rule: 'Speak as hosts. “We” is the kitchen, “you” is the guest. Never “Svanya Restaurant”.',
  },
  {
    title: 'Exact',
    anti: 'Not fussy',
    desc: 'The same dish, the same way, every night. Precision you taste, not see.',
    rule: 'Low light. No exclamation marks, no emoji, no shouting capitals. Spaced capitals for labels only.',
  },
];

export const MARK_PARTS = [
  {
    id: 'arc',
    num: '01',
    title: 'The Arc',
    subtitle: 'One stroke',
    maskFilter: [1, 0.14, 0.14],
    pin: { x: 18, y: 80, dir: 'r', label: 'One loaded brush pass' },
    copy: 'One pass of a loaded brush: heavy where it starts, dry and thinning where it ends. That unevenness is the evidence of a hand, so every copy of the mark carries it.',
    rules: [
      'Place the supplied artwork file, every time.',
      'Keep it upright, unfilled and unoutlined, exactly as drawn.',
      'Let it stay irregular; a perfect circle is a different mark.',
      'When it is too small to show its texture, stop at the minimum size.',
    ],
  },
  {
    id: 'opening',
    num: '02',
    title: 'The Opening',
    subtitle: 'The gap',
    maskFilter: [1, 0.14, 0.14],
    pin: { x: 84, y: 26, dir: 'l', label: 'Left open at 2 o’clock' },
    copy: 'The stroke ends before it meets itself, leaving a gap at the upper right. The gap is part of the drawing, not a flaw in it: the circle is left open.',
    rules: [
      'Keep the gap at the upper right; the mark is never rotated.',
      'Leave it open, with nothing bridging it.',
      'Keep the space inside it empty.',
    ],
  },
  {
    id: 'wordmark',
    num: '03',
    title: 'The Wordmark',
    subtitle: 'The name',
    maskFilter: [0.2, 1, 0.16],
    pin: { x: 50, y: 38, dir: 'r', label: 'The Seasons Light · hand-kerned' },
    copy: 'The name is drawn from The Seasons Light, then spaced letter by letter until it sits evenly inside the arc. Typing it again, even in the same font, loses that spacing.',
    rules: [
      'Place the artwork; the name is never retyped.',
      'Keep its proportions and finish exactly as supplied.',
      'In the primary lockup, keep it centred in the arc.',
    ],
  },
  {
    id: 'descriptor',
    num: '04',
    title: 'The Descriptor',
    subtitle: 'The line',
    maskFilter: [0.2, 0.16, 1],
    pin: { x: 50, y: 58, dir: 'r', label: 'Modern Indian Kitchen' },
    copy: 'Three words for the guest who has never heard of Svanya, saying what kind of place this is before they step inside. It sits under the name and travels with it.',
    rules: [
      'Run it with the name, never on its own.',
      'Keep the wording exactly; it is not a place for a slogan.',
      'Below its minimum size, drop it and use the wordmark alone.',
    ],
  },
];

export const ROOM_SURFACES = [
  { img: './img/r-lobby.jpg', tone: 'Black', hex: '#0B0B0B', room: 'Lobby screens', note: 'Fluted charcoal-black timber and shadow reveals.' },
  { img: './img/r-sculpt.jpg', tone: 'Gold', hex: '#C9A227', room: 'Sculpture & lit lattice', note: 'Hand-patinated brass focal installation.' },
  { img: './img/r-hall.jpg', tone: 'Bone', hex: '#ECE5D8', room: 'Hall walls & linen', note: 'Warm plaster walls and table napery.' },
  { img: './img/r-pdr.jpg', tone: 'Oxblood', hex: '#470204', room: 'Private dining room', note: 'Deep lacquered wine-red private enclosure.' },
  { img: './img/r-brass.jpg', tone: 'Brass', hex: '#A8845A', room: 'Lattice wall & table bases', note: 'Architectural fretwork screens in warm bronze-brass.' },
  { img: './img/r-seat2.jpg', tone: 'Cognac', hex: '#8A5327', room: 'Leather seating', note: 'Saddle-stitched cognac banquette upholstery.' },
];

export const COLOUR_PROPORTIONS = [
  { id: 'black', name: 'Black', pct: 70, pantone: 'Pantone 6 C', hex: '#0B0B0B', rgb: '11 · 11 · 11', cmyk: '40 · 30 · 30 · 100', role: 'Grounds, boards, screens, uniforms', desc: 'Dyed-through black board, the ground for almost everything.', cls: 'k' },
  { id: 'bone', name: 'Bone', pct: 15, pantone: 'Warm Gray 1 C', hex: '#ECE5D8', rgb: '236 · 229 · 216', cmyk: '6 · 8 · 14 · 0', role: 'Paper, linen, text', desc: 'Unbleached paper warmth and legible low-light copy.', cls: 'b' },
  { id: 'gold', name: 'Gold', pct: 10, pantone: 'Pantone 871 C Metallic', hex: '#C9A227', rgb: '201 · 162 · 39', cmyk: 'No build; print Bone', role: 'The mark, rules, hardware', desc: 'Foil, metallic ink or brushed brass. Never flat yellow.', cls: 'g' },
  { id: 'oxblood', name: 'Oxblood', pct: 5, pantone: 'Pantone 490 C', hex: '#470204', rgb: '71 · 2 · 4', cmyk: '30 · 100 · 95 · 60', role: 'Rare accents, private dining', desc: 'Used sparingly for seals, reserve notes and private dining.', cls: 'o' },
];

export const SECONDARY_COLOURS = [
  { name: 'Brass', pantone: 'Pantone 7562 C', hex: '#A8845A', rgb: '168 · 132 · 90', cmyk: '30 · 45 · 70 · 10', surface: './img/r-brass.jpg', note: 'Lattice wall and table bases' },
  { name: 'Cognac', pantone: 'Pantone 7568 C', hex: '#8A5327', rgb: '138 · 83 · 39', cmyk: '30 · 65 · 95 · 30', surface: './img/r-seat2.jpg', note: 'Banquette leather and bar aprons' },
];

export const TYPE_ROLES = [
  { num: '01', role: 'Headline', size: '48–120 pt', spec: 'The Seasons Light · tracking −10', sample: 'Welcome to Svanya', cls: 'headline' },
  { num: '02', role: 'Subhead', size: '28–36 pt', spec: 'The Seasons Light · tracking 0', sample: 'The Dining Room', cls: 'subhead' },
  { num: '03', role: 'Label', size: '8–10 pt', spec: 'Hanken Medium · caps +120', sample: 'RESERVATIONS · PRIVATE DINING', cls: 'label' },
  { num: '04', role: 'Voice Line', size: '20–28 pt', spec: 'The Seasons Light Italic · once per surface', sample: 'An evening at the table.', cls: 'voice' },
  { num: '05', role: 'Body', size: '9–11 pt', spec: 'Hanken Regular · leading 160%', sample: 'Body text is set in Hanken Grotesk Regular at nine to eleven points with generous leading, so a menu reads easily at the table.', cls: 'body-sample' },
  { num: '06', role: 'Detail', size: '9–10 pt', spec: 'Hanken Medium · tabular numbers', sample: 'Table 12 · 4 Guests · ₹2,650 · 20:30', cls: 'detail' },
];

export const COLLATERAL_PIECES = [
  {
    id: 'table-mats',
    num: '01',
    name: 'Table Mats',
    spec: '450 × 300 mm · PU leather',
    note: 'First tactile surface beneath the guest’s charger plate.',
    options: [
      { code: 'A', title: 'Halo Ring', desc: 'A full ring centred under the plate.', img: './img/c-mat-a.jpg' },
      { code: 'B', title: 'Gilt Border', desc: 'A fine gold border inset from the edge.', img: './img/c-mat-b.jpg' },
      { code: 'C', title: 'Partial Arc', desc: 'The arc cropped across one corner.', img: './img/c-mat-c.jpg' },
    ],
  },
  {
    id: 'napkins',
    num: '02',
    name: 'Napkins',
    spec: 'Black linen · ring as listed',
    note: 'Heavyweight black linen paired with bespoke brass or leather rings.',
    options: [
      { code: 'A', title: 'Arc Corner', desc: 'Embroidered arc; polished brass ring.', img: './img/c-nap-a.jpg' },
      { code: 'B', title: 'Fretwork Border', desc: 'P01 border; leather ring.', img: './img/c-nap-b.jpg' },
      { code: 'C', title: 'Lattice Ring', desc: 'Plain linen; pierced brass lattice ring.', img: './img/c-nap-c.jpg' },
    ],
  },
  {
    id: 'coasters',
    num: '03',
    name: 'Coasters',
    spec: 'Ø 100 mm round or 100 mm square',
    note: 'Weighted bar coasters engineered to frame the glassware.',
    options: [
      { code: 'A', title: 'Arc Edge', desc: 'The arc following the rim.', img: './img/c-coa-a.jpg' },
      { code: 'B', title: 'Fretwork Square', desc: 'A square P01 repeat in gold foil.', img: './img/c-coa-b.jpg' },
      { code: 'C', title: 'Lattice Medallion', desc: 'Brushed brass lattice medallion.', img: './img/c-coa-c.jpg' },
    ],
  },
  {
    id: 'butter-paper',
    num: '04',
    name: 'Butter Paper',
    spec: '350 × 350 mm · greaseproof',
    note: 'Liner sheets for tandoor breads, small plates and takeaway boxes.',
    options: [
      { code: 'A', title: 'Fretwork All-Over', desc: 'P01 in Black 6 C, 20 mm repeat.', img: './img/c-bp-1.jpg' },
      { code: 'B', title: 'Gold Circle Lattice', desc: 'P02 in 871 C, 40 mm repeat.', img: './img/c-bp-2.jpg' },
      { code: 'C', title: 'Framed Liner', desc: 'Plain centre inside a 50 mm band.', img: './img/c-bp-3.jpg' },
    ],
  },
  {
    id: 'bill-jackets',
    num: '05',
    name: 'Bill Jackets',
    spec: '120 × 250 mm closed',
    note: 'The closing gesture at the table before the mint arrives.',
    options: [
      { code: 'A', title: 'Arc Sweep', desc: 'The arc sweeping across the front.', img: './img/c-bill-a.jpg' },
      { code: 'B', title: 'Fretwork Spine', desc: 'A 24 mm P01 band along the spine.', img: './img/c-bill-b.jpg' },
      { code: 'C', title: 'Blind Lattice', desc: 'An 80 mm lattice, debossed without colour.', img: './img/c-bill-c.jpg' },
    ],
  },
  {
    id: 'name-tags',
    num: '06',
    name: 'Name Tags',
    spec: '75 × 25 mm · magnetic back',
    note: 'Worn by every front of house role, on the left chest.',
    options: [
      { code: 'A', title: 'Arc Sweep', desc: 'Black anodised aluminium, 2 mm radius corners, gold foil 871 C.', img: './img/c-tag-a.jpg' },
      { code: 'B', title: 'Brass Engraved', desc: 'Solid brass with the name engraved.', img: './img/c-tag-b.jpg' },
      { code: 'C', title: 'Lattice End', desc: 'Black tag with a 19 mm lattice end panel.', img: './img/c-tag-c.jpg' },
    ],
  },
  {
    id: 'takeaway',
    num: '07',
    name: 'Takeaway',
    spec: 'Black bag · gold foil',
    note: 'The brand leaving the dining room and walking into the city.',
    options: [
      { code: 'A', title: 'Partial Arc', desc: 'The arc cropped across the front.', img: './img/c-pk-a.jpg' },
      { code: 'B', title: 'Side Gussets', desc: 'Plain front; pattern on the gussets.', img: './img/c-pk-b.jpg' },
      { code: 'C', title: 'Front & Back', desc: 'The mark printed on both faces.', img: './img/c-pk-c.jpg' },
    ],
  },
];

export const PRINT_FINISHES = [
  { tag: 'Foil', title: 'Gold foil on black board', img: './img/b-foil.jpg', note: 'Hot-stamped 871 C metallic leaf over dyed-through black stock.' },
  { tag: 'Emboss', title: 'Foil with a raised emboss', img: './img/b-emboss.jpg', note: 'Sculpted brass die lifting the brush texture off heavier board.' },
  { tag: 'Screen', title: 'Metallic gold on black', img: './img/b-logo.jpg', note: 'Digital lustre simulation preserving irregular brush dry-edges.' },
  { tag: 'Table', title: 'Foil on the table setting', img: './img/b-table.jpg', note: 'Consistent sheen across mats, menus, and presentation jackets.' },
];

export const UNIFORM_ROLES = {
  foh: {
    groupImg: './img/u-foh.jpg',
    label: 'Front of House',
    rules: [
      'One band collar across every role.',
      'Gold appears only at the mark and the hardware buttons.',
      'Gold piping reserved strictly for the Server.',
      'Cognac bar-cut bib apron distinguishes the Bartender.',
    ],
    roles: [
      { name: "Maître d'", detail: 'Band collar jacket', men: './img/u-foh01.jpg', women: './img/u-w-foh01.jpg' },
      { name: 'Floor Manager', detail: 'Band collar jacket', men: './img/u-foh02.jpg', women: './img/u-w-foh02.jpg' },
      { name: 'Server', detail: 'Gold piping · piped waist apron', men: './img/u-foh06.jpg', women: './img/u-w-foh06.jpg' },
      { name: 'Bartender', detail: 'Cognac bar-cut bib apron', men: './img/u-foh05.jpg', women: './img/u-w-foh05.jpg' },
    ],
  },
  boh: {
    groupImg: './img/u-boh.jpg',
    label: 'Back of House',
    rules: [
      'Shared band collar keeps live-kitchen brigade unified with the room.',
      'Double-breasted black chef jackets for Executive & Sous Chefs.',
      'Black bar-cut bib aprons for Commis and Kitchen Stewards.',
    ],
    roles: [
      { name: 'Executive Chef', detail: "Band collar chef's jacket", men: './img/u-boh01.jpg', women: './img/u-w-boh01.jpg' },
      { name: 'Sous Chef', detail: "Band collar chef's jacket", men: './img/u-boh02.jpg', women: './img/u-w-boh02.jpg' },
      { name: 'Commis', detail: 'Black bar-cut bib apron', men: './img/u-boh06.jpg', women: './img/u-w-boh06.jpg' },
      { name: 'Kitchen Steward', detail: 'Black bar-cut bib apron', men: './img/u-boh07.jpg', women: './img/u-w-boh07.jpg' },
    ],
  },
};

export const MENU_SHOWCASE = [
  { id: 'food-01', kind: 'Food Book', title: 'Cover & Opening', img: './menu/Food---01.png', note: 'Final Food Menu cover and culinary introduction.' },
  { id: 'food-02', kind: 'Food Book', title: 'Small Plates & Live Grill', img: './menu/Food---02.png', note: 'Hanken Grotesk tabular pricing paired with The Seasons section heads.' },
  { id: 'bar-01', kind: 'Beverage Book', title: 'Bar Cover & Signatures', img: './menu/Bar---01.png', note: 'Deep obsidian grounds calibrated for low-light bar readability.' },
  { id: 'bar-02', kind: 'Beverage Book', title: 'Craft Cocktails & Spirits', img: './menu/Bar---02.png', note: 'Structured cocktail taxonomy and classic spirits ledger.' },
  { id: 'dir-story', kind: 'Direction Study', title: 'D1 · Story Spread', img: './img/m-d1-story.jpg', note: 'Editorial narrative spread exploration.' },
  { id: 'dir-dum', kind: 'Direction Study', title: 'D4 · Dum & Craft Study', img: './img/m-d4-dum.jpg', note: 'Textural dish framing with minimal gold hairline rules.' },
];

export const DRIFT_TEST_ITEMS = [
  { id: 'dt-1', area: 'Mark Integrity', check: 'Every physical and digital placement uses the unrotated, open-gap artwork with 1x clear space.' },
  { id: 'dt-2', area: 'Colour Discipline', check: 'Black leads (~70%) across surfaces; gold appears only as foil, brass or digital lustre — never flat yellow.' },
  { id: 'dt-3', area: 'Typography Order', check: 'The Seasons handles display; Hanken Grotesk handles menus & ₹ prices; one italic voice line maximum per surface.' },
  { id: 'dt-4', area: 'Voice & Host Tone', check: 'Copy remains quiet, specific, and host-led — zero exclamation marks, zero shouting capitals, zero discount clutter.' },
  { id: 'dt-5', area: 'Lighting & Finish', check: 'Entrance sign 3000K halo glow and table finishes match brushed brass warmth without harsh cold glare.' },
  { id: 'dt-6', area: 'Uniform Consistency', check: 'Band collar worn cleanly across FOH and BOH; gold piping stays exclusive to servers.' },
];
