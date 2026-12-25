export interface GiftSpec {
  id: 'creami' | 'kitchenaid';
  order: number;
  label: string;
  wrapTheme: 'crimson' | 'emerald';
  hitsRequired: number;
  hitReactions: string[];
  title: string;
  subtitle: string;
  amazonUrl: string;
  imagePath: string;
  imageAlt: string;
}

export const GIFTS: GiftSpec[] = [
  {
    id: 'creami',
    order: 1,
    label: 'Gift #1',
    wrapTheme: 'crimson',
    hitsRequired: 5,
    hitReactions: [
      'CRACK! ❄️',
      'ICE CHIPS FLYING! 🧊',
      'BIG CRACKS! 💎',
      'ONE MORE SMASH! ☄️',
      'SHATTERED! 💥',
    ],
    title: 'Ninja CREAMi 7-in-1 Ice Cream Maker',
    subtitle: 'Ice Cream, Gelato, Sorbet, Milkshakes & Mix-Ins',
    amazonUrl: 'https://a.co/d/0bdB5mWR',
    imagePath: '/images/ninja-creami.jpg',
    imageAlt: 'Ninja CREAMi 7-in-1 Ice Cream Maker',
  },
  {
    id: 'kitchenaid',
    order: 2,
    label: 'Gift #2',
    wrapTheme: 'emerald',
    hitsRequired: 5,
    hitReactions: [
      'BONK! 🧊',
      'HEAVY BOX! 💪',
      'ALMOST THROUGH! 💎',
      'ONE MORE SMASH! ☄️',
      'SHATTERED! 💥',
    ],
    title: 'KitchenAid Artisan 5-Qt Stand Mixer',
    subtitle: 'Classic White · Tilt-Head · Includes Pouring Shield',
    amazonUrl: 'https://www.amazon.com/dp/B00005UP2K?ref=fed_share',
    imagePath: '/images/kitchenaid-mixer.jpg',
    imageAlt: 'KitchenAid Artisan 5-Qt Tilt-Head Stand Mixer in White',
  },
];
