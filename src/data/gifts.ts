export interface GiftSpec {
  id: 'creami' | 'kitchenaid';
  order: number;
  boxCode: string;
  boxTagline: string;
  boxClue: string;
  wrapTheme: 'crimson' | 'evergreen';
  hitsRequired: number;
  hitReactions: string[];
  ripPrompt: string;
  brand: string;
  title: string;
  model: string;
  color: string;
  shortTagline: string;
  amazonUrl: string;
  imagePath: string;
  imageAlt: string;
  badgeText: string;
  highlights: string[];
  personalNote: (recipientName: string) => string;
}

export const GIFTS: GiftSpec[] = [
  {
    id: 'creami',
    order: 1,
    boxCode: 'BOX #01 · SPECIAL DELIVERY',
    boxTagline: 'The Midnight Craving Box',
    boxClue: 'Clue: Best enjoyed with a spoon...',
    wrapTheme: 'crimson',
    hitsRequired: 5,
    hitReactions: [
      'THWACK! 🎀 That tape is putting up a fight!',
      'Wait... why does this box feel chilly?! ❄️',
      'Ooh, something sleek is peeking through! ✨',
      'Ribbon is flying off — keep going! 🍨',
      'SEAL CRACKED! Time to rip it wide open! 💥',
    ],
    ripPrompt: 'Slide across the ribbon to rip open!',
    brand: 'NINJA',
    title: 'Ninja CREAMi 7-in-1 Ice Cream Maker',
    model: 'Model NC299AMZ · Silver & Black',
    color: 'Brushed Silver / Black',
    shortTagline: 'Transforms frozen bases into ice cream, gelato, sorbet & milkshakes at a button touch.',
    amazonUrl: 'https://a.co/d/0bdB5mWR',
    imagePath: '/images/ninja-creami.jpg',
    imageAlt: 'Ninja CREAMi 7-in-1 Ice Cream Maker (NC299AMZ)',
    badgeText: '7 ONE-TOUCH PROGRAMS',
    highlights: [
      'Ice Cream, Gelato, Sorbet & Milkshakes',
      'Smoothie Bowls, Lite Ice Cream & Mix-Ins',
      'Creamify™ Technology + Re-Spin Function',
      'Includes Pint Container & Lid · Dishwasher Safe',
    ],
    personalNote: (name: string) =>
      `Get those pints in the freezer, ${name}! From late-night gelato and crazy mix-ins to healthy smoothie bowls, dessert nights just leveled up big time.`,
  },
  {
    id: 'kitchenaid',
    order: 2,
    boxCode: 'BOX #02 · HEAVY LIFTING',
    boxTagline: 'The Countertop Icon Box',
    boxClue: 'Clue: Warning — seriously heavy box!',
    wrapTheme: 'evergreen',
    hitsRequired: 5,
    hitReactions: [
      'BONK! 📦 Whoa, this box weighs a TON!',
      'Careful — do NOT drop this one on your foot! 😅',
      'Hear that gleaming stainless steel inside?! ✨',
      'One more whack and the paper is toast! 🍪',
      'LID IS LOOSE! Rip that wrapping paper off! 🔥',
    ],
    ripPrompt: 'Swipe the golden seam to tear it open!',
    brand: 'KITCHENAID',
    title: 'KitchenAid Artisan 5-Qt Tilt-Head Stand Mixer',
    model: 'Model KSM150PS · Classic White',
    color: 'Gloss White',
    shortTagline: 'Includes Pouring Shield for mess-free mixing, 10 speed settings & iconic tilt-head design.',
    amazonUrl: 'https://www.amazon.com/dp/B00005UP2K?ref=fed_share',
    imagePath: '/images/kitchenaid-mixer.jpg',
    imageAlt: 'KitchenAid Artisan 5-Qt Tilt-Head Stand Mixer in White (KSM150PS)',
    badgeText: '5-QT ARTISAN EDITION',
    highlights: [
      '5-Qt Polished Stainless Steel Bowl (up to 9 dozen cookies!)',
      'Includes Pouring Shield for Mess-Free Mixing',
      '10 Speed Settings + Easy Tilt-Head Design',
      'Iconic White Finish + Multi-Attachment Power Hub',
    ],
    personalNote: (name: string) =>
      `A true kitchen centerpiece for you two, ${name}! May it whip up endless batches of Christmas cookies, fresh pasta, whipped cream, and homemade bread.`,
  },
];

export interface GreetingProfile {
  displayName: string;
  headline: string;
  subline: string;
  tagLabel: string;
}

export function getGreetingForName(rawName: string): GreetingProfile {
  const cleaned = rawName.trim();
  const lower = cleaned.toLowerCase();

  if (!cleaned || lower === 'both' || lower === 'caroline & ronan' || lower === 'caroline and ronan') {
    return {
      displayName: 'Caroline & Ronan',
      headline: 'Merry Christmas, Caroline & Ronan!',
      subline: 'Two big boxes shipped straight to your doorstep from Michael & Mackenzie — whack & rip them open below!',
      tagLabel: 'Caroline & Ronan',
    };
  }

  if (lower.includes('caroline')) {
    return {
      displayName: cleaned,
      headline: `Merry Christmas, ${cleaned}!`,
      subline: 'Best sister ever deserves virtual wrapping paper since Amazon beat us to the porch. Love, Michael & Mackenzie!',
      tagLabel: cleaned,
    };
  }

  if (lower.includes('ronan')) {
    return {
      displayName: cleaned,
      headline: `Merry Christmas, ${cleaned}!`,
      subline: 'Hope you brought your muscles — Box #2 is a heavyweight! Go ahead and smash these presents open. Love, Michael & Mackenzie!',
      tagLabel: cleaned,
    };
  }

  if (lower.includes('michael') || lower.includes('mackenzie')) {
    return {
      displayName: cleaned,
      headline: `Hey Santa (${cleaned})! 🎅`,
      subline: 'Quality-checking Caroline & Ronan’s Christmas reveal before they tear into it? Go ahead and test-rip the boxes!',
      tagLabel: `${cleaned} (VIP Elf)`,
    };
  }

  return {
    displayName: cleaned,
    headline: `Merry Christmas, ${cleaned}!`,
    subline: 'Helping Caroline & Ronan unwrap their gifts from Michael & Mackenzie? Step right up and tear into the boxes!',
    tagLabel: cleaned,
  };
}
