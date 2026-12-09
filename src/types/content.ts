export type Locale = 'en' | 'ar';

export interface NavItem {
  key: string;
  label: string;
  href: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  iconName: string;
  image?: string;
  scope: string[];
  deliverables: {
    items: string[];
    isProposed?: boolean;
  };
  highlightTag: string;
}

export type Discipline = 'branding' | 'social' | 'ads' | 'photography' | 'videography' | 'motion' | 'events' | 'web';

export interface MediaGalleryItem {
  title: string;
  caption: string;
  aspectRatio?: string;
  video?: string;
  image?: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  client: string;
  category: string;
  categoryKey: 'strategy' | 'social' | 'ads' | 'production' | 'web';
  year: string;
  summary: string;
  fullStory: string;
  verifiedScope: string[];
  isVerifiedProject: boolean;
  sourceNote: string;
  heroColor: string;
  tags: string[];
  image?: string;
  badge?: string;
  clientLogo?: string;
  video?: string;
  disciplines?: Discipline[];
  sortOrder?: number;
  published?: boolean;
  galleryItems?: MediaGalleryItem[];
}

export interface ClientImageItem {
  url: string;
  caption?: string;
}

export interface ClientItem {
  id: string;
  name: string;
  subtitle?: string;
  logo?: string;
  website?: string;
  images: ClientImageItem[];
  published?: boolean;
  sortOrder?: number;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  author: string;
  category: string;
  tags: string[];
  publishedAt: string;
  readTime?: string;
  published?: boolean;
  galleryItems?: MediaGalleryItem[];
}

export interface ProcessStep {
  stepNumber: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  positioning: string;
  emails: {
    primary: string;
    secondary: string;
  };
  phones: {
    cairo: {
      display: string;
      raw: string;
      whatsappUrl: string;
      address?: string;
      addressAr?: string;
      note?: string;
    };
    saudi: {
      display: string;
      raw: string;
      secondaryDisplay?: string;
      secondaryRaw?: string;
      whatsappUrl: string;
      secondaryWhatsappUrl?: string;
      address?: string;
      addressAr?: string;
      note?: string;
    };
  };
  socialLinks: {
    facebook: string;
    linkedin: string;
    instagram: string;
    behance: string;
    tiktok?: string;
    snapchat: string;
  };
}

