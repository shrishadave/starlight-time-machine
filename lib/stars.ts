export type SpectralType =
  | 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M' | 'WR' | 'WD';

export interface Star {
  id: string;
  name: string;
  designation: string;
  constellation: string;
  constellationAbbr: string;
  distanceLightYears: number;
  distanceParsecs: number;
  temperatureKelvin: number;
  radiusSolar: number;
  massSolar: number;
  luminositySolar: number;
  ageBillionYears: number;
  spectralType: SpectralType;
  spectralClass: string;
  apparentMagnitude: number;
  absoluteMagnitude: number;
  color: string;
  colorHex: string;
  imageUrl: string;
  facts: string[];
  story: string;
  position: [number, number, number];
  lightDepartureYear: number;
}

const NOW = 2026;

function departure(distance: number) {
  return NOW - Math.round(distance);
}

function pos(seed: number): [number, number, number] {
  const r = 2 + ((seed * 7.3) % 5);
  const theta = (seed * 2.4) % (Math.PI * 2);
  const y = (((seed * 3.1) % 3) - 1.5) * 0.8;
  return [+(Math.cos(theta) * r).toFixed(2), +y.toFixed(2), +(Math.sin(theta) * r).toFixed(2)];
}

const IMG = (id: string) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600`;

import { EXTRA_STARS } from './stars-extra';

export const STARS: Star[] = [
  {
    id: 'sirius',
    name: 'Sirius',
    designation: 'Alpha Canis Majoris',
    constellation: 'Canis Major',
    constellationAbbr: 'CMa',
    distanceLightYears: 8.6,
    distanceParsecs: 2.64,
    temperatureKelvin: 9940,
    radiusSolar: 1.71,
    massSolar: 2.06,
    luminositySolar: 25.4,
    ageBillionYears: 0.24,
    spectralType: 'A',
    spectralClass: 'A1V',
    apparentMagnitude: -1.46,
    absoluteMagnitude: 1.42,
    color: 'Blue-white',
    colorHex: '#a6c8ff',
    imageUrl: IMG('110854'),
    facts: [
      'Brightest star in Earth\'s night sky, outshining all others.',
      'A binary system — Sirius A is accompanied by a white dwarf, Sirius B.',
      'Its name comes from the Greek "Seirios," meaning "scorching" or "glowing."',
      'The ancient Egyptians used its heliacal rising to predict the Nile flood.',
    ],
    story:
      'The light you see from Sirius tonight left the star in 2017 — just after humanity witnessed a total solar eclipse across the United States. Sirius is so close that its photons are younger than the smartphone in your pocket.',
    position: [3.2, 0.4, -1.8],
    lightDepartureYear: departure(8.6),
  },
  {
    id: 'betelgeuse',
    name: 'Betelgeuse',
    designation: 'Alpha Orionis',
    constellation: 'Orion',
    constellationAbbr: 'Ori',
    distanceLightYears: 548,
    distanceParsecs: 168,
    temperatureKelvin: 3600,
    radiusSolar: 887,
    massSolar: 16.5,
    luminositySolar: 126000,
    ageBillionYears: 0.008,
    spectralType: 'M',
    spectralClass: 'M1-2Ia-ab',
    apparentMagnitude: 0.42,
    absoluteMagnitude: -5.85,
    color: 'Red-orange',
    colorHex: '#ff7b4a',
    imageUrl: IMG('1252890'),
    facts: [
      'A red supergiant so vast that, placed at the Sun\'s position, it would engulf Jupiter.',
      'The first star ever to have its disk resolved by astronomers (in 1920).',
      'Its famous "Great Dimming" of 2019–2020 was caused by a dust ejection.',
      'It will end its life as a supernova visible in broad daylight — possibly within 100,000 years.',
    ],
    story:
      'When the light now reaching your eye left Betelgeuse, the Byzantine Empire still stood and the Prophet Muhammad had not yet been born. Every photon you see is a message from late antiquity.',
    position: [-2.4, 1.2, -4.6],
    lightDepartureYear: departure(548),
  },
  {
    id: 'rigel',
    name: 'Rigel',
    designation: 'Beta Orionis',
    constellation: 'Orion',
    constellationAbbr: 'Ori',
    distanceLightYears: 863,
    distanceParsecs: 264,
    temperatureKelvin: 12100,
    radiusSolar: 78.9,
    massSolar: 21,
    luminositySolar: 120000,
    ageBillionYears: 0.008,
    spectralType: 'B',
    spectralClass: 'B8Ia',
    apparentMagnitude: 0.13,
    absoluteMagnitude: -7.84,
    color: 'Blue-white',
    colorHex: '#9bb8ff',
    imageUrl: IMG('20737598'),
    facts: [
      'The brightest star in Orion despite being designated "Beta."',
      'A blue supergiant burning through its fuel at a furious rate.',
      'Its name derives from Arabic "Riǧl," meaning "the foot" — Orion\'s left foot.',
      'It is actually a triple-star system, with two distant companions.',
    ],
    story:
      'Rigel\'s light departed around 1163 CE — the era of the Crusades, the Almohad Caliphate, and the construction of Notre-Dame de Paris. Charlemagne\'s empire had fractured; the Mongols had not yet risen.',
    position: [-3.1, -1.8, -5.2],
    lightDepartureYear: departure(863),
  },
  {
    id: 'vega',
    name: 'Vega',
    designation: 'Alpha Lyrae',
    constellation: 'Lyra',
    constellationAbbr: 'Lyr',
    distanceLightYears: 25,
    distanceParsecs: 7.68,
    temperatureKelvin: 9602,
    radiusSolar: 2.36,
    massSolar: 2.13,
    luminositySolar: 40.12,
    ageBillionYears: 0.455,
    spectralType: 'A',
    spectralClass: 'A0V',
    apparentMagnitude: 0.03,
    absoluteMagnitude: 0.58,
    color: 'Blue-white',
    colorHex: '#b3c8ff',
    imageUrl: IMG('16880957'),
    facts: [
      'Once the northern pole star (around 12,000 BCE) and will be again in ~13,700 years.',
      'The first star to be photographed, in 1850, at Harvard Observatory.',
      'It spins so rapidly (93% of breakup velocity) that it bulges at the equator.',
      'A debris disk suggests a possible planetary system.',
    ],
    story:
      'Vega\'s light left the star in 2001 — the year Wikipedia was founded, the iPod was released, and the Human Genome was published. These photons are barely older than the modern smartphone era.',
    position: [4.1, 2.4, 1.2],
    lightDepartureYear: departure(25),
  },
  {
    id: 'polaris',
    name: 'Polaris',
    designation: 'Alpha Ursae Minoris',
    constellation: 'Ursa Minor',
    constellationAbbr: 'UMi',
    distanceLightYears: 433,
    distanceParsecs: 133,
    temperatureKelvin: 6015,
    radiusSolar: 37.5,
    massSolar: 5.4,
    luminositySolar: 1260,
    ageBillionYears: 0.07,
    spectralType: 'F',
    spectralClass: 'F7Ib',
    apparentMagnitude: 1.98,
    absoluteMagnitude: -3.6,
    color: 'Yellow-white',
    colorHex: '#fff4c2',
    imageUrl: IMG('34048431'),
    facts: [
      'The current North Star — within 1° of the celestial north pole.',
      'A triple star system: a yellow supergiant and a close companion, plus a distant dwarf.',
      'It has guided sailors and caravans for over a millennium.',
      'Polaris is a Cepheid variable, pulsating in brightness over ~4 days.',
    ],
    story:
      'Polaris\'s light departed around 1593 — the era of Shakespeare and Galileo, when the telescope had not yet been invented. These photons began their journey before the Mayflower set sail for the New World.',
    position: [0.2, 4.8, 0.6],
    lightDepartureYear: departure(433),
  },
  {
    id: 'antares',
    name: 'Antares',
    designation: 'Alpha Scorpii',
    constellation: 'Scorpius',
    constellationAbbr: 'Sco',
    distanceLightYears: 550,
    distanceParsecs: 169,
    temperatureKelvin: 3660,
    radiusSolar: 680,
    massSolar: 12,
    luminositySolar: 75900,
    ageBillionYears: 0.011,
    spectralType: 'M',
    spectralClass: 'M1.5Iab',
    apparentMagnitude: 1.06,
    absoluteMagnitude: -5.28,
    color: 'Red',
    colorHex: '#ff5a3c',
    imageUrl: IMG('26384108'),
    facts: [
      'Its name means "rival of Mars" — its reddish hue competes with the planet.',
      'One of the largest known stars; if placed at the Sun, it would extend past Mars.',
      'A red supergiant destined to explode as a supernova.',
      'It anchors the heart of the scorpion in one of the oldest recorded constellations.',
    ],
    story:
      'Antares\'s light left the star around 1476 — when the Renaissance was blooming in Florence, the Sistine Chapel had not yet been painted, and Columbus had not yet sailed west. These photons are children of the Quattrocento.',
    position: [-4.2, -2.6, 2.4],
    lightDepartureYear: departure(550),
  },
  {
    id: 'aldebaran',
    name: 'Aldebaran',
    designation: 'Alpha Tauri',
    constellation: 'Taurus',
    constellationAbbr: 'Tau',
    distanceLightYears: 65,
    distanceParsecs: 20,
    temperatureKelvin: 3910,
    radiusSolar: 44.13,
    massSolar: 1.16,
    luminositySolar: 439,
    ageBillionYears: 6.6,
    spectralType: 'K',
    spectralClass: 'K5III',
    apparentMagnitude: 0.86,
    absoluteMagnitude: -0.63,
    color: 'Orange-red',
    colorHex: '#ff9d5c',
    imageUrl: IMG('19387101'),
    facts: [
      'The "Eye of the Bull" — the glowing red eye of Taurus.',
      'An orange giant that has exhausted the hydrogen in its core.',
      'Pioneer 10, launched in 1972, will pass within 2 light-years of it in ~2 million years.',
      'Its name comes from Arabic "al-dabarān," "the follower" — it follows the Pleiades.',
    ],
    story:
      'Aldebaran\'s light left the star in 1961 — the year Yuri Gagarin became the first human in space, the Berlin Wall was erected, and humans first ventured beyond the atmosphere. These photons are witnesses to the dawn of the Space Age.',
    position: [2.6, -1.4, 3.2],
    lightDepartureYear: departure(65),
  },
  {
    id: 'proxima',
    name: 'Proxima Centauri',
    designation: 'Alpha Centauri C',
    constellation: 'Centaurus',
    constellationAbbr: 'Cen',
    distanceLightYears: 4.24,
    distanceParsecs: 1.3,
    temperatureKelvin: 3042,
    radiusSolar: 0.154,
    massSolar: 0.122,
    luminositySolar: 0.0017,
    ageBillionYears: 4.85,
    spectralType: 'M',
    spectralClass: 'M5.5Ve',
    apparentMagnitude: 11.13,
    absoluteMagnitude: 15.6,
    color: 'Red',
    colorHex: '#ff6b4a',
    imageUrl: IMG('18090081'),
    facts: [
      'The closest known star to the Sun — our nearest stellar neighbor.',
      'A red dwarf too faint to see without a telescope.',
      'Hosts Proxima b, an Earth-sized planet in the habitable zone.',
      'It is a flare star, occasionally brightening dramatically.',
    ],
    story:
      'Proxima\'s light left the star in 2022 — just yesterday on the cosmic calendar. These photons are younger than the James Webb Space Telescope\'s first images. They departed from our nearest neighbor and arrived almost instantly.',
    position: [1.4, 0.2, 0.8],
    lightDepartureYear: departure(4.24),
  },
  {
    id: 'deneb',
    name: 'Deneb',
    designation: 'Alpha Cygni',
    constellation: 'Cygnus',
    constellationAbbr: 'Cyg',
    distanceLightYears: 2615,
    distanceParsecs: 802,
    temperatureKelvin: 8525,
    radiusSolar: 203,
    massSolar: 19,
    luminositySolar: 196000,
    ageBillionYears: 0.011,
    spectralType: 'A',
    spectralClass: 'A2Ia',
    apparentMagnitude: 1.25,
    absoluteMagnitude: -8.38,
    color: 'Blue-white',
    colorHex: '#c8d4ff',
    imageUrl: IMG('32386872'),
    facts: [
      'One of the most luminous stars known — visible despite enormous distance.',
      'A blue-white supergiant that anchors the tail of the Swan.',
      'Marks one vertex of the Summer Triangle with Vega and Altair.',
      'Its name means "tail" in Arabic — the tail of the celestial swan.',
    ],
    story:
      'Deneb\'s light departed around 589 BCE — the era of the Babylonian exile of the Jews, the birth of the Buddha, and the founding of the Roman Republic. These photons are older than democracy itself. They began their journey before Athens invented philosophy.',
    position: [-5.4, 3.2, -2.8],
    lightDepartureYear: departure(2615),
  },
  {
    id: 'arcturus',
    name: 'Arcturus',
    designation: 'Alpha Boötis',
    constellation: 'Boötes',
    constellationAbbr: 'Boo',
    distanceLightYears: 36.7,
    distanceParsecs: 11.26,
    temperatureKelvin: 4286,
    radiusSolar: 25.4,
    massSolar: 1.08,
    luminositySolar: 170,
    ageBillionYears: 7.1,
    spectralType: 'K',
    spectralClass: 'K1.5III',
    apparentMagnitude: -0.05,
    absoluteMagnitude: -0.3,
    color: 'Orange',
    colorHex: '#ffb070',
    imageUrl: IMG('12641341'),
    facts: [
      'The brightest star in the northern celestial hemisphere.',
      'An orange giant moving rapidly through the galaxy — a "high-velocity" star.',
      'It is likely a member of the thick disk, older than the Sun.',
      'Its name means "Guardian of the Bear" — it follows Ursa Major.',
    ],
    story:
      'Arcturus\'s light left the star in 1989 — the year the Berlin Wall fell, the World Wide Web was invented, and the Voyager 2 spacecraft photographed Neptune. These photons are children of the year the world changed.',
    position: [3.8, -2.2, 2.6],
    lightDepartureYear: departure(36.7),
  },
  {
    id: 'altair',
    name: 'Altair',
    designation: 'Alpha Aquilae',
    constellation: 'Aquila',
    constellationAbbr: 'Aql',
    distanceLightYears: 16.7,
    distanceParsecs: 5.12,
    temperatureKelvin: 7550,
    radiusSolar: 1.79,
    massSolar: 1.79,
    luminositySolar: 10.6,
    ageBillionYears: 0.1,
    spectralType: 'A',
    spectralClass: 'A7V',
    apparentMagnitude: 0.77,
    absoluteMagnitude: 2.22,
    color: 'White',
    colorHex: '#d8e6ff',
    imageUrl: IMG('21371255'),
    facts: [
      'Spins so fast (one rotation in ~9 hours) that it is noticeably oblate.',
      'The twelfth brightest star in the sky.',
      'Completes the Summer Triangle with Vega and Deneb.',
      'Its name means "the flying one" in Arabic.',
    ],
    story:
      'Altair\'s light left the star in 2009 — the year the first Bitcoin block was mined, Barack Obama took office, and the Large Hadron Collider began operations. These photons are barely older than the blockchain.',
    position: [4.6, 1.8, -0.4],
    lightDepartureYear: departure(16.7),
  },
  {
    id: 'capella',
    name: 'Capella',
    designation: 'Alpha Aurigae',
    constellation: 'Auriga',
    constellationAbbr: 'Aur',
    distanceLightYears: 42.9,
    distanceParsecs: 13.16,
    temperatureKelvin: 4940,
    radiusSolar: 11.98,
    massSolar: 2.57,
    luminositySolar: 78.7,
    ageBillionYears: 0.59,
    spectralType: 'G',
    spectralClass: 'G1III + G0III',
    apparentMagnitude: 0.08,
    absoluteMagnitude: -0.48,
    color: 'Yellow',
    colorHex: '#fff0a8',
    imageUrl: IMG('2387873'),
    facts: [
      'A quadruple star system — two giants and two red dwarfs.',
      'The third brightest star in the northern celestial hemisphere.',
      'Its name means "little goat" — it marks the goat on the charioteer\'s shoulder.',
      'One of the few stars visible even in bright city skies.',
    ],
    story:
      'Capella\'s light left the star in 1983 — the year the internet\'s DNS was created, the first mobile phone call was made, and Sally Ride became the first American woman in space. These photons are children of the digital dawn.',
    position: [2.2, 3.4, 1.8],
    lightDepartureYear: departure(42.9),
  },
];

export const ALL_STARS: Star[] = [...STARS, ...EXTRA_STARS];

export function getStarById(id: string): Star | undefined {
  return ALL_STARS.find((s) => s.id === id);
}

export function getFeaturedStar(): Star {
  const dayOfYear = Math.floor(Date.now() / 86400000);
  return ALL_STARS[dayOfYear % ALL_STARS.length];
}

export const POPULAR_SEARCHES = [
  'Sirius',
  'Betelgeuse',
  'Vega',
  'Polaris',
  'Rigel',
  'Antares',
];

export const TRENDING_STARS = [
  'Proxima Centauri',
  'Deneb',
  'Arcturus',
  'Aldebaran',
];
