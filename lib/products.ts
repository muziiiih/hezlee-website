export type Product = {
  slug: string;
  name: string;
  category: string;
  pack?: string;
  image: string;
  gallery?: string[];
  description: string;
  sizes: string[];
  features: string[];
  price: number;
  stock: number;
  max_quantity: number;
  is_published: boolean;
};

export const products: Product[] = [
  {
    slug: "straight-pads-with-wings",
    name: "Straight Pads with Wings",
    category: "Sanitary Pads",
    pack: "7 pieces",
    image: "/images/products/hezlee-cotton-pad-basket-closeup.jpg",
    gallery: [
      "/images/products/hezlee-cotton-pad-basket-closeup.jpg",
      "/images/straight-pads-photo.jpg",
      "/images/products/hezlee-sanitary-pad-pouch-hands.jpg",
      "/images/why-hezlee/hezlee-perfect-solution-features.jpg",
    ],
    description:
      "Everyday sanitary pads with wings, designed with a soft cotton surface and breathable layers.",
    sizes: ["L – 240 mm", "XL – 290 mm", "XXL – 320 mm"],
    features: [
      "Smooth surface for comfort",
      "Air-laid paper for freshness and softness",
      "Super absorbent polymer",
      "Breathable bottom layer",
      "Release paper for easy fixing",
    ],
    price: 149,
    stock: 50,
    max_quantity: 5,
    is_published: true,
  },
  {
    slug: "maxi-pad-with-wings",
    name: "Maxi Pad with Wings",
    category: "Sanitary Pads",
    pack: "10 pieces",
    image: "/images/maxi-pads-photo.jpg",
    gallery: [
      "/images/maxi-pads-photo.jpg",
      "/images/hero/hezlee-purple-campaign-comfort.jpg",
      "/images/hero/hezlee-purple-campaign-shop.jpg",
      "/images/why-hezlee/hezlee-all-day-protection.jpg",
    ],
    description: "Maxi pads with wings and a natural dry net cotton surface.",
    sizes: ["L – 240 mm", "XL – 290 mm", "XXL – 320 mm"],
    features: [
      "Natural dry net cotton surface",
      "Japanese Sumitomo super absorbent polymer",
      "Super breathable back-sheet film",
      "Food-grade glue",
      "Moisture-proof individual wrapper",
    ],
    price: 199,
    stock: 50,
    max_quantity: 5,
    is_published: true,
  },
  {
    slug: "biodegradable-handmade-napkin",
    name: "Bio-degradable Handmade Eco-Friendly Napkin",
    category: "Eco Products",
    pack: "8 pieces",
    image: "/images/eco-napkins-photo.jpg",
    gallery: [
      "/images/eco-napkins-photo.jpg",
      "/images/products/hezlee-cotton-pad-basket-closeup.jpg",
      "/images/why-hezlee/hezlee-world-soil-day-eco.jpg",
      "/images/hezlee-eco-promotion.jpg",
    ],
    description:
      "An eco-focused handmade napkin range using the materials described in the supplied product information.",
    sizes: ["L – 240 mm", "XL – 290 mm", "XXL – 320 mm"],
    features: [
      "High-grade breathable materials",
      "Wood pulp and bamboo fibre option",
      "100% organic cotton top sheet as specified",
      "Bamboo absorbent core as specified",
      "Plant-based leakage barrier and wrapper as specified",
    ],
    price: 249,
    stock: 40,
    max_quantity: 5,
    is_published: true,
  },
  {
    slug: "ultra-thin-anion-chip-pads",
    name: "Ultra-thin Soft Cotton with Anion Chip",
    category: "Anion Chip Pads",
    pack: "10 pieces",
    image: "/images/anion-chip-photo.jpg",
    gallery: [
      "/images/anion-chip-photo.jpg",
      "/images/products/hezlee-sanitary-pad-pouch-hands.jpg",
      "/images/why-hezlee/hezlee-perfect-solution-features.jpg",
      "/images/hezlee-technology-visual.jpg",
    ],
    description: "Ultra-thin soft cotton pads available in three sizes.",
    sizes: [
      "240 mm – 60 ml capacity",
      "280 mm – 80 ml capacity",
      "320 mm – 100 ml capacity",
    ],
    features: [
      "High absorbency",
      "Natural dry net cotton surface",
      "SAP sheet",
      "Super breathable back-sheet film",
      "Moisture-proof individual wrapper",
    ],
    price: 229,
    stock: 45,
    max_quantity: 5,
    is_published: true,
  },
  {
    slug: "baby-diaper-pull-up-pants",
    name: "Bio-Degradable Eco-Friendly Baby Diaper Pull-up Pants",
    category: "Baby Diapers",
    pack: "20 pants",
    image: "/images/baby-diapers-photo.jpg",
    gallery: [
      "/images/baby-diapers-photo.jpg",
      "/images/baby-diapers.png",
      "/images/why-hezlee/hezlee-world-soil-day-eco.jpg",
    ],
    description:
      "Soft, breathable pull-up pants with the sizes and features supplied by the brand.",
    sizes: ["S", "M", "L", "XL"],
    features: [
      "Soft and breathable non-woven material",
      "Comfortable fit",
      "Top-dry absorption system",
      "Improved moisture absorption channels",
      "Product claims subject to brand verification",
    ],
    price: 399,
    stock: 35,
    max_quantity: 5,
    is_published: true,
  },
];

export const categories = [
  {
    name: "Sanitary Pads",
    slug: "sanitary-pads",
    image: "/images/hero/hezlee-purple-campaign-comfort.jpg",
    description: "Straight pads and maxi pads with wings.",
  },
  {
    name: "Eco Products",
    slug: "eco-products",
    image: "/images/eco-napkins-photo.jpg",
    description: "Biodegradable and handmade napkin options.",
  },
  {
    name: "Anion Chip Pads",
    slug: "anion-chip-pads",
    image: "/images/anion-chip-photo.jpg",
    description: "Ultra-thin soft cotton pads in three sizes.",
  },
  {
    name: "Baby Diapers",
    slug: "baby-diapers",
    image: "/images/baby-diapers-photo.jpg",
    description: "Soft pull-up pants in S, M, L and XL.",
  },
];
