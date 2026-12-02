"use client";

import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  MapPin,
  ShoppingCart,
  Truck,
  Store,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  Building2,
  Search,
  ArrowLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Menu,
  X,
  Home,
  Layers,
  UserCheck,
  Phone,
  Edit3,
  LogOut,
} from "lucide-react";

const AVN_BASE = {
  name: "AVN Enterprises Hub (Pal Colony, Khirwa Road, Near Tarawati Hospital, Kanker Khera, Meerut)",
  lat: 29.0265,
  lng: 77.6738,
};

const PARTNER_PROFILE_KEY = "avn_partner_profile_v2";

interface PartnerProfile {
  name: string;
  phone: string;
  address: string;
  distanceKm: number;
}

type ProductCategory =
  | "Party Sharty Bricks"
  | "Tub Shub"
  | "Ice Cream Cakes"
  | "Cups & Sundaes"
  | "MaxYum Gold"
  | "Cones"
  | "Kulfi Baaz"
  | "Chocobar"
  | "Novelties & Candy";

interface ProductItem {
  id: number;
  name: string;
  category: ProductCategory;
  mrp: number;
  wholesaleRate: number;
  unit: string;
  packSize: number;
}

const ALL_CATEGORIES: Array<"All" | ProductCategory> = [
  "All",
  "Party Sharty Bricks",
  "Tub Shub",
  "Ice Cream Cakes",
  "Cups & Sundaes",
  "MaxYum Gold",
  "Cones",
  "Kulfi Baaz",
  "Chocobar",
  "Novelties & Candy",
];

// Mandap / Event ke liye sirf bulk bricks, tubs & cakes
const MANDAP_ALLOWED_CATEGORIES: ProductCategory[] = [
  "Party Sharty Bricks",
  "Tub Shub",
  "Ice Cream Cakes",
];

const MANDAP_FILTER_TABS: Array<"All" | ProductCategory> = [
  "All",
  "Party Sharty Bricks",
  "Tub Shub",
  "Ice Cream Cakes",
];

// Google Classroom style circular badge colors for each category
const CATEGORY_BADGES: Record<
  "All" | ProductCategory,
  { letter: string; bg: string; text: string }
> = {
  All: { letter: "A", bg: "bg-red-500/20 border-red-400/50", text: "text-red-300" },
  "Party Sharty Bricks": {
    letter: "P",
    bg: "bg-amber-500/20 border-amber-400/50",
    text: "text-amber-300",
  },
  "Tub Shub": {
    letter: "T",
    bg: "bg-emerald-500/20 border-emerald-400/50",
    text: "text-emerald-300",
  },
  "Ice Cream Cakes": {
    letter: "I",
    bg: "bg-pink-500/20 border-pink-400/50",
    text: "text-pink-300",
  },
  "Cups & Sundaes": {
    letter: "C",
    bg: "bg-cyan-500/20 border-cyan-400/50",
    text: "text-cyan-300",
  },
  "MaxYum Gold": {
    letter: "M",
    bg: "bg-yellow-500/20 border-yellow-400/50",
    text: "text-yellow-300",
  },
  Cones: {
    letter: "C",
    bg: "bg-orange-500/20 border-orange-400/50",
    text: "text-orange-300",
  },
  "Kulfi Baaz": {
    letter: "K",
    bg: "bg-lime-500/20 border-lime-400/50",
    text: "text-lime-300",
  },
  Chocobar: {
    letter: "C",
    bg: "bg-purple-500/20 border-purple-400/50",
    text: "text-purple-300",
  },
  "Novelties & Candy": {
    letter: "N",
    bg: "bg-sky-500/20 border-sky-400/50",
    text: "text-sky-300",
  },
};

const PRODUCTS: ProductItem[] = [
  // Party Sharty Bricks (700ml+700ml & Saver Packs)
  { id: 701, name: "Tajmahal Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 360, wholesaleRate: 255, unit: "Box (6 Packs)", packSize: 6 },
  { id: 702, name: "Kesar Pista Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 340, wholesaleRate: 240, unit: "Box (6 Packs)", packSize: 6 },
  { id: 703, name: "Rajwadi Dry Fruits Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 329, wholesaleRate: 232, unit: "Box (6 Packs)", packSize: 6 },
  { id: 704, name: "Rabdi Kulfi Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 320, wholesaleRate: 226, unit: "Box (6 Packs)", packSize: 6 },
  { id: 705, name: "Chocolate Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 304, wholesaleRate: 215, unit: "Box (6 Packs)", packSize: 6 },
  { id: 706, name: "Chhappan Bhog Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 304, wholesaleRate: 215, unit: "Box (6 Packs)", packSize: 6 },
  { id: 707, name: "American Bites Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 294, wholesaleRate: 208, unit: "Box (6 Packs)", packSize: 6 },
  { id: 708, name: "Kaju Draksh Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 286, wholesaleRate: 202, unit: "Box (6 Packs)", packSize: 6 },
  { id: 709, name: "Chocolate Choco Chips Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 286, wholesaleRate: 202, unit: "Box (6 Packs)", packSize: 6 },
  { id: 710, name: "Black Currant & Raisins Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 290, wholesaleRate: 205, unit: "Box (6 Packs)", packSize: 6 },
  { id: 711, name: "Mango Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 286, wholesaleRate: 202, unit: "Box (6 Packs)", packSize: 6 },
  { id: 712, name: "Butterscotch Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 250, wholesaleRate: 176, unit: "Box (6 Packs)", packSize: 6 },
  { id: 713, name: "Tutti Frutti Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 250, wholesaleRate: 176, unit: "Box (6 Packs)", packSize: 6 },
  { id: 714, name: "Strawberry Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 214, wholesaleRate: 150, unit: "Box (6 Packs)", packSize: 6 },
  { id: 715, name: "Vanilla Brick (700ml+700ml)", category: "Party Sharty Bricks", mrp: 206, wholesaleRate: 145, unit: "Box (6 Packs)", packSize: 6 },
  { id: 716, name: "Swiss Cake Saver Pack (700+300ml)", category: "Party Sharty Bricks", mrp: 223, wholesaleRate: 158, unit: "Box (6 Packs)", packSize: 6 },
  { id: 717, name: "American Bites Saver Pack (700+400ml)", category: "Party Sharty Bricks", mrp: 178, wholesaleRate: 126, unit: "Box (6 Packs)", packSize: 6 },
  { id: 718, name: "Butterscotch Saver Pack (700+400ml)", category: "Party Sharty Bricks", mrp: 160, wholesaleRate: 113, unit: "Box (6 Packs)", packSize: 6 },
  { id: 719, name: "Vanilla Saver Pack (700+400ml)", category: "Party Sharty Bricks", mrp: 143, wholesaleRate: 101, unit: "Box (6 Packs)", packSize: 6 },

  // Tub Shub
  { id: 801, name: "Choco Brownie Fudge Tub 700ml", category: "Tub Shub", mrp: 267, wholesaleRate: 188, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 802, name: "Rajbhog Sundae Tub 700ml", category: "Tub Shub", mrp: 223, wholesaleRate: 158, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 803, name: "Shahi Kulfi Tub 700ml", category: "Tub Shub", mrp: 223, wholesaleRate: 158, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 804, name: "Biscoff Tub 700ml", category: "Tub Shub", mrp: 223, wholesaleRate: 158, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 805, name: "French Vanilla Tub 700ml", category: "Tub Shub", mrp: 178, wholesaleRate: 126, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 806, name: "American Bites Tub 1000ml", category: "Tub Shub", mrp: 250, wholesaleRate: 176, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 807, name: "Crunchy Butterscotch Tub 1000ml", category: "Tub Shub", mrp: 223, wholesaleRate: 158, unit: "Box (6 Tubs)", packSize: 6 },
  { id: 808, name: "Shahi Tukda Tub 250ml", category: "Tub Shub", mrp: 89, wholesaleRate: 63, unit: "Box (12 Tubs)", packSize: 12 },
  { id: 809, name: "Rose Falooda Tub 250ml", category: "Tub Shub", mrp: 89, wholesaleRate: 63, unit: "Box (12 Tubs)", packSize: 12 },
  { id: 810, name: "Chocolate Ganache Tub 250ml", category: "Tub Shub", mrp: 89, wholesaleRate: 63, unit: "Box (12 Tubs)", packSize: 12 },

  // Ice Cream Cakes (500ml)
  { id: 901, name: "Pistachio Cake 500ml", category: "Ice Cream Cakes", mrp: 428, wholesaleRate: 305, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 902, name: "Biscoff Cake 500ml", category: "Ice Cream Cakes", mrp: 400, wholesaleRate: 285, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 903, name: "Hazelnut Rocher Cake 500ml", category: "Ice Cream Cakes", mrp: 356, wholesaleRate: 252, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 904, name: "Raspberry Vanilla Cake 500ml", category: "Ice Cream Cakes", mrp: 312, wholesaleRate: 220, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 905, name: "Italian Cassata Cake 500ml", category: "Ice Cream Cakes", mrp: 312, wholesaleRate: 220, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 906, name: "Red Velvet Cake 500ml", category: "Ice Cream Cakes", mrp: 312, wholesaleRate: 220, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 907, name: "Golden Fantasy Cake 500ml", category: "Ice Cream Cakes", mrp: 312, wholesaleRate: 220, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 908, name: "Choco Truffle Cake 500ml", category: "Ice Cream Cakes", mrp: 312, wholesaleRate: 220, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 909, name: "American Delight Cake 500ml", category: "Ice Cream Cakes", mrp: 267, wholesaleRate: 188, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 910, name: "Butterscotch Cake 500ml", category: "Ice Cream Cakes", mrp: 267, wholesaleRate: 188, unit: "Box (4 Cakes)", packSize: 4 },
  { id: 911, name: "Black Forest Cake 500ml", category: "Ice Cream Cakes", mrp: 267, wholesaleRate: 188, unit: "Box (4 Cakes)", packSize: 4 },

  // Sundae Cups, Cup Masti & Premium Cups
  { id: 951, name: "Choco Brownie Sundae 125ml", category: "Cups & Sundaes", mrp: 45, wholesaleRate: 32, unit: "Box (16 Cups)", packSize: 16 },
  { id: 952, name: "Super Duper Sundae 125ml", category: "Cups & Sundaes", mrp: 36, wholesaleRate: 26, unit: "Box (16 Cups)", packSize: 16 },
  { id: 953, name: "Strawberry Sundae 125ml", category: "Cups & Sundaes", mrp: 36, wholesaleRate: 26, unit: "Box (16 Cups)", packSize: 16 },
  { id: 954, name: "Trixy Brownie Sundae 90ml", category: "Cups & Sundaes", mrp: 31, wholesaleRate: 22, unit: "Box (20 Cups)", packSize: 20 },
  { id: 955, name: "No Added Sugar Chocolate Cup 100ml", category: "Cups & Sundaes", mrp: 63, wholesaleRate: 45, unit: "Box (16 Cups)", packSize: 16 },
  { id: 956, name: "Probiotic Tender Coconut Cup 100ml", category: "Cups & Sundaes", mrp: 45, wholesaleRate: 32, unit: "Box (16 Cups)", packSize: 16 },
  { id: 957, name: "Shahi Tukda Premium Cup 100ml", category: "Cups & Sundaes", mrp: 45, wholesaleRate: 32, unit: "Box (16 Cups)", packSize: 16 },
  { id: 958, name: "Rose Falooda Premium Cup 100ml", category: "Cups & Sundaes", mrp: 45, wholesaleRate: 32, unit: "Box (16 Cups)", packSize: 16 },
  { id: 959, name: "No Sugar Vanilla Cup 100ml", category: "Cups & Sundaes", mrp: 36, wholesaleRate: 26, unit: "Box (16 Cups)", packSize: 16 },
  { id: 960, name: "Rajwadi Dry Fruit Cup 100ml", category: "Cups & Sundaes", mrp: 36, wholesaleRate: 26, unit: "Box (20 Cups)", packSize: 20 },
  { id: 961, name: "Rajbhog Cup 90ml", category: "Cups & Sundaes", mrp: 27, wholesaleRate: 19, unit: "Box (24 Cups)", packSize: 24 },
  { id: 962, name: "American Bites Cup 90ml", category: "Cups & Sundaes", mrp: 27, wholesaleRate: 19, unit: "Box (24 Cups)", packSize: 24 },
  { id: 963, name: "Chocolate Cup 90ml", category: "Cups & Sundaes", mrp: 27, wholesaleRate: 19, unit: "Box (24 Cups)", packSize: 24 },
  { id: 964, name: "Butterscotch Cup 90ml", category: "Cups & Sundaes", mrp: 22, wholesaleRate: 15.5, unit: "Box (24 Cups)", packSize: 24 },
  { id: 965, name: "Vanilla Cup 90ml", category: "Cups & Sundaes", mrp: 18, wholesaleRate: 13, unit: "Box (30 Cups)", packSize: 30 },

  // MaxYum Gold & Delight
  { id: 101, name: "MaxYum Gold Dark Chocolate 80ml", category: "MaxYum Gold", mrp: 72, wholesaleRate: 52, unit: "Box (12 Pcs)", packSize: 12 },
  { id: 102, name: "MaxYum Hazelnut 80ml", category: "MaxYum Gold", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 103, name: "MaxYum Almond 80ml", category: "MaxYum Gold", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 104, name: "Red Velvet 60ml", category: "MaxYum Gold", mrp: 31, wholesaleRate: 22, unit: "Box (20 Pcs)", packSize: 20 },
  { id: 105, name: "Mocha Chocobar 60ml", category: "MaxYum Gold", mrp: 31, wholesaleRate: 22, unit: "Box (20 Pcs)", packSize: 20 },
  { id: 106, name: "Mango Magic 60ml", category: "MaxYum Gold", mrp: 27, wholesaleRate: 19, unit: "Box (20 Pcs)", packSize: 20 },

  // Cones
  { id: 201, name: "MaxYum Dark Chocolate Cone 120ml", category: "Cones", mrp: 72, wholesaleRate: 52, unit: "Box (12 Pcs)", packSize: 12 },
  { id: 202, name: "MaxYum Tiramisu Cone 120ml", category: "Cones", mrp: 72, wholesaleRate: 52, unit: "Box (12 Pcs)", packSize: 12 },
  { id: 203, name: "Hazelnut Cone 110ml", category: "Cones", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 204, name: "Belgian Choco Disc Cone 110ml", category: "Cones", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 205, name: "Strawberry Center Surprise Cone 110ml", category: "Cones", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 206, name: "Badam Pista Cone 110ml", category: "Cones", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 207, name: "Kulfi Cone 110ml", category: "Cones", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 208, name: "Rajwadi Cone 110ml", category: "Cones", mrp: 45, wholesaleRate: 32, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 209, name: "Chocolate Cone 110ml", category: "Cones", mrp: 31, wholesaleRate: 22, unit: "Box (20 Pcs)", packSize: 20 },
  { id: 210, name: "Cookie Chips Cone 110ml", category: "Cones", mrp: 36, wholesaleRate: 26, unit: "Box (20 Pcs)", packSize: 20 },
  { id: 211, name: "Butterscotch Cone 110ml", category: "Cones", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 212, name: "Nutty French Vanilla Cone 60ml", category: "Cones", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },

  // Kulfi Baaz
  { id: 301, name: "Raj Bhog Kulfi 50ml", category: "Kulfi Baaz", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 302, name: "Slurpy Kulfi 50ml", category: "Kulfi Baaz", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 303, name: "Special Kulfi 50ml", category: "Kulfi Baaz", mrp: 31, wholesaleRate: 22, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 304, name: "Sugar Free Kulfi 50ml", category: "Kulfi Baaz", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 305, name: "Rabdi Khoya Kulfi 50ml", category: "Kulfi Baaz", mrp: 36, wholesaleRate: 26, unit: "Box (20 Pcs)", packSize: 20 },
  { id: 306, name: "Malaidar Kulfi 50ml", category: "Kulfi Baaz", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 307, name: "Matka Kulfi 90ml", category: "Kulfi Baaz", mrp: 54, wholesaleRate: 39, unit: "Crate (16 Pcs)", packSize: 16 },
  { id: 308, name: "Shahi Mewa 50ml", category: "Kulfi Baaz", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 309, name: "Pista 25ml", category: "Kulfi Baaz", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },
  { id: 310, name: "Cotton Candy 110ml", category: "Kulfi Baaz", mrp: 36, wholesaleRate: 26, unit: "Box (20 Pcs)", packSize: 20 },

  // Chocobar
  { id: 401, name: "Maha Chocobar 65ml", category: "Chocobar", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 402, name: "Krunchy Twist 60ml", category: "Chocobar", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 403, name: "Choco Surprize 65ml", category: "Chocobar", mrp: 31, wholesaleRate: 22, unit: "Box (20 Pcs)", packSize: 20 },
  { id: 404, name: "Rocky Road 50ml", category: "Chocobar", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 405, name: "Krunch Munch 30ml", category: "Chocobar", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },
  { id: 406, name: "Chocobar 35ml", category: "Chocobar", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },
  { id: 407, name: "Choco Vanilla 35ml", category: "Chocobar", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },

  // Novelties, Sorbet, Kids Carnival & Ice Candy
  { id: 501, name: "Cassata 125ml", category: "Novelties & Candy", mrp: 54, wholesaleRate: 39, unit: "Box (16 Pcs)", packSize: 16 },
  { id: 502, name: "Chocolate Sandwich 80ml", category: "Novelties & Candy", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 503, name: "Mango Vanilla Duet 60ml", category: "Novelties & Candy", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 504, name: "Waaah Aam 70ml (Sorbet)", category: "Novelties & Candy", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 505, name: "Waaah Masala Guava 70ml (Sorbet)", category: "Novelties & Candy", mrp: 27, wholesaleRate: 19, unit: "Box (24 Pcs)", packSize: 24 },
  { id: 601, name: "Water Melon 60ml", category: "Novelties & Candy", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 602, name: "Fun Wheel 60ml", category: "Novelties & Candy", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 603, name: "KalaKhatta 55ml", category: "Novelties & Candy", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },
  { id: 604, name: "Chatkara 50ml", category: "Novelties & Candy", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 605, name: "Maha Orange 55ml", category: "Novelties & Candy", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },
  { id: 606, name: "Blue Masti 50ml", category: "Novelties & Candy", mrp: 9, wholesaleRate: 6.5, unit: "Box (40 Pcs)", packSize: 40 },
  { id: 607, name: "Kachcha Pakka Aam 50ml", category: "Novelties & Candy", mrp: 13, wholesaleRate: 9.5, unit: "Box (36 Pcs)", packSize: 36 },
  { id: 608, name: "Strawberry Double 55ml", category: "Novelties & Candy", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
  { id: 609, name: "Mango Double 55ml", category: "Novelties & Candy", mrp: 18, wholesaleRate: 13, unit: "Box (30 Pcs)", packSize: 30 },
];

// Customer ke khud ke likhe address se distance estimate karne ke liye
function estimateDistanceFromAddress(addr: string): number {
  const a = addr.toLowerCase();
  if (
    a.includes("pal colony") ||
    a.includes("khirwa road") ||
    a.includes("tarawati") ||
    a.includes("kanker khera") ||
    a.includes("kankerkhera") ||
    a.includes("jeori")
  ) {
    return 1.5;
  }
  if (
    a.includes("khirwa jalalpur") ||
    a.includes("jalalpur") ||
    a.includes("dabathwa") ||
    a.includes("modipuram") ||
    a.includes("pallavpuram") ||
    a.includes("armonia") ||
    a.includes("bypass") ||
    a.includes("rohta")
  ) {
    return 5.0;
  }
  if (
    a.includes("daurala") ||
    a.includes("kakkepur") ||
    a.includes("madhiyai") ||
    a.includes("gandhi bagh") ||
    a.includes("begum bridge") ||
    a.includes("shastri nagar")
  ) {
    return 9.0;
  }
  if (
    a.includes("sardhana") ||
    a.includes("sakoti") ||
    a.includes("bhuni") ||
    a.includes("chhur")
  ) {
    return 14.0;
  }
  return 3.5;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(0.5, Number((R * c * 1.25).toFixed(1)));
}

export default function AVNPartnerPortal() {
  // Partner ID / Registration State
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Form states for creating / editing Partner ID (Customer khud apna address dalega)
  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regDistanceKm, setRegDistanceKm] = useState<number>(2);
  const [gpsStatus, setGpsStatus] = useState("");
  const [regError, setRegError] = useState("");

  // Custom Delivery Address & Distance on Main Screen
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [distanceKm, setDistanceKm] = useState<number>(2);

  // null = First Page (Home), "shop" = Retail Shop Order Page, "mandap" = Mandap/Event Order Page
  const [activePartnerType, setActivePartnerType] = useState<"shop" | "mandap" | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"All" | ProductCategory>("All");
  const [productSearch, setProductSearch] = useState("");
  const [cart, setCart] = useState<{ [key: number]: number }>({});
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [sendingPdf, setSendingPdf] = useState(false);

  // Google Classroom style left sidebar drawer states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categoriesExpanded, setCategoriesExpanded] = useState(true);

  // Load saved Partner ID from localStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(PARTNER_PROFILE_KEY);
      if (savedProfile) {
        const parsed: PartnerProfile = JSON.parse(savedProfile);
        if (parsed?.name && parsed?.phone && parsed?.address) {
          setPartnerProfile(parsed);
          setDeliveryAddress(parsed.address);
          setDistanceKm(
            parsed.distanceKm || estimateDistanceFromAddress(parsed.address)
          );
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setProfileChecked(true);
    }
  }, []);

  // Browser back button & Escape key support
  useEffect(() => {
    const handlePopState = () => {
      setActivePartnerType(null);
      setOrderPlaced(false);
      setDrawerOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleAddressTextChange = (val: string) => {
    setRegAddress(val);
    setRegDistanceKm(estimateDistanceFromAddress(val));
  };

  const handleDetectGpsForModal = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Browser mein GPS supported nahi hai — apna address upar type karein.");
      return;
    }
    setGpsStatus("Current location detect ho rahi hai...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = haversineKm(
          AVN_BASE.lat,
          AVN_BASE.lng,
          pos.coords.latitude,
          pos.coords.longitude
        );
        setRegDistanceKm(km);
        setGpsStatus(`Location detected! Khirwa Road Hub se approx. ${km} km.`);
      },
      () => {
        setGpsStatus("GPS permission nahi mili — apna address upar box mein likh dein.");
      },
      { timeout: 8000 }
    );
  };

  const handleSavePartnerProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = regName.trim();
    const cleanDigits = regPhone.replace(/\D/g, "").slice(-10);
    const cleanAddress = regAddress.trim();

    if (cleanName.length < 2) {
      setRegError("Kripya apna ya apni Shop / Mandap ka sahi naam likhein.");
      return;
    }
    if (cleanDigits.length !== 10) {
      setRegError("Kripya 10-digit ka sahi mobile / WhatsApp number enter karein.");
      return;
    }
    if (cleanAddress.length < 4) {
      setRegError("Kripya apna poora delivery address khud likhein.");
      return;
    }

    const finalKm = regDistanceKm || estimateDistanceFromAddress(cleanAddress);
    const newProfile: PartnerProfile = {
      name: cleanName,
      phone: cleanDigits,
      address: cleanAddress,
      distanceKm: finalKm,
    };

    try {
      localStorage.setItem(PARTNER_PROFILE_KEY, JSON.stringify(newProfile));
    } catch {
      // ignore storage errors
    }

    setPartnerProfile(newProfile);
    setDeliveryAddress(cleanAddress);
    setDistanceKm(finalKm);
    setIsEditingProfile(false);
    setRegError("");
    setGpsStatus("");
  };

  const openEditProfileModal = () => {
    if (partnerProfile) {
      setRegName(partnerProfile.name);
      setRegPhone(partnerProfile.phone);
      setRegAddress(deliveryAddress || partnerProfile.address);
      setRegDistanceKm(distanceKm || partnerProfile.distanceKm || 2);
    }
    setRegError("");
    setGpsStatus("");
    setDrawerOpen(false);
    setIsEditingProfile(true);
  };

  const handleResetProfile = () => {
    try {
      localStorage.removeItem(PARTNER_PROFILE_KEY);
    } catch {
      // ignore
    }
    setPartnerProfile(null);
    setRegName("");
    setRegPhone("");
    setRegAddress("");
    setDeliveryAddress("");
    setIsEditingProfile(false);
    setDrawerOpen(false);
    setActivePartnerType(null);
  };

  const handleInlineAddressChange = (newAddr: string) => {
    setDeliveryAddress(newAddr);
    const estKm = estimateDistanceFromAddress(newAddr);
    setDistanceKm(estKm);
    if (partnerProfile) {
      const updated: PartnerProfile = {
        ...partnerProfile,
        address: newAddr,
        distanceKm: estKm,
      };
      setPartnerProfile(updated);
      try {
        localStorage.setItem(PARTNER_PROFILE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
    }
  };

  const openPartnerOrderPage = (
    type: "shop" | "mandap",
    initialCategory: "All" | ProductCategory = "All"
  ) => {
    if (!partnerProfile) {
      setIsEditingProfile(true);
      return;
    }
    if (!deliveryAddress.trim()) {
      openEditProfileModal();
      return;
    }
    if (activePartnerType !== type) {
      setCart({});
    }
    setSelectedCategory(initialCategory);
    setProductSearch("");
    setOrderPlaced(false);
    setActivePartnerType(type);
    setDrawerOpen(false);
    if (typeof window !== "undefined") {
      window.history.pushState({ partnerType: type }, "", `?order=${type}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goBackToHome = () => {
    setActivePartnerType(null);
    setOrderPlaced(false);
    setDrawerOpen(false);
    if (typeof window !== "undefined") {
      window.history.pushState({}, "", window.location.pathname);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSelectCategoryFromDrawer = (cat: "All" | ProductCategory) => {
    if (activePartnerType === null) {
      openPartnerOrderPage("shop", cat);
      return;
    }
    setSelectedCategory(cat);
    setDrawerOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const calculateMOQ = (km: number) => {
    if (km <= 2) return 1200;
    if (km <= 4) return 2200;
    if (km <= 7) return 3500;
    return 5000;
  };

  const minOrderValue = calculateMOQ(distanceKm);
  const finalBillAddress = deliveryAddress.trim() || partnerProfile?.address || "";

  const updateQty = (id: number, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const partnerCatalogue =
    activePartnerType === "mandap"
      ? PRODUCTS.filter((p) => MANDAP_ALLOWED_CATEGORIES.includes(p.category))
      : PRODUCTS;

  const activeCategoryTabs =
    activePartnerType === "mandap" ? MANDAP_FILTER_TABS : ALL_CATEGORIES;

  const getCategoryItemCount = (cat: "All" | ProductCategory) => {
    if (cat === "All") return partnerCatalogue.length;
    return partnerCatalogue.filter((p) => p.category === cat).length;
  };

  const totalAmount = Math.round(
    partnerCatalogue.reduce((sum, item) => {
      const qty = cart[item.id] || 0;
      return sum + qty * item.wholesaleRate * item.packSize;
    }, 0)
  );

  const remainingForMOQ = Math.max(0, minOrderValue - totalAmount);
  const isEligible = totalAmount >= minOrderValue;

  const visibleProducts = partnerCatalogue.filter((p) => {
    const matchCategory = selectedCategory === "All" || p.category === selectedCategory;
    const q = productSearch.trim().toLowerCase();
    const matchSearch =
      !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  const handleDoneAndSendWhatsApp = async () => {
    if (!activePartnerType || !partnerProfile) return;
    setSendingPdf(true);

    try {
      const isMandap = activePartnerType === "mandap";
      const prefix = isMandap ? "AVN-MND" : "AVN-RTL";
      const orderId = `${prefix}-${Date.now().toString().slice(-6)}`;
      const dateStr = new Date().toLocaleString("en-IN");
      const categoryLabel = isMandap ? "Mandap / Event (Bulk)" : "Retail Shop";

      const selectedItems = partnerCatalogue
        .filter((p) => (cart[p.id] || 0) > 0)
        .map((p) => {
          const qty = cart[p.id] || 0;
          const lotPrice = Math.round(p.wholesaleRate * p.packSize);
          const lineTotal = lotPrice * qty;
          return {
            name: p.name,
            unit: p.unit,
            qty,
            lotPrice,
            lineTotal,
          };
        });

      const doc = new jsPDF();

      // Header Branding
      doc.setFontSize(16);
      doc.setTextColor(185, 28, 28);
      doc.text("AVN ENTERPRISES - NAMASTE INDIA ICE CREAM", 14, 18);

      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      doc.text(
        "Hub: Pal Colony, Khirwa Road, Near Tarawati Hospital, Kanker Khera, Meerut | +91 7417362273",
        14,
        24
      );

      // Bill Category Banner
      doc.setFillColor(isMandap ? 180 : 14, isMandap ? 83 : 116, isMandap ? 9 : 144);
      doc.rect(14, 28, 182, 8, "F");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text(
        isMandap ? "BILL TYPE: MANDAP / EVENT BULK ORDER" : "BILL TYPE: RETAIL SHOP ORDER",
        18,
        33.5
      );

      // Order Metadata
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      doc.text(`Order ID: ${orderId}`, 14, 43);
      doc.text(`Date: ${dateStr}`, 125, 43);
      doc.text(`Category: ${categoryLabel}`, 14, 49);

      // Customer / Partner ID Details Box (Name, Phone Number, Custom Address)
      const addressLines = doc.splitTextToSize(
        `Delivery Address: ${finalBillAddress}`,
        174
      );
      const customerBoxHeight = 15 + addressLines.length * 5;

      doc.setFillColor(251, 241, 223);
      doc.setDrawColor(214, 179, 130);
      doc.roundedRect(14, 53, 182, customerBoxHeight, 2, 2, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(59, 21, 8);
      doc.text(`Customer / Partner: ${partnerProfile.name}`, 18, 59);
      doc.text(`Phone: +91 ${partnerProfile.phone}`, 132, 59);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(60, 40, 30);
      doc.text(addressLines, 18, 65);

      const tableStartY = 53 + customerBoxHeight + 6;

      autoTable(doc, {
        startY: tableStartY,
        head: [["Item Name", "Pack", "Lots", "Rate/Lot", "Amount"]],
        body: selectedItems.map((item) => [
          item.name,
          item.unit,
          `${item.qty}`,
          `Rs.${item.lotPrice.toLocaleString("en-IN")}`,
          `Rs.${item.lineTotal.toLocaleString("en-IN")}`,
        ]),
        headStyles: { fillColor: [75, 30, 14] },
        styles: { fontSize: 9 },
      });

      const finalY =
        (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 135;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(75, 30, 14);
      doc.text(
        `TOTAL ${isMandap ? "MANDAP" : "RETAIL"} BILL: Rs.${totalAmount.toLocaleString("en-IN")}`,
        14,
        finalY + 12
      );

      const fileName = `${orderId}-${partnerProfile.name.replace(/[^a-zA-Z0-9]/g, "_")}-Bill.pdf`;
      const pdfBlob = doc.output("blob");

      const caption = [
        `*${isMandap ? "Naya MANDAP / EVENT Bill" : "Naya RETAIL SHOP Bill"} — AVN Enterprises*`,
        `Order ID: ${orderId}`,
        `Customer / Shop Name: *${partnerProfile.name}*`,
        `Phone No: *+91 ${partnerProfile.phone}*`,
        `Address: *${finalBillAddress}*`,
        `Category: ${categoryLabel}`,
        `Total Amount: *Rs.${totalAmount.toLocaleString("en-IN")}*`,
      ].join("\n");

      const formData = new FormData();
      formData.append("file", pdfBlob, fileName);
      formData.append("caption", caption);

      const res = await fetch("/api/send-whatsapp-pdf", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        alert(`PDF send nahi ho paya: ${data.error || "Unknown error"}`);
        return;
      }

      setOrderPlaced(false);
      setCart({});
      alert(
        `${partnerProfile.name} ka ${
          isMandap ? "Mandap / Event" : "Retail Shop"
        } Bill (${orderId}) seedha AVN Enterprises WhatsApp par send ho gaya hai!`
      );
      goBackToHome();
    } catch {
      alert("Network error: Server se connect nahi ho paya.");
    } finally {
      setSendingPdf(false);
    }
  };

  return (
    <div
      className={`min-h-[100dvh] w-full flex flex-col justify-start bg-slate-950 text-slate-100 font-sans ${
        activePartnerType ? "pb-24" : "pb-10"
      }`}
    >
      <style jsx global>{`
        @keyframes scoopFloat {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-8px) rotate(3deg);
          }
        }
        @keyframes scoopFloatReverse {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(7px) rotate(-3deg);
          }
        }
        @keyframes platePulse {
          0%, 100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-3px) scale(1.015);
          }
        }
        @keyframes headerUpDown {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        @keyframes redCardPop {
          0%, 100% {
            transform: translateY(0px) scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55), 0 8px 18px -4px rgba(239, 68, 68, 0.3);
          }
          50% {
            transform: translateY(-4px) scale(1.025);
            box-shadow: 0 0 18px 2px rgba(239, 68, 68, 0.7), 0 14px 24px -4px rgba(239, 68, 68, 0.45);
          }
        }
        @keyframes menuRedPop {
          0%, 100% {
            transform: translateY(0px) scale(1);
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7), 0 4px 12px rgba(239, 68, 68, 0.35);
          }
          50% {
            transform: translateY(-2px) scale(1.09);
            box-shadow: 0 0 16px 3px rgba(239, 68, 68, 0.85), 0 6px 18px rgba(239, 68, 68, 0.5);
          }
        }
        .animate-scoop-float {
          animation: scoopFloat 3.6s ease-in-out infinite;
        }
        .animate-scoop-reverse {
          animation: scoopFloatReverse 4.2s ease-in-out infinite;
        }
        .animate-plate-pulse {
          animation: platePulse 3.2s ease-in-out infinite;
        }
        .animate-header-updown {
          animation: headerUpDown 2.8s ease-in-out infinite;
        }
        .animate-red-pop-1 {
          animation: redCardPop 2.2s ease-in-out infinite;
        }
        .animate-red-pop-2 {
          animation: redCardPop 2.2s ease-in-out 1.1s infinite;
        }
        .animate-menu-red-pop {
          animation: menuRedPop 1.8s ease-in-out infinite;
        }
      `}</style>

      {/* ===================================================================== */}
      {/* PARTNER ID REGISTRATION / EDIT GATE (Customer Apna Address Khud Dale) */}
      {/* ===================================================================== */}
      {profileChecked && (!partnerProfile || isEditingProfile) && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#f8f9fc] text-[#1e1b4b] border-2 border-[#d6b382] rounded-3xl p-5 sm:p-7 max-w-lg w-full w-full shadow-2xl space-y-5 my-auto">
            {/* Brand Header */}
            <div className="flex items-start justify-between gap-2 border-b border-[#e5cca2] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#ff4b4b] to-[#ff7b39] text-white font-black text-xs tracking-wide shadow-sm">
                    AVN
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
                    Namaste India • Meerut
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#1e1b4b] mt-1">
                  {partnerProfile ? "Apni Partner ID Update Karein" : "Apni Partner ID Banayein"}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Order aur PDF Bill ke liye apna Name, Phone Number aur apna Address khud likhein.
                </p>
              </div>

              {partnerProfile && isEditingProfile && (
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="p-1.5 rounded-full hover:bg-[#ecd7b4] text-[#1e1b4b]"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <form onSubmit={handleSavePartnerProfile} className="space-y-3.5">
              {/* Name */}
              <div>
                <label className="text-xs font-extrabold text-[#1e1b4b] block mb-1">
                  Dukaan / Mandap / Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Apna ya Shop / Mandap ka naam likhein"
                  className="w-full bg-[#fffaf0] border border-[#cfa872] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1e1b4b] focus:outline-none focus:border-purple-300/80"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="text-xs font-extrabold text-[#1e1b4b] block mb-1">
                  Mobile / WhatsApp Number (10 Digits) *
                </label>
                <div className="flex items-center rounded-xl border-2 border-amber-400 bg-white overflow-hidden">
                  <span className="px-3.5 py-3 bg-gradient-to-r from-[#f43f5e] to-[#f97316] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="Apna 10-digit number dalen"
                    className="flex-1 bg-transparent px-3.5 py-2.5 text-sm font-extrabold text-emerald-950 focus:outline-none"
                  />
                </div>
              </div>

              {/* Custom Self-Typed Delivery Address (No Dropdown) */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="text-xs font-extrabold text-[#1e1b4b]">
                    Apna Delivery Address Khud Dalen (Bill Mein Print Hoga) *
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectGpsForModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-bold text-xs shadow-sm cursor-pointer"
                  >
                    <MapPin className="w-3 h-3" /> Use GPS
                  </button>
                </div>

                <textarea
                  rows={3}
                  required
                  value={regAddress}
                  onChange={(e) => handleAddressTextChange(e.target.value)}
                  placeholder="Apna poora address khud likhein (Gaon / Colony / Road / Landmark, e.g. Khirwa Jalalpur, Dabathwa, Sardhana, Modipuram, Kanker Khera, Meerut)"
                  className="w-full bg-[#fffaf0] border border-[#cfa872] rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1e1b4b] focus:outline-none focus:border-purple-300/80"
                />

                {gpsStatus && (
                  <p className="text-[11px] font-semibold text-emerald-800 mt-1">
                    {gpsStatus}
                  </p>
                )}
              </div>

              {regError && (
                <p className="text-xs font-bold text-red-700 bg-red-100 border border-red-300 px-3 py-2 rounded-xl">
                  {regError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#ec4899] via-[#f43f5e] to-[#f59e0b] hover:opacity-95 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-pink-500/25 flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <UserCheck className="w-4 h-4" />
                {partnerProfile ? "Save Changes & Continue" : "ID Save Karein & Order Shuru Karein"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GOOGLE CLASSROOM STYLE SLIDE-OUT LEFT NAVIGATION DRAWER               */}
      {/* ===================================================================== */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 bg-black/65 backdrop-blur-[2px] z-40 transition-opacity duration-300 ${
          drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        aria-label="Category Menu"
        className={`fixed top-0 left-0 bottom-0 w-[285px] sm:w-[310px] bg-slate-900 border-r border-slate-800 z-50 flex flex-col shadow-2xl transform transition-transform duration-300 ease-out ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="px-2.5 sm:px-4 py-3.5 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/95">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#ff4b4b] to-[#ff7b39] text-white font-black text-xs tracking-wide shadow-sm">
              AVN
            </span>
            <span className="font-extrabold text-sm text-[#fbf1df] truncate">
              Namaste India Menu
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close Menu"
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Logged-in Partner ID Card inside Drawer */}
        {partnerProfile && (
          <div className="mx-2.5 mt-3 p-3 rounded-2xl bg-[#f8f9fc] text-[#1e1b4b] border border-[#d6b382] space-y-1.5 shadow-[0_0_45px_-8px_rgba(34,211,238,0.45),0_0_65px_-12px_rgba(236,72,153,0.35)] ring-2 ring-purple-400/50">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" /> Active Partner ID
              </span>
              <button
                type="button"
                onClick={openEditProfileModal}
                className="text-[11px] font-extrabold text-emerald-800 hover:underline flex items-center gap-0.5"
              >
                <Edit3 className="w-3 h-3" /> Edit
              </button>
            </div>
            <p className="text-xs sm:text-sm font-black truncate">{partnerProfile.name}</p>
            <p className="text-[11px] font-bold text-emerald-900 flex items-center gap-1">
              <Phone className="w-3 h-3" /> +91 {partnerProfile.phone}
            </p>
            <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
              {finalBillAddress}
            </p>
          </div>
        )}

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          <button
            type="button"
            onClick={goBackToHome}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-bold transition ${
              activePartnerType === null
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/50"
                : "text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => openPartnerOrderPage("shop", "All")}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-lg font-black transition ${
              activePartnerType === "shop" && selectedCategory === "All"
                ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/50"
                : "text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Store className="w-8 h-8 shrink-0 text-cyan-400" />
            <span>Retail Shop (Full List)</span>
          </button>

          <button
            type="button"
            onClick={() => openPartnerOrderPage("mandap", "All")}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-full text-lg font-black transition ${
              activePartnerType === "mandap" && selectedCategory === "All"
                ? "bg-amber-500/20 text-amber-200 border border-amber-500/50"
                : "text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Sparkles className="w-8 h-8 shrink-0 text-amber-400" />
            <span>Mandap / Event (Bulk)</span>
          </button>

          <div className="my-2.5 border-t border-slate-800" />

          {/* Collapsible Categories Section */}
          <button
            type="button"
            onClick={() => setCategoriesExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-800/70 transition"
          >
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#f2e1c2]" />
              {activePartnerType === "mandap" ? "Mandap Categories" : "Categories"}
            </span>
            {categoriesExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {categoriesExpanded && (
            <div className="space-y-1 pt-1">
              {activeCategoryTabs.map((cat) => {
                const isSelected = activePartnerType !== null && selectedCategory === cat;
                const badge = CATEGORY_BADGES[cat];
                const count = getCategoryItemCount(cat);

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategoryFromDrawer(cat)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-full text-left transition ${
                      isSelected
                        ? "bg-[#f8f9fc] text-[#1e1b4b] font-extrabold shadow"
                        : "text-slate-200 hover:bg-slate-800 font-medium"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-black shrink-0 ${
                          isSelected
                            ? "bg-[#070612] text-[#fff8ef] border-purple-300/80"
                            : `${badge.bg} ${badge.text}`
                        }`}
                      >
                        {badge.letter}
                      </span>
                      <span className="text-xs sm:text-sm truncate">{cat}</span>
                    </div>

                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isSelected
                          ? "bg-[#070612]/15 text-[#1e1b4b]"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400 truncate">
            Bill details auto-attached
          </span>
          {partnerProfile && (
            <button
              type="button"
              onClick={handleResetProfile}
              className="text-[11px] font-bold text-red-400 hover:text-red-300 flex items-center gap-1 shrink-0"
            >
              <LogOut className="w-3 h-3" /> Change ID
            </button>
          )}
        </div>
      </aside>

      {/* Top Sticky Header with Red Boundary Pop-Up Three Lines (☰) Menu Icon */}
      <header className="bg-slate-900/95 backdrop-blur border-b border-slate-800 sticky top-0 z-20 px-3 sm:px-2.5 sm:px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          {/* Three Lines Hamburger Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Categories Menu"
            className="relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#f8f9fc] hover:bg-[#f2e1c2] text-[#1e1b4b] border-2 border-red-500 hover:border-red-400 flex items-center justify-center transition active:scale-95 cursor-pointer animate-menu-red-pop"
          >
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-85" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600 border border-[#fbf1df]" />
            </span>
            <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <div
            onClick={activePartnerType ? goBackToHome : undefined}
            className={`bg-[#f8f9fc] text-[#1e1b4b] border border-purple-300/80 rounded-xl sm:rounded-2xl px-3 sm:px-2.5 sm:px-4 py-2 shadow-md animate-header-updown min-w-0 flex-1 ${
              activePartnerType ? "cursor-pointer" : ""
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-gradient-to-r from-[#ff4b4b] to-[#ff7b39] text-white font-black text-xs tracking-wide shadow-sm">
                AVN
              </span>
              <h1 className="text-sm sm:text-xl font-extrabold tracking-tight text-[#1e1b4b] truncate">
                AVN ENTERPRISES
              </h1>
            </div>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-600 mt-0.5 flex items-center gap-1 truncate">
              <Building2 className="w-3 h-3 text-slate-600 shrink-0" />
              <span className="truncate">{AVN_BASE.name}</span>
            </p>
          </div>

          
        </div>
      </header>

      {/* ===================================================================== */}
      {/* SCREEN 1: FIRST PAGE (Partner ID + Banner + Custom Address + Cards)   */}
      {/* ===================================================================== */}
      {activePartnerType === null ? (
        <main className="flex-1 flex flex-col justify-between gap-3 py-2.5 max-w-5xl mx-auto px-3 sm:px-2.5 sm:px-4  sm:  sm: flex-1 flex flex-col justify-between   ">
          {/* Active Partner ID Strip */}
          {partnerProfile && (
            <section className="bg-[#f8f9fc] text-[#1e1b4b] border border-[#d6b382] rounded-2xl px-2.5 sm:px-4 py-3 shadow-md flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-emerald-700 text-white px-2 py-0.5 rounded-full">
                    <UserCheck className="w-3 h-3" /> Partner ID
                  </span>
                  <span className="text-sm sm:text-base font-black text-[#1e1b4b] truncate">
                    {partnerProfile.name}
                  </span>
                  <span className="text-base font-extrabold text-emerald-900">
                    • +91 {partnerProfile.phone}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 truncate">
                  📍 {finalBillAddress}
                </p>
              </div>

              <button
                type="button"
                onClick={openEditProfileModal}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#070612] hover:bg-[#7c2d12] text-[#fff8ef] text-xs font-bold transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit ID
              </button>
            </section>
          )}

          {/* Animated Namaste India Banner */}
          <section className="relative overflow-hidden rounded-2xl border border-red-500/30 bg-[#f8f9fc] text-[#1e1b4b] shadow-xl p-4 sm:p-7 shadow-[0_0_45px_-8px_rgba(34,211,238,0.45),0_0_65px_-12px_rgba(236,72,153,0.35)] ring-2 ring-purple-400/50">
            <div className="relative min-h-[180px] sm:min-h-[240px] flex flex-col items-center justify-center text-center">
              <div className="hidden sm:flex items-center justify-center w-14 h-14 rounded-full bg-amber-100 border-2 border-amber-300 shadow absolute left-5 top-6 animate-scoop-float">
                <span className="text-2xl">🥜</span>
              </div>
              <div className="hidden sm:flex items-center justify-center w-14 h-14 rounded-full bg-rose-100 border-2 border-rose-300 shadow absolute right-12 top-5 animate-scoop-reverse">
                <span className="text-xl">🍓</span>
              </div>
              <div className="hidden sm:flex items-center justify-center w-14 h-14 rounded-full bg-orange-100 border-2 border-orange-300 shadow absolute right-5 bottom-8 animate-scoop-float">
                <span className="text-xl">🍨</span>
              </div>

              <div className="relative z-10 space-y-1 mb-3 sm:mb-4">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-red-600 text-white px-2.5 py-0.5 rounded-full shadow-xs">
                  <Sparkles className="w-3 h-3 text-amber-200" /> Reduced MRP • Namaste India • Khirwa Road &amp; NH-58
                </span>
                <h2 className="text-3xl sm:text-6xl font-extrabold italic tracking-tight text-red-600 leading-tight">
                  Namaste <span className="text-red-700">India</span>
                </h2>
                <p className="text-[11px] sm:text-sm font-semibold text-[#6b341c] max-w-lg w-full mx-auto">
                  Party Sharty Bricks • Tub Shub • Cakes • Sundaes • Cones &amp; Kulfi Baaz
                </p>
              </div>

              <div className="relative z-10 flex items-end justify-center gap-3 sm:gap-6 bg-white/90 border border-red-900/15 px-2.5 sm:px-4 sm:px-5 py-2 rounded-full shadow-md animate-plate-pulse">
                <div className="flex flex-col items-center animate-scoop-float">
                  <span className="text-xl sm:text-3xl">🍨</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-rose-700">Strawberry</span>
                </div>
                <div className="flex flex-col items-center animate-scoop-reverse">
                  <span className="text-2xl sm:text-4xl">🍧</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-emerald-700">Pista</span>
                </div>
                <div className="flex flex-col items-center animate-scoop-float">
                  <span className="text-xl sm:text-3xl">🍦</span>
                  <span className="text-[9px] sm:text-[10px] font-bold text-slate-600">Butterscotch</span>
                </div>
              </div>
            </div>
          </section>

          {/* Self-Typed Delivery Address + Red Highlighted Pop-Up Partner Category Cards */}
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 shadow-xl">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5 mb-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" /> Apna Delivery Address (Khud Dalen / Edit Karein)
              </label>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => handleInlineAddressChange(e.target.value)}
                placeholder="Apna address likhein (e.g. Khirwa Road, Dabathwa, Sardhana, Modipuram...)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-3 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-500"
              />
              <p className="text-[11px] text-slate-400 mt-2">
                Minimum Order Value (MOQ):{" "}
                <strong className="text-amber-400">₹{minOrderValue.toLocaleString()}</strong>
              </p>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-red-400 font-bold flex items-center gap-1.5 mb-3">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                Order Shuru Karne Ke Liye Category Chunein 👇
              </label>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openPartnerOrderPage("shop")}
                  className="relative group flex flex-col items-start justify-between gap-1.5 py-3.5 px-3.5 rounded-2xl bg-gradient-to-br from-red-950/75 via-slate-900 to-slate-950 hover:from-red-900/80 border-2 border-red-500 hover:border-red-400 text-left transition-all animate-red-pop-1 cursor-pointer"
                >
                  <span className="absolute -top-2.5 right-2.5 bg-red-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md animate-bounce">
                    Tap Here
                  </span>

                  <div className="w-full flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs sm:text-lg font-black text-cyan-300">
                      <Store className="w-8 h-8 shrink-0 text-cyan-400" /> Retail Shop
                    </span>
                    <ChevronRight className="w-8 h-8 text-red-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] text-slate-200 leading-tight">
                    Complete catalogue (Bricks, Cups, Cones, Kulfi, Candy)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openPartnerOrderPage("mandap")}
                  className="relative group flex flex-col items-start justify-between gap-1.5 py-3.5 px-3.5 rounded-2xl bg-gradient-to-br from-red-950/75 via-slate-900 to-slate-950 hover:from-red-900/80 border-2 border-red-500 hover:border-red-400 text-left transition-all animate-red-pop-2 cursor-pointer"
                >
                  <span className="absolute -top-2.5 right-2.5 bg-red-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-md animate-bounce">
                    Tap Here
                  </span>

                  <div className="w-full flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs sm:text-lg font-black text-amber-300">
                      <Sparkles className="w-8 h-8 shrink-0 text-amber-400" /> Mandap / Event
                    </span>
                    <ChevronRight className="w-8 h-8 text-red-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] text-slate-200 leading-tight">
                    Bulk Party Bricks, Tubs &amp; Ice Cream Cakes
                  </span>
                </button>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* ===================================================================== */
        /* SCREEN 2: DEDICATED ORDER PAGE (Retail Shop YA Mandap / Event)        */
        /* ===================================================================== */
        <main className="flex-1 flex flex-col justify-between gap-3 py-2.5 max-w-5xl mx-auto px-3 sm:px-2.5 sm:px-4  sm: flex-1 flex flex-col justify-between   ">
          {/* Top Navigation & Active Order Mode Bar */}
          <div className="min-h-[145px] flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 sm:p-4 sm:p-5 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={goBackToHome}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-lg font-black transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-lg font-black border ${
                  activePartnerType === "mandap"
                    ? "bg-amber-500/15 border-amber-500 text-amber-300"
                    : "bg-cyan-500/15 border-cyan-500 text-cyan-300"
                }`}
              >
                {activePartnerType === "mandap" ? (
                  <>
                    <Sparkles className="w-8 h-8" /> Mandap / Event Order
                  </>
                ) : (
                  <>
                    <Store className="w-8 h-8" /> Retail Shop Order
                  </>
                )}
              </span>

              {partnerProfile && (
                <button
                  type="button"
                  onClick={openEditProfileModal}
                  className="text-[11px] sm:text-xs bg-[#f8f9fc] text-[#1e1b4b] font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="truncate max-w-[140px] sm:max-w-[220px]">
                    {partnerProfile.name} ({partnerProfile.phone})
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Delivery Address & MOQ Banner */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800/80 border border-slate-700/80 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3">
            <div className="p-2 sm:p-2.5 bg-cyan-500/10 rounded-xl text-cyan-400 shrink-0">
              <Truck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-white">
                Minimum Order (MOQ):{" "}
                <span className="text-amber-400">₹{minOrderValue.toLocaleString()}</span>
              </p>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 truncate">
                Bill Address: {finalBillAddress}
              </p>
            </div>
          </div>

          {/* Wholesale Rate Card Header + Category Drawer Trigger */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center justify-between sm:justify-start gap-2.5 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  {activePartnerType === "mandap"
                    ? "Mandap & Event Bulk Rate Card"
                    : "Namaste India Retail Rate Card"}{" "}
                  <span className="text-xs font-normal text-slate-400">
                    ({visibleProducts.length} items)
                  </span>
                </h2>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#7c4a32] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search flavour or pack..."
                  className="w-full bg-[#f8f9fc] text-[#1e1b4b] placeholder:text-[#8c5a42] border border-[#dfc192] rounded-xl pl-9 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-purple-300/80"
                />
              </div>
            </div>

            {/* Active Category Strip (Opens 3-line Category Drawer) */}
            <div className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold shrink-0">
                  Showing:
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f8f9fc] text-[#1e1b4b] text-xs font-extrabold truncate">
                  {selectedCategory}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#070612] hover:bg-[#7c2d12] text-[#fff8ef] text-xs font-bold transition cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5" /> Change Category
              </button>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pt-1">
              {visibleProducts.length === 0 ? (
                <div className="col-span-full bg-[#f8f9fc] text-[#1e1b4b] border border-purple-300/80 rounded-2xl p-6 text-center text-xs sm:text-sm font-semibold">
                  Is search/category mein koi item nahi mila.
                </div>
              ) : (
                visibleProducts.map((product) => {
                  const qty = cart[product.id] || 0;
                  const boxPrice = Math.round(product.wholesaleRate * product.packSize);
                  const marginPercent = Math.round(
                    ((product.mrp - product.wholesaleRate) / product.mrp) * 100
                  );

                  return (
                    <div
                      key={product.id}
                      className="bg-[#f8f9fc] text-[#1e1b4b] border border-purple-300/80 hover:border-purple-300/80 shadow-md rounded-2xl p-3.5 sm:p-4 flex flex-col justify-between transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-[#f2e1c2] text-[#5c2612] font-semibold border border-[#dfc192] truncate">
                            {product.category}
                          </span>
                          <span className="text-emerald-700 font-bold shrink-0">
                            {marginPercent}% Margin
                          </span>
                        </div>
                        <h3 className="font-bold text-[#1e1b4b] text-sm sm:text-base leading-snug">
                          {product.name}
                        </h3>
                        <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5">
                          {product.unit}
                        </p>

                        <div className="mt-2.5 pt-2.5 border-t border-[#e5cca2] flex items-baseline justify-between gap-2">
                          <div>
                            <span className="text-base sm:text-lg font-extrabold text-[#1e1b4b]">
                              ₹{boxPrice}
                            </span>
                            <span className="text-[11px] text-[#7c4a32] ml-1">/ Lot</span>
                          </div>
                          <span className="text-[11px] sm:text-xs font-semibold text-slate-600">
                            MRP: ₹{product.mrp}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateQty(product.id, 1)}
                            className="w-full py-2.5 rounded-xl bg-[#070612] hover:bg-[#7c2d12] text-[#fff8ef] font-semibold text-xs sm:text-sm transition shadow-xs"
                          >
                            + Add Lot
                          </button>
                        ) : (
                          <div className="flex items-center justify-between bg-[#f8f9fc] border border-[#8c4a27] rounded-xl p-1 text-[#1e1b4b]">
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, -1)}
                              className="p-2 rounded-lg bg-[#070612] hover:bg-[#7c2d12] text-[#fff8ef]"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-bold text-xs sm:text-sm text-[#1e1b4b]">
                              {qty} Lot
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, 1)}
                              className="p-2 rounded-lg bg-[#070612] hover:bg-[#7c2d12] text-[#fff8ef]"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Mobile-Friendly Bottom Sticky Order Bar */}
          <div className="fixed bottom-0 inset-x-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 px-3 sm:px-2.5 sm:px-4 py-2.5 sm:py-3 z-30">
            <div className="max-w-5xl mx-auto flex items-center justify-between gap-2.5">
              <div className="shrink-0">
                <p className="text-[10px] sm:text-xs text-slate-400">
                  {activePartnerType === "mandap" ? "Mandap Cart Total" : "Retail Cart Total"}
                </p>
                <p className="text-base sm:text-xl font-extrabold text-white">
                  ₹{totalAmount.toLocaleString()}
                </p>
              </div>

              {!isEligible ? (
                <div className="flex items-center gap-1.5 text-[11px] sm:text-sm text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 sm:px-2.5 sm:px-4 py-2 rounded-xl min-w-0">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="leading-tight line-clamp-2">
                    Add <strong>₹{remainingForMOQ.toLocaleString()}</strong> more for delivery
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setOrderPlaced(true)}
                  className="shrink-0 flex items-center gap-1.5 bg-[#070612] hover:bg-[#7c2d12] text-[#fff8ef] font-bold text-xs sm:text-sm px-2.5 sm:px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl transition shadow-lg"
                >
                  <ShoppingCart className="w-4 h-4" /> Confirm Order
                </button>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Order Confirmation Modal (Shows Partner Name, Phone & Custom Address for Bill) */}
      {orderPlaced && activePartnerType && partnerProfile && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="min-h-[145px] flex flex-col justify-between bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-5 sm:p-4 sm:p-5 sm:p-4 sm:p-5 sm:p-4 sm:p-5 max-w-lg w-full w-full space-y-4">
            <div className="text-center space-y-1.5">
              <CheckCircle2 className="w-11 h-11 text-emerald-400 mx-auto" />
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {activePartnerType === "mandap"
                  ? "Mandap / Event Bill Ready!"
                  : "Retail Shop Bill Ready!"}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Total Bill Amount:{" "}
                <strong className="text-amber-400">₹{totalAmount.toLocaleString()}</strong>
              </p>
            </div>

            {/* Bill Customer Details Preview */}
            <div className="bg-[#f8f9fc] text-[#1e1b4b] border border-[#d6b382] rounded-xl p-3.5 text-left space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                Bill Par Yeh Details Print Hongi:
              </p>
              <p className="text-sm font-black">{partnerProfile.name}</p>
              <p className="text-xs font-bold text-emerald-900">
                📞 +91 {partnerProfile.phone}
              </p>
              <p className="text-xs text-slate-600">📍 {finalBillAddress}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={sendingPdf}
                onClick={() => setOrderPlaced(false)}
                className="w-1/3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-semibold text-xs sm:text-sm transition"
              >
                Back
              </button>
              <button
                type="button"
                disabled={sendingPdf}
                onClick={handleDoneAndSendWhatsApp}
                className="w-2/3 py-2.5 rounded-xl bg-[#070612] hover:bg-[#7c2d12] disabled:opacity-60 text-[#fff8ef] font-bold text-xs sm:text-sm transition"
              >
                {sendingPdf ? "Sending PDF..." : "Done & Send PDF"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
