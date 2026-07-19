export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  category: 'war' | 'science' | 'technology' | 'culture' | 'space' | 'people';
  description: string;
  region: string;
}

export const TIMELINE_EVENTS: TimelineEvent[] = [
  { id: 't1', year: -3100, title: 'Writing Invented in Sumer', category: 'technology', description: 'Cuneiform script emerges in Mesopotamia — humanity\'s first written language, pressed into clay tablets.', region: 'Mesopotamia' },
  { id: 't2', year: -2560, title: 'Great Pyramid of Giza Completed', category: 'culture', description: 'The largest of the Egyptian pyramids is finished for Pharaoh Khufu — the tallest human-made structure for 3,800 years.', region: 'Egypt' },
  { id: 't3', year: -776, title: 'First Olympic Games', category: 'culture', description: 'The first recorded Olympic Games are held at Olympia in ancient Greece.', region: 'Greece' },
  { id: 't4', year: -563, title: 'Birth of the Buddha', category: 'people', description: 'Siddhartha Gautama is born — the founder of Buddhism, whose teachings will spread across Asia.', region: 'Nepal' },
  { id: 't5', year: -509, title: 'Roman Republic Founded', category: 'culture', description: 'The last Roman king is overthrown; the Republic begins — a political system that will shape the West for millennia.', region: 'Rome' },
  { id: 't6', year: -490, title: 'Battle of Marathon', category: 'war', description: 'Athenians repel the Persian invasion — a turning point that preserved Greek civilization and its legacy.', region: 'Greece' },
  { id: 't7', year: -432, title: 'Parthenon Completed', category: 'culture', description: 'The great temple to Athena is finished atop the Acropolis — the pinnacle of classical Greek architecture.', region: 'Athens' },
  { id: 't8', year: -221, title: 'Qin Unifies China', category: 'war', description: 'Qin Shi Huang unifies the warring states into the first Chinese Empire and begins the Great Wall.', region: 'China' },
  { id: 't9', year: -44, title: 'Assassination of Julius Caesar', category: 'people', description: 'Caesar is killed on the Ides of March — the Republic dies with him, and the Roman Empire is born.', region: 'Rome' },
  { id: 't10', year: 79, title: 'Eruption of Vesuvius', category: 'culture', description: 'Mount Vesuvius buries Pompeii and Herculaneum — preserving Roman life in volcanic ash for two millennia.', region: 'Italy' },
  { id: 't11', year: 622, title: 'Hijra — Islamic Era Begins', category: 'culture', description: 'Muhammad\'s migration to Medina marks the start of the Islamic calendar and the rise of a new civilization.', region: 'Arabia' },
  { id: 't12', year: 800, title: 'Charlemagne Crowned Emperor', category: 'people', description: 'On Christmas Day, Pope Leo III crowns Charlemagne — the first Holy Roman Emperor, reviving the imperial idea in the West.', region: 'Europe' },
  { id: 't13', year: 1066, title: 'Battle of Hastings', category: 'war', description: 'William the Conqueror defeats King Harold — Norman rule transforms England\'s language, law, and culture.', region: 'England' },
  { id: 't14', year: 1215, title: 'Magna Carta Signed', category: 'culture', description: 'English barons compel King John to sign the Great Charter — a foundational document of constitutional government.', region: 'England' },
  { id: 't15', year: 1271, title: 'Marco Polo\'s Journey East', category: 'people', description: 'The young Venetian merchant sets out for the court of Kublai Khan — his travels will reshape Europe\'s view of the world.', region: 'Asia' },
  { id: 't16', year: 1453, title: 'Fall of Constantinople', category: 'war', description: 'The Ottoman Empire captures the Byzantine capital — the end of the Roman Empire after 1,500 years.', region: 'Turkey' },
  { id: 't17', year: 1492, title: 'Columbus Reaches the Americas', category: 'people', description: 'Columbus\'s expedition makes landfall in the Bahamas — beginning the Columbian Exchange that reshapes two worlds.', region: 'Atlantic' },
  { id: 't18', year: 1543, title: 'Copernicus Publishes Heliocentrism', category: 'science', description: '"On the Revolutions of the Celestial Spheres" places the Sun at the center — a revolution in how humanity sees its place in the cosmos.', region: 'Poland' },
  { id: 't19', year: 1609, title: 'Galileo\'s Telescope', category: 'science', description: 'Galileo turns his telescope to the sky — discovering Jupiter\'s moons and craters on the Moon, confirming Copernicus.', region: 'Italy' },
  { id: 't20', year: 1687, title: 'Newton\'s Principia', category: 'science', description: 'Isaac Newton publishes the laws of motion and gravitation — unifying the heavens and the Earth in one mathematical framework.', region: 'England' },
  { id: 't21', year: 1776, title: 'American Declaration of Independence', category: 'culture', description: 'The thirteen colonies declare independence — "all men are created equal" enters the political vocabulary of the world.', region: 'America' },
  { id: 't22', year: 1789, title: 'French Revolution', category: 'war', description: 'The storming of the Bastille ignites a revolution that ends the French monarchy and reshapes European politics.', region: 'France' },
  { id: 't23', year: 1859, title: 'Darwin\'s Origin of Species', category: 'science', description: 'Charles Darwin publishes the theory of evolution by natural selection — transforming biology and humanity\'s view of itself.', region: 'England' },
  { id: 't24', year: 1879, title: 'Edison\'s Light Bulb', category: 'technology', description: 'Thomas Edison demonstrates a practical incandescent lamp — the first step in electrifying the world.', region: 'America' },
  { id: 't25', year: 1903, title: 'Wright Brothers Fly', category: 'technology', description: 'At Kitty Hawk, the first powered, controlled, sustained flight — humanity takes to the air.', region: 'America' },
  { id: 't26', year: 1914, title: 'World War I Begins', category: 'war', description: 'The assassination in Sarajevo triggers the Great War — the first industrialized conflict, killing 20 million.', region: 'Europe' },
  { id: 't27', year: 1928, title: 'Penicillin Discovered', category: 'science', description: 'Alexander Fleming discovers the first true antibiotic — saving hundreds of millions of lives from bacterial infection.', region: 'England' },
  { id: 't28', year: 1945, title: 'End of World War II', category: 'war', description: 'The deadliest conflict in history ends with the atomic bombings of Hiroshima and Nagasaki — the nuclear age begins.', region: 'Global' },
  { id: 't29', year: 1957, title: 'Sputnik Launched', category: 'space', description: 'The Soviet Union launches the first artificial satellite — the Space Age begins, and the world looks up.', region: 'USSR' },
  { id: 't30', year: 1961, title: 'First Human in Space', category: 'space', description: 'Yuri Gagarin orbits the Earth aboard Vostok 1 — the first human to leave the atmosphere.', region: 'USSR' },
  { id: 't31', year: 1969, title: 'Apollo 11 Moon Landing', category: 'space', description: 'Neil Armstrong steps onto the Moon — "one giant leap for mankind," the first time a human touches another world.', region: 'Moon' },
  { id: 't32', year: 1977, title: 'Voyager Probes Launched', category: 'space', description: 'Voyager 1 and 2 begin their grand tour of the outer planets — and their journey into interstellar space continues today.', region: 'America' },
  { id: 't33', year: 1989, title: 'World Wide Web Invented', category: 'technology', description: 'Tim Berners-Lee at CERN proposes the Web — the information age is born, connecting humanity in a global network.', region: 'Switzerland' },
  { id: 't34', year: 1990, title: 'Hubble Space Telescope', category: 'space', description: 'Hubble is deployed from the Space Shuttle Discovery — opening humanity\'s clearest window onto the cosmos.', region: 'Orbit' },
  { id: 't35', year: 2004, title: 'Mars Rovers Land', category: 'space', description: 'Spirit and Opportunity touch down on Mars — beginning a new era of robotic exploration of the Red Planet.', region: 'Mars' },
  { id: 't36', year: 2012, title: 'Higgs Boson Discovered', category: 'science', description: 'CERN confirms the existence of the Higgs boson — the final piece of the Standard Model of particle physics.', region: 'Switzerland' },
  { id: 't37', year: 2015, title: 'First Detection of Gravitational Waves', category: 'science', description: 'LIGO detects ripples in spacetime from merging black holes — confirming Einstein\'s prediction a century later.', region: 'America' },
  { id: 't38', year: 2021, title: 'James Webb Space Telescope', category: 'space', description: 'The most powerful space telescope ever built launches — revealing the universe in infrared light from the dawn of galaxies.', region: 'Space' },
  { id: 't39', year: 2022, title: 'First JWST Images Released', category: 'space', description: 'The deepest, sharpest infrared image of the early universe is revealed — humanity sees galaxies as they were 13 billion years ago.', region: 'Space' },
  { id: 't40', year: 2026, title: 'You Look Up Tonight', category: 'people', description: 'You stand beneath the night sky and receive photons that began their journey long before you were born. You are the destination.', region: 'Earth' },
];

export const CATEGORY_META = {
  war: { label: 'War & Conflict', color: '#fb7185', icon: 'Sword' },
  science: { label: 'Science', color: '#22d3ee', icon: 'Atom' },
  technology: { label: 'Technology', color: '#818cf8', icon: 'Cpu' },
  culture: { label: 'Culture', color: '#fbbf24', icon: 'Landmark' },
  space: { label: 'Space Exploration', color: '#a78bfa', icon: 'Rocket' },
  people: { label: 'People', color: '#34d399', icon: 'Users' },
} as const;
