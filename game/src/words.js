// The orchard dictionary: every word the game accepts, plus the value of
// each letter tile. Words are 3 to 8 letters, all lowercase here and shown
// uppercase on the tiles.

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

export const VOWELS = 'AEIOU';

const RAW_WORDS = `
apple amber anchor apricot arrow autumn acorn alley angel animal answer apron arch area arena arm art ash ask atom aunt axe azure
banana basket beach bean bear berry bird bloom blossom blue boat book branch brave bread breeze bridge bright brook bubble bud butter
cabin cake calm candle canyon carrot castle cat cedar chain chair cherry chest chicken chill chime cider circle city cliff clock cloud clover coast cocoa coffee comet coral corn creek cricket crown crystal cup curl
daisy dance dawn deer delta desert dew diamond diary dice dinner dirt dish dolphin door dove dragon dream drift drum duck dune dusk
eagle early earth echo edge eel egg elder elm ember emerald empty engine enough enter entry equal eraser evening every exact exit eye
fable face fairy falcon fall fancy farm feather fence fern ferry field fig finch fire fish flame flash fleece float flock floor flower flute foam fog forest fork fox frame frost fruit fudge
garden garlic gate gem gentle ghost giant gift ginger giraffe glacier glass gleam glove glow goat gold goose gorilla grain grape grass gravel green grove guitar
habit hail hair hall hammer hamster harbor harvest hat hawk hazel heart hedge hen herb hero hill hint hippo hive hobby hockey hollow honey hook hope horn horse hotel house hover hub hug hut
ice icon idea igloo inch ink inlet inner input insect iris iron island ivory ivy
jade jam jazz jelly jewel job jog join joke journal joy judge juice jump jungle
kale kangaroo keep kettle key kick kid kind king kite kitten kiwi knee knife knot koala
ladder lady lake lamp lantern leaf learn lemon level lilac lily lime linen lion liquid list little lively lizard llama loaf lobster lock log lonely long loop lotus love lucky lullaby lunar lunch lush lynx
magnet mango maple marble march market marsh mask meadow melon melody memory menu merry metal meteor mint mirror mist mitten mocha monkey moon moss motel moth mountain mouse movie mud muffin museum music mustang
nail name napkin narrow nest net never new night noble nod noise noodle north nose note novel nut nylon
oak oasis ocean octopus oil olive onion onyx open opera orange orchard orchid otter oven owl oxen oyster
paddle page paint palace palm panda panel paper parade parcel park parrot party pasta patch path peach peanut pearl pecan pedal penguin pepper petal piano picnic picture pie pig pilot pine pink pioneer pipe pirate pizza planet plant plate plaza plum poem poet polar pond pony pool poppy porch potato powder prairie prism puddle puffin pumpkin puppy purple puzzle
quail quake queen quest quick quiet quilt quiz quote
rabbit raccoon radar radio raft rain rainbow raise ranch rapid raven reach ready realm rebel recipe reed reef relax relic remedy rescue ribbon rice ridge rifle ring ripen ripple river roam robin robot rocket rogue roof rook root rope rose rough round route royal ruby rug ruin rule run rush rust
saddle sage sail salad salmon salon salsa salt sample sand sapphire satin sauce scale scarlet scene school science scout sea seal season seat secret seed seek seep segment select sense series serve seven shade shadow shallow share shark sharp sheep shell shelter shine ship shirt shock shoe shore short shout show shrimp shy sigh sign silent silk silver simple sing sink sister six skate sketch sky sleep slice slide slim slip slope slow small smile smoke smooth snail snake snap snow soap soccer sock soda sofa soft soil solar solid solo song soon sort soup south space spare spark speak spice spider spill spin spirit splash spoon sport spot spring sprout square stable stage stair stamp stand star start state stay steam steel steep stem step stick still sting stir stone stool stoop stop store storm story stove straw stream street string stripe strong studio study stuff stump style sugar suit summer sun sunny sunset super supper surf surge swan swarm sweet swift swim swing syrup
table tack taco tail take tale talk tall tame tango tank tape target tart task taste taxi tea teach team teapot tear tease teddy teen tell tempo ten tend tennis tent term test text thank thaw theater theme thick thief thigh thin thing think third thirst thorn thread three thrill throat throne throw thumb thunder ticket tide tiger tight tile till tilt timber time tin tiny tip tired title toast today toe together toilet token tomato tomb tone tongue tonic tool tooth top topic torch tornado tortoise toss total touch tour towel tower town toy track trade trail train trap trash travel tray tread treat tree trek trend trial tribe trick trio trip troop tropic trot trouble trout truck true trumpet trunk trust truth try tub tube tulip tumble tuna tune tunnel turkey turn turtle tutor tuxedo twig twin twist type
ugly uncle under undo union unique unit unite unity universe unknown unlock unpack until unzip update uphill upon upper urban urge usage use useful usual utensil
vacant vacuum valley value vanilla vapor vase vast vault velvet vendor venture venue verse vessel vest veteran veto vial vibrant video view villa village vine vintage vinyl violet violin virtual virus visa vision visit visual vital vivid vocal voice volcano volume vote vowel voyage
wagon waist wait wake walk wall walnut wander want warm warn wash wasp watch water wave wax way weak wealth wear weave wedge weed week weigh weird welcome well west whale wheat wheel when where whip whisper white whole wide wig wild willow win wind window wine wing wink winter wipe wire wisdom wise wish witch with witness witty wolf woman wonder wood wool word work world worm worry worth woven wrap wrist write wrong
xray xylem xenon
yacht yard yarn yawn year yeast yellow yes yet yield yoga yogurt yolk young youth
zebra zero zest zigzag zinc zip zone zoo zoom
`;

export const WORDS = RAW_WORDS.trim().split(/\s+/).map((word) => word.toUpperCase());

export const WORD_SET = new Set(WORDS);

const BY_FIRST_LETTER = new Map();
for (const word of WORDS) {
  const first = word[0];
  if (!BY_FIRST_LETTER.has(first)) BY_FIRST_LETTER.set(first, []);
  BY_FIRST_LETTER.get(first).push(word);
}

export function isOrchardWord(word) {
  return WORD_SET.has(word);
}

export function wordsStartingWith(letter) {
  return BY_FIRST_LETTER.get(letter) ?? [];
}

export function vowelCount(word) {
  let count = 0;
  for (const letter of word) if (VOWELS.includes(letter)) count += 1;
  return count;
}

/** An echo pair: the same letter twice with exactly one letter between. */
export function hasEchoPair(word) {
  for (let i = 0; i + 2 < word.length; i += 1) {
    if (word[i] === word[i + 2]) return true;
  }
  return false;
}

export function hasDoubleLetter(word) {
  for (let i = 0; i + 1 < word.length; i += 1) {
    if (word[i] === word[i + 1]) return true;
  }
  return false;
}

export function letterScore(word) {
  let total = 0;
  for (const letter of word) total += LETTER_VALUES[letter] ?? 0;
  return total;
}
