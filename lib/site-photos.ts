export type SitePhotoKey =
  | "homeHeroBg"
  | "homeBrandStory"
  | "homeEcoCare"
  | "homeLayersProtection"
  | "homeSpotlight"
  | "loginPortrait"
  | "aboutHero"
  | "aboutPouch"
  | "aboutCotton"
  | "aboutEco"
  | "whySolution"
  | "whyProtection"
  | "whyEco"
  | "catSanitaryPads"
  | "catEcoProducts"
  | "catAnionChipPads"
  | "catBabyDiapers";

export const SITE_PHOTO_FIELDS: {
  key: SitePhotoKey;
  label: string;
  section: string;
  defaultUrl: string;
}[] = [
  {
    key: "homeHeroBg",
    label: "Home Hero Background",
    section: "Homepage",
    defaultUrl: "/images/hero/hezlee-hero-lifestyle-bg.jpg",
  },
  {
    key: "homeBrandStory",
    label: "Home Brand Story Portrait",
    section: "Homepage",
    defaultUrl: "/images/about/hezlee-brand-story-woman-pack.jpg",
  },
  {
    key: "homeEcoCare",
    label: "Home Eco Care Photo",
    section: "Homepage",
    defaultUrl: "/images/why-hezlee/hezlee-home-eco-care.jpg",
  },
  {
    key: "homeLayersProtection",
    label: "Home Layers & Protection Photo",
    section: "Homepage",
    defaultUrl: "/images/why-hezlee/hezlee-home-layers-protection.jpg",
  },
  {
    key: "homeSpotlight",
    label: "Home Launch Spotlight Photo",
    section: "Homepage",
    defaultUrl: "/images/hero/hezlee-purple-campaign-comfort.jpg",
  },
  {
    key: "loginPortrait",
    label: "Login & Register Portrait",
    section: "Login",
    defaultUrl: "/images/hezlee-login-portrait.png",
  },
  {
    key: "aboutHero",
    label: "About Us Hero Portrait",
    section: "About Us",
    defaultUrl: "/images/about/hezlee-brand-story-woman-pack.jpg",
  },
  {
    key: "aboutPouch",
    label: "About Us Pouch Close-Up",
    section: "About Us",
    defaultUrl: "/images/products/hezlee-sanitary-pad-pouch-hands.jpg",
  },
  {
    key: "aboutCotton",
    label: "About Us Natural Cotton Basket",
    section: "About Us",
    defaultUrl: "/images/products/hezlee-cotton-pad-basket-closeup.jpg",
  },
  {
    key: "aboutEco",
    label: "About Us Sustainable Eco Card",
    section: "About Us",
    defaultUrl: "/images/why-hezlee/hezlee-world-soil-day-eco.jpg",
  },
  {
    key: "whySolution",
    label: "Why HEZLEE Cotton Layers",
    section: "Why HEZLEE",
    defaultUrl: "/images/why-hezlee/hezlee-perfect-solution-features.jpg",
  },
  {
    key: "whyProtection",
    label: "Why HEZLEE All-Day Protection",
    section: "Why HEZLEE",
    defaultUrl: "/images/why-hezlee/hezlee-all-day-protection.jpg",
  },
  {
    key: "whyEco",
    label: "Why HEZLEE Eco Range",
    section: "Why HEZLEE",
    defaultUrl: "/images/why-hezlee/hezlee-world-soil-day-eco.jpg",
  },
  {
    key: "catSanitaryPads",
    label: "Category: Sanitary Pads",
    section: "Categories",
    defaultUrl: "/images/hero/hezlee-purple-campaign-comfort.jpg",
  },
  {
    key: "catEcoProducts",
    label: "Category: Eco Products",
    section: "Categories",
    defaultUrl: "/images/eco-napkins-photo.jpg",
  },
  {
    key: "catAnionChipPads",
    label: "Category: Anion Chip Pads",
    section: "Categories",
    defaultUrl: "/images/anion-chip-photo.jpg",
  },
  {
    key: "catBabyDiapers",
    label: "Category: Baby Diapers",
    section: "Categories",
    defaultUrl: "/images/baby-diapers-photo.jpg",
  },
];

export type SitePhotosMap = Record<SitePhotoKey, string>;

export const DEFAULT_SITE_PHOTOS: SitePhotosMap = Object.fromEntries(
  SITE_PHOTO_FIELDS.map((f) => [f.key, f.defaultUrl])
) as SitePhotosMap;
