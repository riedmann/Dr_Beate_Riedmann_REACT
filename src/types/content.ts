// ---- Navigation ------------------------------------------------

export interface NavLink {
  label: string;
  href: string;
}

export interface NavContent {
  title: string;
  links: NavLink[];
}

// ---- Hero ------------------------------------------------------

export interface Slide {
  id: string;
  title: string;
  maintext: string;
  subtext: string;
  image: string;
  dark: boolean;
}

export interface HeroContent {
  slides: Slide[];
  notice?: string;
  noticeActive?: boolean;
}

// ---- Team ------------------------------------------------------

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  description: string;
  image: string;
}

export interface TeamContent {
  title: string;
  description: string;
  members: TeamMember[];
}

// ---- Services --------------------------------------------------

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface ServicesContent {
  title: string;
  description: string;
  items: ServiceItem[];
}

// ---- Contact ---------------------------------------------------

export interface HourEntry {
  day: string;
  time: string;
}

export interface ContactContent {
  name: string;
  address: string;
  city: string;
  phone: string;
  fax: string;
  email: string;
  hours: HourEntry[];
  mapEmbed: string;
}

// ---- Root content ----------------------------------------------

export interface SiteContent {
  nav: NavContent;
  hero: HeroContent;
  team: TeamContent;
  services: ServicesContent;
  contact: ContactContent;
}
