export const CHAPTERS = [
  { id: 'opening', label: 'Home', full: 'The Opening' },
  { id: 'naming', label: 'The Name', full: 'Pronunciation & Philosophy' },
  { id: 'roots', label: 'The Roots', full: 'Coining · Hotel SVN Lake Palace' },
  { id: 'purpose', label: 'Purpose', full: 'Purpose, Mission & Vision' },
  { id: 'positioning', label: 'Positioning', full: 'Market Position' },
  { id: 'mark', label: 'The Mark', full: 'The Open Mark' },
  { id: 'context', label: 'The Room', full: 'Materials & Entrance' },
  { id: 'colour', label: 'Colour', full: 'Colour System' },
  { id: 'typography', label: 'Type', full: 'Typography' },
  { id: 'collateral', label: 'Collateral', full: 'Patterns & Collateral' },
  { id: 'uniforms', label: 'Uniforms', full: 'Uniforms & Menus' },
  { id: 'brand-world', label: 'Brand World', full: 'The Svanya Brand World' },
  { id: 'close', label: 'Stewardship', full: 'The Drift Test' },
];

export const STRATEGY_PILLARS = [
  {
    key: 'purpose',
    word: 'PURPOSE',
    movement: 'Movement I · Adagio',
    eyebrow: 'Purpose — Why We Exist',
    headline: 'Serve Vizianagaram dishes it has never tasted before — and lead the city’s shift.',
    lead: 'Grounded in twenty years of Hotel SVN Lake Palace trust (est. 2007), Svanya exists to introduce flavours, fire methods, and plates never before served in Vizianagaram — shifting what a hometown table can aspire to.',
    elaboration: 'For decades, guests saved ambitious dining for trips out of town. Svanya opens its doors as the city’s culinary vanguard: familiar warmth in hospitality paired with inventive modern Indian plates, smoke reductions, and ingredient pairings being plated in Vizianagaram for the very first time.',
    measures: ['First-In-City Dishes', '20-Year SVN Trust (Est. 2007)', 'Leading Cultural Shift'],
  },
  {
    key: 'mission',
    word: 'MISSION',
    movement: 'Movement II · Andante',
    eyebrow: 'Mission — How We Serve Daily',
    headline: 'Fire unfamiliar flavours cleanly. Pace every table with care. Finish unforgettable.',
    lead: 'Calibrated intentionally to eighty-four covers around an open-fire kitchen, house botanical pours, and a dedicated dessert room built to make unfamiliar plates feel welcoming from bite one.',
    elaboration: 'Pioneering food succeeds only when guests trust the room serving it. By firing dishes transparently inside an unhurried eighty-four-cover floor, every course arrives cleanly explained, evenly paced, and anchored by a closing dessert course worthy of a return trip alone.',
    measures: ['82–84 Calibrated Covers', 'Live Open-Fire Theatre', 'Signature Closing Course'],
  },
  {
    key: 'vision',
    word: 'VISION',
    movement: 'Movement III · Crescendo',
    eyebrow: 'Vision — Where It Travels',
    headline: 'Turn one city’s culinary first into coastal Andhra’s benchmark table.',
    lead: 'Codified from day one — in brass gauges, band-collar cuts, and service rituals — to scale effortlessly from Vizianagaram into Kakinada, Srikakulam, and beyond without diluting our pioneer spirit.',
    elaboration: 'When a city experiences food it never thought possible at home, standards rise permanently. Locking every physical specification in this identity system ensures each future Svanya kitchen steps onto stage leading its city from evening one.',
    measures: ['Vizianagaram Vanguard', 'Kakinada & Srikakulam Next', 'System-Verified Standard'],
  },
];

export const HERO_QUESTIONS = [
  {
    id: 'A',
    tag: 'Primary · Everyday Choice',
    question: '“Where can we eat really well tonight?”',
    note: 'Owns the city’s default answer for a proper meal out — even without a special occasion.',
  },
  {
    id: 'B',
    tag: 'Theatre · The Open Kitchen',
    question: '“Where can we watch food being fired live?”',
    note: 'Foregrounds open-fire cooking and honest kitchen transparency inside the dining room.',
  },
  {
    id: 'C',
    tag: 'Finale · Dedicated Last Course',
    question: '“Where do we go for dessert?”',
    note: 'Captures clear city whitespace — turning the final course into a destination habit.',
  },
];

export const PERSONALITY_TRAITS = [
  {
    title: 'Assured',
    anti: 'Never showy',
    desc: 'Two decades of kitchen confidence without raising our voice.',
    rule: 'Say it once. Drop every spare word.',
  },
  {
    title: 'Warm',
    anti: 'Never over-familiar',
    desc: 'Low light, steady hospitality, genuine welcome at every table.',
    rule: 'Name the ingredient, fire, or craft.',
  },
  {
    title: 'Generous',
    anti: 'Never excessive',
    desc: 'Abundance on the table without theatrics or waste.',
    rule: 'Speak as hosts: “we” and “you”.',
  },
  {
    title: 'Exact',
    anti: 'Never fussy',
    desc: 'Same dish, same standard, every single service.',
    rule: 'Zero exclamation marks or promotional noise.',
  },
];

export const MARK_PARTS = [
  {
    id: 'arc',
    num: '01',
    title: 'The Arc',
    subtitle: 'One brush pass',
    maskFilter: [1, 0.14, 0.14],
    pin: { x: 18, y: 80, dir: 'r', label: 'One loaded brush pass' },
    copy: 'Heavy where the bristle lands, dry and feathered where it lifts — real hand pressure built into the mark.',
    rules: [
      'Always place the supplied artwork file.',
      'Keep upright, unfilled, and unoutlined.',
      'Preserve the dry-brush texture.',
    ],
  },
  {
    id: 'opening',
    num: '02',
    title: 'The Opening',
    subtitle: 'Open at 2 o’clock',
    maskFilter: [1, 0.14, 0.14],
    pin: { x: 84, y: 26, dir: 'l', label: 'Left open at 2 o’clock' },
    copy: 'The stroke intentionally lifts before closing — leaving a deliberate architectural opening.',
    rules: [
      'Keep the opening fixed at 2 o’clock.',
      'Never rotate the mark.',
      'Leave the gap clear of clutter.',
    ],
  },
  {
    id: 'wordmark',
    num: '03',
    title: 'The Wordmark',
    subtitle: 'The Seasons Light',
    maskFilter: [0.2, 1, 0.16],
    pin: { x: 50, y: 38, dir: 'r', label: 'Custom spaced lockup' },
    copy: 'Drawn from The Seasons Light and hand-spaced letter by letter so it sits balanced inside the arc.',
    rules: [
      'Place artwork verbatim; never retype.',
      'Keep centred inside the primary arc.',
      'Switch to Arc or Wordmark below 120 px.',
    ],
  },
  {
    id: 'descriptor',
    num: '04',
    title: 'The Descriptor',
    subtitle: 'Modern Indian Kitchen',
    maskFilter: [0.2, 0.16, 1],
    pin: { x: 50, y: 58, dir: 'r', label: 'Modern Indian Kitchen' },
    copy: 'Three clear words for first-time guests stating exactly what the kitchen delivers.',
    rules: [
      'Run paired with the name, never solo.',
      'Keep phrasing verbatim — never substitute slogans.',
      'Drop only below 120 px scale.',
    ],
  },
];

export const ROOM_SURFACES = [
  { img: './img/r-lobby.jpg', tone: 'Black', hex: '#0B0B0B', room: 'Fluted Timber', note: 'Charcoal-black screens and shadow reveals.' },
  { img: './img/r-sculpt.jpg', tone: 'Gold', hex: '#C9A227', room: 'Patinated Brass', note: 'Sculptural light-catching centerpiece.' },
  { img: './img/r-hall.jpg', tone: 'Bone', hex: '#ECE5D8', room: 'Limestone & Linen', note: 'Warm plaster surfaces and table napery.' },
  { img: './img/r-pdr.jpg', tone: 'Oxblood', hex: '#470204', room: 'Private Dining', note: 'Deep wine-red lacquered enclosure.' },
  { img: './img/r-brass.jpg', tone: 'Brass', hex: '#A8845A', room: 'Fretwork Screens', note: 'Warm bronze-brass dividers and bases.' },
  { img: './img/r-seat2.jpg', tone: 'Cognac', hex: '#8A5327', room: 'Saddle Leather', note: 'Cognac stitched banquettes.' },
];

// Colour Management System — five approved brand tones ordered strictly highest usage first.
// Easy 5% multiples (50 / 20 / 15 / 10 / 5) give future designers clear allocation guardrails.
export const COLOUR_PROPORTIONS = [
  { id: 'black', rank: '01 · Leads', name: 'Jet Black', short: 'Black', pct: 50, hex: '#000000', rgb: '0 · 0 · 0', role: 'Primary Ground', desc: 'Half of every layout. Grounds, menu boards, dark architecture walls and story backs.', inkOnTop: 'gold', rule: 'Default canvas — never tint backgrounds grey.', cls: 'k' },
  { id: 'forest', rank: '02 · Secondary', name: 'Forest Green', short: 'Forest', pct: 20, hex: '#0B2E20', rgb: '11 · 46 · 32', role: 'Second Ground', desc: 'The sole green. Deep architectural dividers, velvet posts and secondary framing fields.', inkOnTop: 'gold', rule: 'Use matte flat fills; pair exclusively with gold or Warm White.', cls: 'f' },
  { id: 'champagne', rank: '03 · Foil & Line', name: 'Champagne Gold', short: 'Champagne', pct: 15, hex: '#D4AF37', rgb: '212 · 175 · 55', role: 'Metallic Lustre Only', desc: 'Brushed brass hardware, stamped logos and fine hairline dividers. Never flat paint flood.', inkOnTop: 'obsidian', rule: 'Always apply as real foil, hardware or crisp border — never large pastel blocks.', cls: 'g' },
  { id: 'burgundy', rank: '04 · Occasion', name: 'Burgundy', short: 'Burgundy', pct: 10, hex: '#390517', rgb: '57 · 5 · 23', role: 'Bar & Reserve Accent', desc: 'Kept scarce so it holds tension. Cocktail menus, private dining seals and supper highlights.', inkOnTop: 'gold', rule: 'Cap around one-tenth of brand output across social and print.', cls: 'o' },
  { id: 'antique', rank: '05 · Depth', name: 'Antique Gold', short: 'Antique', pct: 5, hex: '#3E3A1D', rgb: '62 · 58 · 29', role: 'Metal Shadow & Patina', desc: 'Deep bronze-gold depth inside foil stamping, quiet backing strokes and secondary seals.', inkOnTop: 'gold', rule: 'Smallest proportion — supports Champagne foil shadows or warm heritage blocks.', cls: 'a' },
];

export const TYPE_ON_DARK = { name: 'Warm White', hex: '#ECE5D8' };

export const TYPE_ROLES = [
  { num: 'A', role: 'Headline', size: '48–120 pt', spec: 'The Seasons Light · −10', sample: 'Welcome to Svanya', cls: 'headline' },
  { num: 'B', role: 'Subhead', size: '28–36 pt', spec: 'The Seasons Light · 0', sample: 'The Dining Room', cls: 'subhead' },
  { num: 'C', role: 'Label', size: '8–10 pt', spec: 'Hanken Medium · +120', sample: 'RESERVATIONS · PRIVATE DINING', cls: 'label' },
  { num: 'D', role: 'Voice Line', size: '20–28 pt', spec: 'The Seasons Italic · 1 max', sample: 'The kitchen keeps its promise.', cls: 'voice' },
  { num: 'E', role: 'Body', size: '9–11 pt', spec: 'Hanken Regular · 160%', sample: 'Set for effortless candlelight reading across menus and table notes.', cls: 'body-sample' },
  { num: 'F', role: 'Detail', size: '9–10 pt', spec: 'Hanken Medium · tabular', sample: 'Table 12 · 4 Guests · ₹2,650', cls: 'detail' },
];

export const COLLATERAL_PIECES = [
  {
    id: 'table-mats',
    num: 'Table',
    name: 'Table Mats',
    spec: '450 × 300 mm · PU leather',
    note: 'First surface beneath the guest charger.',
    options: [
      { code: 'A', title: 'Halo Ring', desc: 'Centred ring framing the plate.', img: './img/c-mat-a.jpg' },
      { code: 'B', title: 'Gilt Border', desc: 'Fine inset gold rule.', img: './img/c-mat-b.jpg' },
      { code: 'C', title: 'Partial Arc', desc: 'Cropped arc across one corner.', img: './img/c-mat-c.jpg' },
    ],
  },
  {
    id: 'napkins',
    num: 'Linen',
    name: 'Napkins',
    spec: 'Black linen · bespoke ring',
    note: 'Heavyweight black linen with brass or leather ring.',
    options: [
      { code: 'A', title: 'Arc Corner', desc: 'Embroidered arc; polished brass ring.', img: './img/c-nap-a.jpg' },
      { code: 'B', title: 'Fretwork Border', desc: 'P01 border; leather ring.', img: './img/c-nap-b.jpg' },
      { code: 'C', title: 'Lattice Ring', desc: 'Plain linen; pierced lattice ring.', img: './img/c-nap-c.jpg' },
    ],
  },
  {
    id: 'coasters',
    num: 'Bar',
    name: 'Coasters',
    spec: 'Ø 100 mm / 100 mm square',
    note: 'Weighted bar coasters.',
    options: [
      { code: 'A', title: 'Arc Edge', desc: 'Arc tracing the rim.', img: './img/c-coa-a.jpg' },
      { code: 'B', title: 'Fretwork Square', desc: 'P01 repeat in gold foil.', img: './img/c-coa-b.jpg' },
      { code: 'C', title: 'Lattice Medallion', desc: 'Brushed brass medallion.', img: './img/c-coa-c.jpg' },
    ],
  },
  {
    id: 'butter-paper',
    num: 'Bread',
    name: 'Butter Paper',
    spec: '350 × 350 mm · greaseproof',
    note: 'Liners for tandoor breads and small plates.',
    options: [
      { code: 'A', title: 'Fretwork All-Over', desc: 'P01 Black 6 C repeat.', img: './img/c-bp-1.jpg' },
      { code: 'B', title: 'Gold Circle Lattice', desc: 'P02 Metallic 871 C.', img: './img/c-bp-2.jpg' },
      { code: 'C', title: 'Framed Liner', desc: 'Plain centre with 50 mm band.', img: './img/c-bp-3.jpg' },
    ],
  },
  {
    id: 'bill-jackets',
    num: 'Close',
    name: 'Bill Jackets',
    spec: '120 × 250 mm closed',
    note: 'The final object placed on the table.',
    options: [
      { code: 'A', title: 'Arc Sweep', desc: 'Foil arc across the cover.', img: './img/c-bill-a.jpg' },
      { code: 'B', title: 'Fretwork Spine', desc: '24 mm P01 spine band.', img: './img/c-bill-b.jpg' },
      { code: 'C', title: 'Blind Lattice', desc: 'Uninked debossed lattice.', img: './img/c-bill-c.jpg' },
    ],
  },
  {
    id: 'name-tags',
    num: 'Team',
    name: 'Name Tags',
    spec: '75 × 25 mm · magnetic',
    note: 'Worn cleanly on the left chest.',
    options: [
      { code: 'A', title: 'Arc Sweep', desc: 'Black anodised aluminium, gold foil.', img: './img/c-tag-a.jpg' },
      { code: 'B', title: 'Brass Engraved', desc: 'Solid brushed brass.', img: './img/c-tag-b.jpg' },
      { code: 'C', title: 'Lattice End', desc: 'Black tag, 19 mm lattice edge.', img: './img/c-tag-c.jpg' },
    ],
  },
  {
    id: 'takeaway',
    num: 'Carry',
    name: 'Takeaway',
    spec: 'Dyed black bag · gold foil',
    note: 'Carrying Svanya into the city.',
    options: [
      { code: 'A', title: 'Partial Arc', desc: 'Arc cropped across front face.', img: './img/c-pk-a.jpg' },
      { code: 'B', title: 'Side Gussets', desc: 'Quiet front; patterned gussets.', img: './img/c-pk-b.jpg' },
      { code: 'C', title: 'Front & Back', desc: 'Centred primary mark both sides.', img: './img/c-pk-c.jpg' },
    ],
  },
];

export const UNIFORM_ROLES = {
  foh: {
    groupImg: './img/u-foh.jpg',
    label: 'Front of House',
    rules: [
      'One band collar across every role.',
      'Gold appears strictly at the mark and buttons.',
      'Gold piping belongs exclusively to the Server.',
      'Cognac bar-cut apron marks the Bartender.',
    ],
    roles: [
      { name: "Maître d'", detail: 'Band collar jacket', men: './img/u-foh01.jpg', women: './img/u-w-foh01.jpg' },
      { name: 'Floor Manager', detail: 'Band collar jacket', men: './img/u-foh02.jpg', women: './img/u-w-foh02.jpg' },
      { name: 'Server', detail: 'Gold piping · waist apron', men: './img/u-foh06.jpg', women: './img/u-w-foh06.jpg' },
      { name: 'Bartender', detail: 'Cognac bar bib apron', men: './img/u-foh05.jpg', women: './img/u-w-foh05.jpg' },
    ],
  },
  boh: {
    groupImg: './img/u-boh.jpg',
    label: 'Back of House',
    rules: [
      'Unified band collar across kitchen & dining room.',
      'Double-breasted black coats for Executive & Sous Chefs.',
      'Black bib aprons for Commis and Kitchen Stewards.',
    ],
    roles: [
      { name: 'Executive Chef', detail: "Band collar chef's jacket", men: './img/u-boh01.jpg', women: './img/u-w-boh01.jpg' },
      { name: 'Sous Chef', detail: "Band collar chef's jacket", men: './img/u-boh02.jpg', women: './img/u-w-boh02.jpg' },
      { name: 'Commis', detail: 'Black bar bib apron', men: './img/u-boh06.jpg', women: './img/u-w-boh06.jpg' },
      { name: 'Kitchen Steward', detail: 'Black bar bib apron', men: './img/u-boh07.jpg', women: './img/u-w-boh07.jpg' },
    ],
  },
};

export const MENU_SHOWCASE = [
  { id: 'food-01', kind: 'Food Book', title: 'Cover & Opening', img: './menu/Food---01.png', note: 'Food menu cover.' },
  { id: 'food-02', kind: 'Food Book', title: 'Plates & Live Grill', img: './menu/Food---02.png', note: 'Hanken prices + The Seasons heads.' },
  { id: 'bar-01', kind: 'Beverage Book', title: 'Bar Cover', img: './menu/Bar---01.png', note: 'Obsidian ground for bar lighting.' },
  { id: 'bar-02', kind: 'Beverage Book', title: 'Cocktails & Spirits', img: './menu/Bar---02.png', note: 'Structured beverage ledger.' },
  { id: 'dir-story', kind: 'Study', title: 'Story Spread', img: './img/m-d1-story.jpg', note: 'Narrative spread.' },
  { id: 'dir-dum', kind: 'Study', title: 'Dum & Craft', img: './img/m-d4-dum.jpg', note: 'Textural dish framing.' },
];

export const DRIFT_TEST_ITEMS = [
  { id: 'dt-1', area: 'Mark Integrity', check: 'Supplied unrotated, open-gap artwork with 1x clear space.' },
  { id: 'dt-2', area: 'Colour Ratio', check: 'Black leads (about half); gold follows; forest green supports; burgundy stays small.' },
  { id: 'dt-3', area: 'Type Order', check: 'The Seasons for heads; Hanken Grotesk for menus and prices.' },
  { id: 'dt-4', area: 'Host Voice', check: 'Quiet, direct copy — no exclamation marks or sales clutter.' },
  { id: 'dt-5', area: 'Room Light', check: '3000K brass warmth matches entrance halo glow.' },
  { id: 'dt-6', area: 'Brigade Cut', check: 'Unified band collar; server gold piping held strictly.' },
];
