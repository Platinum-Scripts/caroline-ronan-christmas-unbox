export interface GiftSpec {
  id: 'creami' | 'kitchenaid';
  order: number;
  boxCode: string;
  boxTagline: string;
  boxClue: string;
  movieRef: string;
  wrapTheme: 'crimson' | 'emerald';
  iceImagePath: string;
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
    boxCode: 'ICE BLOCK #01 · NORTH POLE EXPRESS',
    boxTagline: 'The Glacier Treat Cube',
    boxClue: 'Clue: Even Buddy the Elf would put syrup on what this makes...',
    movieRef: 'Elf & Frosty Edition',
    wrapTheme: 'crimson',
    iceImagePath: '/images/ice-gift-crimson.jpg',
    hitsRequired: 5,
    hitReactions: [
      'CRACK! ❄️ "The best way to spread Christmas cheer is smashing ice loud for all to hear!"',
      'SHATTER! ⛄ Wait... why is this present ALREADY freezing cold?!',
      'WHOA! 💎 "SANTA!! I KNOW HIM!" — big cracks spreading fast!',
      'ONE MORE SNOWBALL! ☄️ That red ribbon is about to burst free!',
      'ICE SHATTERED! 💥 The frozen present is free — now RIP IT OPEN!',
    ],
    ripPrompt: 'Slide across the golden ribbon to rip open!',
    brand: 'NINJA',
    title: 'Ninja CREAMi 7-in-1 Ice Cream Maker',
    model: 'Model NC299AMZ · Brushed Silver & Black',
    color: 'Brushed Silver / Black',
    shortTagline:
      'Transforms frozen bases into ice cream, gelato, sorbet & milkshakes at a button touch — from healthy to indulgent.',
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
      `Get those pints in the freezer, ${name}! From late-night gelato and crazy mix-ins to snowy smoothie bowls, dessert nights just got North Pole magical.`,
  },
  {
    id: 'kitchenaid',
    order: 2,
    boxCode: 'ICE BLOCK #02 · MAJOR AWARD',
    boxTagline: 'The Heavyweight Wonder Cube',
    boxClue: 'Clue: "Fra-gee-lay... must be Italian!" (And seriously heavy!)',
    movieRef: 'Polar Express & Home Alone Edition',
    wrapTheme: 'emerald',
    iceImagePath: '/images/ice-gift-emerald.jpg',
    hitsRequired: 5,
    hitReactions: [
      'BONK! 🧊 "Careful — you’ll shoot your eye out!" That ice is THICK!',
      'SMASH! ❄️ "Keep the change, ya filthy animal!" — chunks flying everywhere!',
      'CLANG! 🔔 Hear that silver Polar Express bell ringing inside?!',
      'ALMOST THROUGH! ☄️ "It’s a major award!" Give it one final snowball!',
      'ICE SHATTERED! 💥 Present freed from the glacier — RIP IT OPEN!',
    ],
    ripPrompt: 'Swipe the ribbon to tear off the wrapping!',
    brand: 'KITCHENAID',
    title: 'KitchenAid Artisan 5-Qt Tilt-Head Stand Mixer',
    model: 'Model KSM150PS · Classic Gloss White',
    color: 'Gloss White',
    shortTagline:
      'Includes Pouring Shield for mess-free mixing, 10 speed settings & iconic tilt-head design.',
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
      `A true kitchen centerpiece for you two, ${name}! May it whip up endless batches of Santa’s cookies, hot-cocoa whipped cream, fresh pasta, and homemade bread.`,
  },
];

export interface GreetingProfile {
  displayName: string;
  headline: string;
  subline: string;
  tagLabel: string;
  ticketNumber: string;
}

export function getGreetingForName(rawName: string): GreetingProfile {
  const cleaned = rawName.trim();
  const lower = cleaned.toLowerCase();

  if (!cleaned || lower === 'both' || lower === 'caroline & ronan' || lower === 'caroline and ronan') {
    return {
      displayName: 'Caroline & Ronan',
      headline: 'All Aboard, Caroline & Ronan!',
      subline:
        'Amazon dropped two big gifts straight on your porch before we could wrap them — so Michael & Mackenzie froze them in North Pole ice blocks for you to smash open!',
      tagLabel: 'Caroline & Ronan',
      ticketNumber: 'BELIEVE · #1225',
    };
  }

  if (lower.includes('caroline')) {
    return {
      displayName: cleaned,
      headline: `All Aboard, ${cleaned}!`,
      subline:
        'Best sister ever gets the VIP Golden Ticket! Amazon beat us to the porch, so Michael & Mackenzie froze your presents in North Pole ice for you to shatter open!',
      tagLabel: cleaned,
      ticketNumber: 'SISTER VIP · #1225',
    };
  }

  if (lower.includes('ronan')) {
    return {
      displayName: cleaned,
      headline: `All Aboard, ${cleaned}!`,
      subline:
        'Hope you brought your snowball-throwing arm — Block #2 is a heavyweight! Smash the ice and rip open your surprises from Michael & Mackenzie!',
      tagLabel: cleaned,
      ticketNumber: 'SNOWBALL PRO · #1225',
    };
  }

  if (lower.includes('michael') || lower.includes('mackenzie')) {
    return {
      displayName: cleaned,
      headline: `Head Elf ${cleaned} Reporting In! 🎅`,
      subline:
        'Inspecting Caroline & Ronan’s frozen North Pole presents before Christmas morning? Go ahead and test-smash the ice blocks!',
      tagLabel: `${cleaned} (Head Elf)`,
      ticketNumber: 'WORKSHOP VIP · #0001',
    };
  }

  return {
    displayName: cleaned,
    headline: `Merry Christmas, ${cleaned}!`,
    subline:
      'Helping Caroline & Ronan smash open their North Pole ice-block gifts from Michael & Mackenzie? Grab a snowball and let it fly!',
    tagLabel: cleaned,
    ticketNumber: 'GUEST PASS · #1225',
  };
}
