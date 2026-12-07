import { SITE_CONFIG } from '@/lib/constants';
import { decodeAndStripHtml } from '@/utils/wordpress';

export interface AuthorProfile {
  id: number;
  slug: string;
  name: string;
  role: string;
  bio: string;
  avatar: string;
  linkedin?: string;
  articleCount?: number;
}

export interface WordPressAuthorData {
  id?: number;
  name?: string;
  slug?: string;
  description?: string;
  url?: string;
  avatar_urls?: Record<string, string>;
  code?: string;
}

export const KNOWN_AUTHORS: Record<string, AuthorProfile> = {
  'ashish-chauhan': {
    id: 1,
    slug: 'ashish-chauhan',
    name: 'Ashish Chauhan',
    role: 'Co-Founder & COO at Vegnar Greens | Eco Entrepreneur',
    bio: "As Co-Founder & COO of Vegnar, I lead operations and global strategy for our biodegradable product exports, driving B2B growth and contributing to India's international trade ecosystem.",
    avatar: '/assets/1720693421250.jfif',
    linkedin: 'https://www.linkedin.com/in/ashiishchauhan/',
  },
  'vegnar-greens': {
    id: 3,
    slug: 'vegnar-greens',
    name: 'Vegnar Greens',
    role: 'Editorial Team & Eco-Packaging Specialists',
    bio: 'Insights, guides, and industry analysis on sustainable sugarcane bagasse tableware, eco-friendly food packaging, and green living from the Vegnar Green team.',
    avatar: '/assets/img/vegnar-green.png',
    linkedin: 'https://www.linkedin.com/company/vegnar-green',
  },
  'tushar-hirani': {
    id: 2,
    slug: 'tushar-hirani',
    name: 'Tushar Hirani',
    role: 'Co-Founder & Sales Director at Vegnar Greens | Eco Entrepreneur',
    bio: 'As Sales Director at Vegnar Greens, I lead our global sales and export strategies connecting Indian eco-friendly innovations with international buyers.',
    avatar: '/assets/1745051915695.jfif',
    linkedin: 'https://www.linkedin.com/in/hiranitushar/',
  },
  'meet-vegnar': {
    id: 4,
    slug: 'meet-vegnar',
    name: 'Meet Jadav',
    role: 'SEO, AEO & GEO Consultant | Author at Vegnar Green',
    bio: 'Jadav Meet is an experienced SEO Consultant with 10+ years of expertise in SEO, AEO (Answer Engine Optimization), and GEO (Generative Engine Optimization). He specializes in improving search visibility, building brand authority, and driving organic growth through strategic content optimization and AI-powered search strategies. At Vegnar Green, he shares insights on sustainable packaging and eco-friendly bagasse products.',
    avatar: '/assets/meet-jadav.jpg',
    linkedin: 'https://www.linkedin.com/in/jadavmeet/',
  },
};

export const AUTHOR_ALIASES: Record<string, string> = {
  '1': 'ashish-chauhan',
  'chauhanashish360gmail-com': 'ashish-chauhan',
  'chauhanashish360@gmail.com': 'ashish-chauhan',
  'ashish-chauhan': 'ashish-chauhan',
  'ashish': 'ashish-chauhan',

  '3': 'vegnar-greens',
  'meet': 'vegnar-greens',
  'vegnar-greens': 'vegnar-greens',
  'vegnar-green': 'vegnar-greens',
  'vegnar': 'vegnar-greens',

  '2': 'tushar-hirani',
  'tushar-hirani': 'tushar-hirani',
  'tushar': 'tushar-hirani',

  '4': 'meet-vegnar',
  'meet-vegnar': 'meet-vegnar',
  'meet-jadav': 'meet-vegnar',
  'jadav-meet': 'meet-vegnar',
  'jadavmeet': 'meet-vegnar',
};

const DEFAULT_AVATAR = '/assets/img/vegnar-green.png';
const DEFAULT_ROLE = 'Author at Vegnar Green';
const DEFAULT_BIO =
  'Author and contributor at Vegnar Green sharing insights on sustainable living and biodegradable products.';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isEmailLike(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function cleanAuthorBio(description?: string): string {
  if (!description) return '';
  return decodeAndStripHtml(description)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function findKnownAuthor(identifiers: Array<string | number | undefined>): AuthorProfile | undefined {
  for (const identifier of identifiers) {
    if (identifier === undefined || identifier === null || identifier === '') continue;
    const key = String(identifier).toLowerCase().trim();
    const canonicalSlug = AUTHOR_ALIASES[key] || key;
    if (KNOWN_AUTHORS[canonicalSlug]) {
      return KNOWN_AUTHORS[canonicalSlug];
    }
  }
  return undefined;
}

export function buildAuthorProfileFromWp(wpUser: WordPressAuthorData): AuthorProfile {
  const known = findKnownAuthor([wpUser.id, wpUser.slug, wpUser.name]);
  const wpName = wpUser.name ? decodeAndStripHtml(wpUser.name).trim() : '';
  const name = wpName && !isEmailLike(wpName) ? wpName : known?.name || wpName || 'Vegnar Green';
  const slug =
    known?.slug ||
    wpUser.slug?.toLowerCase().trim() ||
    (wpName ? toSlug(wpName) : String(wpUser.id || 'vegnar-greens'));
  const bio = cleanAuthorBio(wpUser.description) || known?.bio || DEFAULT_BIO;
  const avatar =
    known?.avatar ||
    wpUser.avatar_urls?.['96'] ||
    wpUser.avatar_urls?.['48'] ||
    wpUser.avatar_urls?.['24'] ||
    DEFAULT_AVATAR;

  return {
    id: wpUser.id ?? known?.id ?? 0,
    slug,
    name,
    role: known?.role || DEFAULT_ROLE,
    bio,
    avatar,
    linkedin: known?.linkedin,
  };
}

export function getAuthorProfile(identifier: string | number): AuthorProfile {
  const known = findKnownAuthor([identifier]);
  if (known) {
    return known;
  }

  const key = String(identifier).toLowerCase().trim();
  const canonicalSlug = AUTHOR_ALIASES[key] || key;

  return {
    id: typeof identifier === 'number' ? identifier : 0,
    slug: canonicalSlug,
    name: key.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    role: DEFAULT_ROLE,
    bio: DEFAULT_BIO,
    avatar: DEFAULT_AVATAR,
  };
}

export interface WordPressPostAuthorInput {
  author?: number;
  _embedded?: {
    author?: WordPressAuthorData[];
  };
}

export function getAuthorFromPost(post?: WordPressPostAuthorInput | null): AuthorProfile {
  const embedded = post?._embedded?.author?.[0] as WordPressAuthorData | undefined;
  if (embedded && !embedded.code && (embedded.name || embedded.slug || embedded.id)) {
    return buildAuthorProfileFromWp({
      ...embedded,
      id: embedded.id ?? post?.author,
    });
  }

  if (post?.author) {
    const known = findKnownAuthor([post.author]);
    if (known) {
      return known;
    }
  }

  return KNOWN_AUTHORS['vegnar-greens'];
}

function matchesAuthorIdentifier(author: AuthorProfile, identifier: string): boolean {
  const key = identifier.toLowerCase().trim();
  const canonicalSlug = AUTHOR_ALIASES[key] || key;

  return (
    author.slug.toLowerCase() === canonicalSlug ||
    author.slug.toLowerCase() === key ||
    String(author.id) === key ||
    author.name.toLowerCase() === key ||
    toSlug(author.name) === key
  );
}

export async function fetchAllAuthors(): Promise<AuthorProfile[]> {
  const timeout = 15000;
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    const res = await fetch(`${SITE_CONFIG.CMS_URL}/wp-json/wp/v2/users?per_page=100`, {
      signal: controller.signal,
      next: { revalidate: 300 },
    });

    clearTimeout(id);

    if (!res.ok) {
      console.error(`Failed to fetch WordPress authors: ${res.status}`);
      return Object.values(KNOWN_AUTHORS);
    }

    const users: WordPressAuthorData[] = await res.json();
    const dynamicAuthors = Array.isArray(users)
      ? users.filter((u) => !u.code && (u.name || u.slug || u.id)).map(buildAuthorProfileFromWp)
      : [];

    const seenSlugs = new Set(dynamicAuthors.map((a) => a.slug));
    const seenIds = new Set(dynamicAuthors.filter((a) => a.id > 0).map((a) => a.id));

    for (const known of Object.values(KNOWN_AUTHORS)) {
      if (!seenSlugs.has(known.slug) && !seenIds.has(known.id)) {
        dynamicAuthors.push(known);
      }
    }

    return dynamicAuthors;
  } catch (err) {
    console.error('Error fetching WordPress authors:', err);
    return Object.values(KNOWN_AUTHORS);
  }
}

export async function fetchAuthorBySlugOrId(
  identifier: string | number
): Promise<AuthorProfile | null> {
  const raw = decodeURIComponent(String(identifier)).trim();
  if (!raw) return null;

  const key = raw.toLowerCase();
  const allAuthors = await fetchAllAuthors();
  const matched = allAuthors.find((author) => matchesAuthorIdentifier(author, key));
  if (matched) {
    return matched;
  }

  // Fallback direct lookup in WordPress if not present in the initial list
  try {
    const endpoint = /^\d+$/.test(key)
      ? `${SITE_CONFIG.CMS_URL}/wp-json/wp/v2/users/${key}`
      : `${SITE_CONFIG.CMS_URL}/wp-json/wp/v2/users?slug=${encodeURIComponent(key)}`;

    const res = await fetch(endpoint, { next: { revalidate: 300 } });
    if (res.ok) {
      const data = await res.json();
      const wpUser: WordPressAuthorData | undefined = Array.isArray(data) ? data[0] : data;
      if (wpUser && !wpUser.code && (wpUser.name || wpUser.slug || wpUser.id)) {
        return buildAuthorProfileFromWp(wpUser);
      }
    }
  } catch (err) {
    console.error('Error fetching author by identifier:', err);
  }

  return findKnownAuthor([key]) ?? null;
}
