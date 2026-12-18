import type { Topic } from "./verses";

/**
 * Public-domain artworks used as animated backdrops. `query` is used by
 * scripts/fetch-art.ts to locate the file on Wikimedia Commons; the script
 * writes resolved file info + attribution to art.generated.json.
 */
export type ArtSeed = {
  id: string;
  query: string;
  /** Result file title must contain one of these (case-insensitive). */
  must?: string[];
  title: string;
  artist: string;
  year: string;
  books: string[];
  themes: Topic[];
  /** CSS object-position focal point, e.g. "50% 30%" */
  focal: string;
};

const PAUL = ["ROM", "1CO", "2CO", "GAL", "EPH", "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM"];
const GENERAL_EPISTLES = ["HEB", "JAS", "1PE", "2PE", "1JN", "2JN", "3JN", "JUD"];

export const ART_SEEDS: ArtSeed[] = [
  { id: "creation-of-light", query: "Creation of Light Doré", must: ["light"], title: "The Creation of Light", artist: "Gustave Doré", year: "1866", books: ["GEN"], themes: ["faith", "hopeful"], focal: "50% 30%" },
  { id: "creation-of-adam", query: "Creation of Adam Michelangelo", must: ["adam"], title: "The Creation of Adam", artist: "Michelangelo", year: "c. 1512", books: ["GEN"], themes: ["love", "faith"], focal: "50% 50%" },
  { id: "garden-of-eden", query: "Thomas Cole The Garden of Eden 1828", title: "Expulsion from the Garden of Eden", artist: "Thomas Cole", year: "1828", books: ["GEN", "SNG"], themes: ["grateful", "joy", "peace"], focal: "50% 50%" },
  { id: "noah-dove", query: "Gustave Doré Noah sends forth the dove", title: "The Dove Sent Forth from the Ark", artist: "Gustave Doré", year: "1866", books: ["GEN"], themes: ["hopeful"], focal: "50% 40%" },
  { id: "jacobs-dream", query: "Jacob's Dream Doré", must: ["jacob"], title: "Study for Jacob's Dream", artist: "Gustave Doré", year: "1866", books: ["GEN"], themes: ["lonely", "hopeful", "guidance"], focal: "50% 30%" },
  { id: "red-sea", query: "Gustave Doré Egyptians drowned in the Red Sea", title: "The Egyptians Drowned in the Red Sea", artist: "Gustave Doré", year: "1866", books: ["EXO"], themes: ["strength", "anxious"], focal: "50% 40%" },
  { id: "moses-sinai", query: "Moses Comes Down from Mount Sinai", must: ["moses"], title: "Moses Coming Down from Mount Sinai", artist: "Gustave Doré", year: "1866", books: ["EXO", "DEU", "LEV", "NUM"], themes: ["guidance"], focal: "50% 35%" },
  { id: "ruth-naomi", query: "Naomi and Her Daughters-in-Law", must: ["naomi"], title: "Naomi and Her Daughters-in-Law", artist: "Gustave Doré", year: "1866", books: ["RUT"], themes: ["love", "lonely", "grieving"], focal: "50% 45%" },
  { id: "david-goliath", query: "David Slays Goliath", must: ["goliath"], title: "David Slays Goliath", artist: "Julius Schnorr von Carolsfeld", year: "1860", books: ["1SA", "2SA"], themes: ["strength"], focal: "50% 45%" },
  { id: "elijah-chariot", query: "Gustave Doré Elijah taken up to heaven chariot of fire", title: "Elijah Taken Up to Heaven", artist: "Gustave Doré", year: "1866", books: ["1KI", "2KI"], themes: ["faith", "hopeful"], focal: "50% 30%" },
  { id: "job-friends", query: "Job Speaks with His Friends", must: ["job"], title: "Job and His Friends", artist: "Gustave Doré", year: "1866", books: ["JOB"], themes: ["grieving"], focal: "50% 50%" },
  { id: "isaiah", query: "Gustave Doré The Prophet Isaiah", title: "The Prophet Isaiah", artist: "Gustave Doré", year: "1866", books: ["ISA", "JER", "LAM", "EZK"], themes: ["hopeful", "guidance"], focal: "50% 30%" },
  { id: "daniel-lions", query: "Daniel Lions' Den Rubens", must: ["daniel"], title: "Daniel in the Lions' Den", artist: "Peter Paul Rubens", year: "c. 1615", books: ["DAN"], themes: ["faith", "anxious"], focal: "45% 45%" },
  { id: "jonah", query: "Jonah Is Cast Forth by the Whale", must: ["jonah"], title: "Jonah Cast Forth by the Whale", artist: "Gustave Doré", year: "1866", books: ["JON", "HOS", "JOL", "AMO", "MIC", "NAM", "HAB", "ZEP", "HAG", "ZEC", "MAL", "OBA"], themes: ["forgiveness"], focal: "50% 50%" },
  { id: "good-shepherd", query: "Bernhard Plockhorst Good Shepherd", must: ["plockhorst"], title: "The Good Shepherd", artist: "Bernhard Plockhorst", year: "1878", books: ["PSA", "JHN"], themes: ["peace", "lonely", "love"], focal: "50% 35%" },
  { id: "cross-mountains", query: "Caspar David Friedrich Cross in the Mountains Tetschen Altar", title: "The Cross in the Mountains", artist: "Caspar David Friedrich", year: "1808", books: ["PSA", "PRO", "ECC"], themes: ["faith", "peace"], focal: "50% 40%" },
  { id: "morning-riesengebirge", query: "Caspar David Friedrich Morning in the Riesengebirge", title: "Morning in the Riesengebirge", artist: "Caspar David Friedrich", year: "1811", books: ["PSA", "LAM"], themes: ["hopeful", "peace"], focal: "50% 50%" },
  { id: "annunciation", query: "Annunciation Fra Angelico Prado", must: ["annunciation", "anunciación", "anunciacion"], title: "The Annunciation", artist: "Fra Angelico", year: "c. 1426", books: ["LUK"], themes: ["joy", "faith"], focal: "60% 45%" },
  { id: "adoration-shepherds", query: "Gerard van Honthorst Adoration of the Shepherds 1622", title: "Adoration of the Shepherds", artist: "Gerard van Honthorst", year: "1622", books: ["LUK", "MAT"], themes: ["joy", "love", "grateful"], focal: "50% 50%" },
  { id: "wise-men", query: "Doré Wise Men Guided by the Star", must: ["wise men", "magi"], title: "The Wise Men Guided by the Star", artist: "Gustave Doré", year: "1866", books: ["MAT"], themes: ["guidance", "hopeful"], focal: "50% 30%" },
  { id: "sermon-mount", query: "Carl Bloch The Sermon on the Mount 1877", title: "The Sermon on the Mount", artist: "Carl Bloch", year: "1877", books: ["MAT", "LUK"], themes: ["guidance", "peace"], focal: "40% 40%" },
  { id: "storm-galilee", query: "Rembrandt Storm on the Sea of Galilee", must: ["storm", "galilee"], title: "The Storm on the Sea of Galilee", artist: "Rembrandt", year: "1633", books: ["MRK", "MAT"], themes: ["anxious", "faith", "peace"], focal: "50% 40%" },
  { id: "walking-water", query: "Aivazovsky Walking on Water", must: ["walking", "po vodam"], title: "Walking on Water", artist: "Ivan Aivazovsky", year: "1888", books: ["MAT", "MRK"], themes: ["faith", "anxious"], focal: "50% 50%" },
  { id: "prodigal-son", query: "Rembrandt Return of the Prodigal Son", must: ["prodigal"], title: "The Return of the Prodigal Son", artist: "Rembrandt", year: "c. 1668", books: ["LUK"], themes: ["forgiveness", "love"], focal: "35% 40%" },
  { id: "raising-lazarus", query: "Raising of Lazarus Sebastiano", must: ["lazarus"], title: "The Raising of Lazarus", artist: "Sebastiano del Piombo", year: "c. 1519", books: ["JHN"], themes: ["grieving", "hopeful"], focal: "50% 45%" },
  { id: "last-supper", query: "Leonardo da Vinci The Last Supper high resolution restored", title: "The Last Supper", artist: "Leonardo da Vinci", year: "c. 1498", books: ["JHN", "LUK", "MAT", "MRK", "1CO"], themes: ["love", "lonely"], focal: "50% 45%" },
  { id: "gethsemane", query: "Carl Bloch Christ in Gethsemane", title: "Christ in Gethsemane", artist: "Carl Bloch", year: "1873", books: ["MAT", "MRK", "LUK"], themes: ["anxious", "strength", "grieving"], focal: "50% 35%" },
  { id: "christ-crucified", query: "Diego Velázquez Christ Crucified Prado", title: "Christ Crucified", artist: "Diego Velázquez", year: "c. 1632", books: ["ISA", "ROM", "GAL"], themes: ["forgiveness", "love"], focal: "50% 30%" },
  { id: "resurrection", query: "Carl Bloch Resurrection", must: ["resurrection"], title: "The Resurrection", artist: "Carl Bloch", year: "1875", books: ["MAT", "1CO", "1PE"], themes: ["hopeful", "joy"], focal: "50% 35%" },
  { id: "noli-me-tangere", query: "Noli me tangere Fra Angelico", must: ["noli"], title: "Noli Me Tangere", artist: "Fra Angelico", year: "c. 1442", books: ["JHN"], themes: ["joy", "grieving"], focal: "50% 50%" },
  { id: "emmaus", query: "Supper at Emmaus Caravaggio", must: ["emmaus"], title: "Supper at Emmaus", artist: "Caravaggio", year: "1601", books: ["LUK"], themes: ["lonely", "faith"], focal: "50% 45%" },
  { id: "thomas", query: "Incredulity of Saint Thomas Caravaggio", must: ["thomas"], title: "The Incredulity of Saint Thomas", artist: "Caravaggio", year: "c. 1602", books: ["JHN"], themes: ["faith"], focal: "50% 45%" },
  { id: "damascus", query: "Conversion on the Way to Damascus Caravaggio", must: ["damascus", "saul", "paul"], title: "The Conversion on the Way to Damascus", artist: "Caravaggio", year: "1601", books: ["ACT"], themes: ["forgiveness", "guidance"], focal: "50% 50%" },
  { id: "pentecost", query: "El Greco Pentecost", must: ["pentecost", "pentecostés", "pentecostes"], title: "Pentecost", artist: "El Greco", year: "c. 1600", books: ["ACT"], themes: ["strength", "joy"], focal: "50% 30%" },
  { id: "paul-writing", query: "Valentin de Boulogne Saint Paul Writing His Epistles", title: "Saint Paul Writing His Epistles", artist: "Valentin de Boulogne", year: "c. 1620", books: [...PAUL, ...GENERAL_EPISTLES], themes: ["guidance", "faith"], focal: "50% 35%" },
  { id: "light-of-world", query: "William Holman Hunt The Light of the World Keble", title: "The Light of the World", artist: "William Holman Hunt", year: "c. 1853", books: ["REV", "JHN"], themes: ["lonely", "guidance", "love"], focal: "50% 35%" },
  { id: "john-patmos", query: "Bosch Saint John Patmos", must: ["patmos"], title: "Saint John on Patmos", artist: "Hieronymus Bosch", year: "c. 1489", books: ["REV"], themes: ["hopeful"], focal: "50% 50%" },
  { id: "plains-of-heaven", query: "John Martin Plains of Heaven", must: ["heaven"], title: "The Plains of Heaven", artist: "John Martin", year: "1853", books: ["REV", "PSA"], themes: ["hopeful", "peace", "grieving"], focal: "50% 50%" },
];
