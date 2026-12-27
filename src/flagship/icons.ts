import {
  Baby, BadgePercent, BedDouble, Briefcase, Bus, Camera, Car, Compass, Crown, FileCheck, Globe, Handshake,
  Headphones, Heart, Map as MapIcon, MapPin, Milestone, Mountain, Palmtree, Plane, ShieldCheck, Ship, Sparkles,
  Star, Stamp, Sun, Ticket, Train, Umbrella, Users, Utensils, Wallet, type LucideIcon,
} from 'lucide-react';

const NAMES: [LucideIcon, string][] = [
  [Plane, 'plane flight flights airplane vol vols'], [BedDouble, 'hotel hotels bed building hebergement'],
  [Stamp, 'visa visas stamp'], [FileCheck, 'passport passeport document file'], [Bus, 'bus coach transfer transfert'],
  [Car, 'car taxi'], [Train, 'train'], [Ship, 'ship cruise boat croisiere'], [Users, 'users group groupe team people'],
  [MapPin, 'pin location map-pin'], [MapIcon, 'map guide itinerary'], [Compass, 'compass explore'],
  [Milestone, 'milestone signpost'], [Headphones, 'headphones headset support phone assistance'],
  [ShieldCheck, 'shield insurance assurance security shield-check'], [Sparkles, 'sparkles luxury premium'],
  [Star, 'star'], [Heart, 'heart honeymoon'], [Globe, 'globe world'], [Briefcase, 'briefcase business'],
  [Ticket, 'ticket tickets'], [Umbrella, 'umbrella beach'], [Palmtree, 'palmtree palm island'], [Sun, 'sun'],
  [Mountain, 'mountain hiking'], [Utensils, 'utensils food restaurant'], [Camera, 'camera photo'],
  [Wallet, 'wallet money payment price'], [BadgePercent, 'percent discount deal'], [Crown, 'crown vip'],
  [Handshake, 'handshake partner'], [Baby, 'baby family'],
];
const ICONS = new Map(NAMES.flatMap(([icon, names]) => names.split(' ').map((n) => [n, icon] as const)));

/** Accepts "plane", "Flight" or an icon's address such as ".../lucide/plane.svg". */
export function iconFor(value: string): LucideIcon | undefined {
  const name = value.toLowerCase().split(/[?#]/)[0].split(/[/:]/).pop()!.replace(/\.\w+$/, '').trim();
  return ICONS.get(name);
}
