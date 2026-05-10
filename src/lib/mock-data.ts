// Mock data used across the UI (frontend-only for now). When MySQL is wired in,
// these shapes map directly to tables: users, trips, stops, activities, etc.

import kyoto from "@/assets/dest-kyoto.jpg";
import marrakech from "@/assets/dest-marrakech.jpg";
import dolomites from "@/assets/dest-dolomites.jpg";
import lisbon from "@/assets/dest-lisbon.jpg";
import coast from "@/assets/hero-coast.jpg";

export const cityImages = { kyoto, marrakech, dolomites, lisbon, coast };

export type City = {
  id: string;
  name: string;
  country: string;
  region: string;
  costIndex: number; // 1-5
  popularity: number; // 1-100
  image: string;
  blurb: string;
};

export const cities: City[] = [
  { id: "c1", name: "Kyoto", country: "Japan", region: "Asia", costIndex: 4, popularity: 92, image: kyoto, blurb: "Temples, tea houses & tranquil bamboo." },
  { id: "c2", name: "Marrakech", country: "Morocco", region: "Africa", costIndex: 2, popularity: 84, image: marrakech, blurb: "Spice-scented souks and golden riads." },
  { id: "c3", name: "Cortina", country: "Italy", region: "Europe", costIndex: 4, popularity: 71, image: dolomites, blurb: "Dolomite peaks reflected in alpine lakes." },
  { id: "c4", name: "Lisbon", country: "Portugal", region: "Europe", costIndex: 3, popularity: 89, image: lisbon, blurb: "Pastel hills, fado nights & yellow trams." },
  { id: "c5", name: "Positano", country: "Italy", region: "Europe", costIndex: 5, popularity: 95, image: coast, blurb: "Cliffside lemon groves on the Amalfi coast." },
  { id: "c6", name: "Oaxaca", country: "Mexico", region: "Americas", costIndex: 2, popularity: 76, image: marrakech, blurb: "Mezcal, mole and mountain markets." },
  { id: "c7", name: "Reykjavík", country: "Iceland", region: "Europe", costIndex: 5, popularity: 68, image: dolomites, blurb: "Geysers, glaciers and aurora skies." },
  { id: "c8", name: "Hoi An", country: "Vietnam", region: "Asia", costIndex: 1, popularity: 82, image: kyoto, blurb: "Lantern-lit lanes by an ancient river." },
];

export type Activity = {
  id: string;
  name: string;
  city: string;
  type: "Sightseeing" | "Food" | "Adventure" | "Culture" | "Nature";
  duration: string;
  cost: number;
  rating: number;
  image: string;
  desc: string;
};

export const activities: Activity[] = [
  { id: "a1", name: "Fushimi Inari at Sunrise", city: "Kyoto", type: "Culture", duration: "3h", cost: 0, rating: 4.9, image: kyoto, desc: "Walk the path of 10,000 vermilion gates before the crowds." },
  { id: "a2", name: "Jemaa el-Fnaa Food Tour", city: "Marrakech", type: "Food", duration: "2h", cost: 35, rating: 4.7, image: marrakech, desc: "Snail soup, tagine, and mint tea by lantern light." },
  { id: "a3", name: "Tre Cime Loop Hike", city: "Cortina", type: "Adventure", duration: "6h", cost: 0, rating: 4.9, image: dolomites, desc: "10 km loop around the Dolomites' iconic three peaks." },
  { id: "a4", name: "Tram 28 & Alfama", city: "Lisbon", type: "Sightseeing", duration: "2h", cost: 4, rating: 4.5, image: lisbon, desc: "Ride the historic yellow tram through old quarters." },
  { id: "a5", name: "Path of the Gods", city: "Positano", type: "Nature", duration: "4h", cost: 0, rating: 4.8, image: coast, desc: "Cliffside trail with sweeping Mediterranean views." },
  { id: "a6", name: "Mole Cooking Class", city: "Oaxaca", type: "Food", duration: "5h", cost: 65, rating: 4.8, image: marrakech, desc: "Hand-grind cacao and chili for a seven-spice mole." },
];

export type Stop = {
  id: string;
  cityId: string;
  start: string;
  end: string;
  activities: string[];
};

export type Trip = {
  id: string;
  name: string;
  description: string;
  start: string;
  end: string;
  cover: string;
  budget: number;
  estimated: number;
  status: "Draft" | "Upcoming" | "Past";
  stops: Stop[];
};

export const trips: Trip[] = [
  {
    id: "t1",
    name: "Mediterranean Mosaic",
    description: "Two weeks tracing the southern coast — sunsets, seafood, and slow trains.",
    start: "2026-06-04",
    end: "2026-06-18",
    cover: coast,
    budget: 3800,
    estimated: 3420,
    status: "Upcoming",
    stops: [
      { id: "s1", cityId: "c5", start: "2026-06-04", end: "2026-06-08", activities: ["a5"] },
      { id: "s2", cityId: "c4", start: "2026-06-09", end: "2026-06-13", activities: ["a4"] },
      { id: "s3", cityId: "c2", start: "2026-06-14", end: "2026-06-18", activities: ["a2"] },
    ],
  },
  {
    id: "t2",
    name: "Honshū Slow Loop",
    description: "Tea ceremonies, mountain ryokans and shinkansen sprints across Japan.",
    start: "2026-10-12",
    end: "2026-10-26",
    cover: kyoto,
    budget: 4500,
    estimated: 4180,
    status: "Upcoming",
    stops: [
      { id: "s4", cityId: "c1", start: "2026-10-12", end: "2026-10-18", activities: ["a1"] },
      { id: "s5", cityId: "c8", start: "2026-10-19", end: "2026-10-26", activities: [] },
    ],
  },
  {
    id: "t3",
    name: "Alpine Escape",
    description: "A long weekend chasing larches and lakes in the Dolomites.",
    start: "2025-09-18",
    end: "2025-09-23",
    cover: dolomites,
    budget: 1600,
    estimated: 1540,
    status: "Past",
    stops: [
      { id: "s6", cityId: "c3", start: "2025-09-18", end: "2025-09-23", activities: ["a3"] },
    ],
  },
];

export type PackingItem = { id: string; label: string; category: "Clothing" | "Documents" | "Electronics" | "Toiletries" | "Other"; packed: boolean };

export const defaultPacking: PackingItem[] = [
  { id: "p1", label: "Passport", category: "Documents", packed: true },
  { id: "p2", label: "Travel insurance card", category: "Documents", packed: false },
  { id: "p3", label: "Linen shirts", category: "Clothing", packed: false },
  { id: "p4", label: "Walking shoes", category: "Clothing", packed: true },
  { id: "p5", label: "Universal adapter", category: "Electronics", packed: false },
  { id: "p6", label: "Camera + 2 batteries", category: "Electronics", packed: false },
  { id: "p7", label: "Sunscreen SPF 50", category: "Toiletries", packed: false },
];

export type Note = { id: string; tripId: string; day?: string; title: string; body: string; created: string };

export const notes: Note[] = [
  { id: "n1", tripId: "t1", day: "Day 2", title: "Hotel check-in code", body: "Riad Yasmine — gate code 4-7-2-1. Hassan arrives at 18:00 with keys.", created: "2026-05-22" },
  { id: "n2", tripId: "t1", title: "Local SIM provider", body: "Vodafone PT — eSIM works at Lisboa airport. €12 for 10 GB / 14 days.", created: "2026-05-19" },
  { id: "n3", tripId: "t1", day: "Day 6", title: "Reservation: Belcanto", body: "20:30, table for 2, jacket recommended. Confirmation #BC-44182.", created: "2026-05-18" },
];
