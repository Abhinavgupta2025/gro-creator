const foodCreatorImg = '/assets/images/food_creator_filming_1795718820767.jpg';
const photographerImg = '/assets/images/creator_portrait_raipur_1795716971722.jpg';
const filmmakerImg = '/assets/images/filmmaking_production_frame_1795716972076.jpg';
const artistImg = '/assets/images/artist_creator_studio_1795718825314.jpg';
const travelImg = '/assets/images/travel_landscape_frame_1795716973263.jpg';
const musicImg = '/assets/images/music_studio_frame_1795716974726.jpg';
const culinaryTableImg = '/assets/images/culinary_editorial_frame_1795716972802.jpg';
const brandTeamImg = '/assets/images/brand_team_reviewing_1795718825425.jpg';

export type ModalKind =
  | 'creator-apply'
  | 'brand-enquiry'
  | 'sign-in'
  | 'contact'
  | 'privacy'
  | 'terms'
  | null;

export const PHOTO_ASSETS = {
  foodCreator: {
    src: foodCreatorImg,
    alt: 'Food creator filming regional dishes on a sunlit wooden table',
  },
  photographer: {
    src: photographerImg,
    alt: 'Photographer holding a mirrorless camera in daylight',
  },
  filmmaker: {
    src: filmmakerImg,
    alt: 'Independent filmmaker pulling focus on a compact cinema camera',
  },
  artist: {
    src: artistImg,
    alt: 'Visual artist sketching in a sunlit studio',
  },
  travel: {
    src: travelImg,
    alt: 'Travel creator photographing misty hills and waterfalls in Chhattisgarh',
  },
  music: {
    src: musicImg,
    alt: 'Musician studio with acoustic guitar and microphone',
  },
  culinaryTable: {
    src: culinaryTableImg,
    alt: 'Regional Indian dishes plated on stoneware ceramics',
  },
  brandTeam: {
    src: brandTeamImg,
    alt: 'Creative team reviewing photography contact sheets and portfolios',
  },
} as const;

export const CHHATTISGARH_DISTRICTS: string[] = [
  'Raipur',
  'Bhilai',
  'Durg',
  'Bilaspur',
  'Jagdalpur',
  'Bastar',
  'Korba',
  'Raigarh',
  'Surguja',
];

export interface JobPillar {
  number: string;
  strokeClass: string;
  title: string;
  description: string;
}

export const THREE_JOBS: JobPillar[] = [
  {
    number: '01',
    strokeClass: 'num-outline-orange',
    title: 'Showcase your work',
    description:
      'A proper public profile with your best work, your categories, your city and every link that matters. More than a bio link.',
  },
  {
    number: '02',
    strokeClass: 'num-outline-blue',
    title: 'Get discovered by brands',
    description:
      'Brands and agencies browse creators by category and location, see what you make and send you an enquiry.',
  },
  {
    number: '03',
    strokeClass: 'num-outline-ink',
    title: 'Manage your creator journey',
    description:
      'A private workspace for opportunities, applications and collaborations. Same account as your public profile.',
  },
];

export interface RouteStage {
  step: number;
  title: string;
  description: string;
  badge?: string;
  nodeBg: string;
  nodeText: string;
}

export const FIVE_ROUTE_STAGES: RouteStage[] = [
  {
    step: 1,
    title: 'Join',
    badge: 'YOU ARE HERE',
    description: "Apply for founding access. It's free and the form is short.",
    nodeBg: 'bg-[#D6F836]',
    nodeText: 'text-[#141413]',
  },
  {
    step: 2,
    title: 'Build your profile',
    description:
      'Pick your categories and city. Add Instagram, YouTube and portfolio links. Choose your best work.',
    nodeBg: 'bg-[#FAF6EE]',
    nodeText: 'text-[#141413]',
  },
  {
    step: 3,
    title: 'Get discovered',
    description:
      'Once your application is reviewed and your profile is published, brands and agencies can find you.',
    nodeBg: 'bg-[#FF4B1F]',
    nodeText: 'text-white',
  },
  {
    step: 4,
    title: 'Connect with brands',
    description: 'Receive enquiries and explore opportunities that fit what you make.',
    nodeBg: 'bg-[#FAF6EE]',
    nodeText: 'text-[#141413]',
  },
  {
    step: 5,
    title: 'Manage your work',
    description: 'Track applications and collaborations from your private workspace.',
    nodeBg: 'bg-[#2538F5]',
    nodeText: 'text-white',
  },
];

export type ModuleRollout = 'launch' | 'rolling' | 'planned';

export interface WorkspaceTab {
  id: string;
  label: string;
  status: ModuleRollout;
  sectionTag: string;
  heading: string;
  body: string;
  checklist?: string[];
  secondaryTitle: string;
  secondaryBody: string;
}

export const WORKSPACE_TABS: WorkspaceTab[] = [
  {
    id: 'overview',
    label: 'Overview',
    status: 'launch',
    sectionTag: 'BEFORE YOUR PROFILE GOES PUBLIC',
    heading: 'Profile setup checklist',
    body: 'Complete your founding profile so brands can find your craft as soon as the directory opens.',
    checklist: [
      'Add a photo and a short intro',
      'Choose your categories and city',
      'Add your social and portfolio links',
      'Pick your featured work',
    ],
    secondaryTitle: 'Opportunities',
    secondaryBody:
      "Nothing here yet. When brands post opportunities that match your categories, they'll show up here.",
  },
  {
    id: 'my-profile',
    label: 'My profile',
    status: 'launch',
    sectionTag: 'AT LAUNCH · PUBLIC IDENTITY',
    heading: 'Edit what brands see',
    body: 'Update your bio, working districts, primary and secondary categories, and public links anytime.',
    checklist: [
      'Public handle and short introduction',
      'Primary category + secondary disciplines',
      'Chhattisgarh city and travel availability',
    ],
    secondaryTitle: 'Privacy controls',
    secondaryBody:
      'Your email, phone number and account settings stay private until you choose to reply to a brand.',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    status: 'launch',
    sectionTag: 'AT LAUNCH · FEATURED WORK',
    heading: 'Lead with your strongest pieces',
    body: 'Pin selected reels, YouTube films, photo series or articles so visitors see your best craft first.',
    checklist: [
      'Add external YouTube, Reel or Behance links',
      'Group work by project or format',
      'Reorder featured pieces anytime',
    ],
    secondaryTitle: 'No forced OAuth',
    secondaryBody:
      'Add public URLs manually whenever you want. Connecting Instagram is always optional.',
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    status: 'rolling',
    sectionTag: 'ROLLING OUT · REGIONAL BRIEFS',
    heading: 'Open briefs matched to your work',
    body: 'As brands and agencies publish campaign briefs and shoot requests, browse opportunities filtered to your city and categories.',
    secondaryTitle: 'Cohort rollout',
    secondaryBody:
      'Brand briefs open progressively alongside the founding creator cohort across Chhattisgarh.',
  },
  {
    id: 'applications',
    label: 'Applications',
    status: 'rolling',
    sectionTag: 'ROLLING OUT · PITCH TRACKER',
    heading: 'Keep every pitch organised',
    body: 'Apply to open briefs with your Grovyn profile and track whether an application is sent, reviewed or shortlisted.',
    secondaryTitle: 'Out of random DMs',
    secondaryBody:
      'Every application stays neatly recorded here instead of getting buried in chat requests.',
  },
  {
    id: 'collaborations',
    label: 'Collaborations',
    status: 'planned',
    sectionTag: 'PLANNED · PROJECT WORKSPACE',
    heading: 'Track briefs and deliverables',
    body: 'A structured space to organise active shoot timelines, deliverables and brand contacts once you start collaborating.',
    secondaryTitle: 'Status: Planned',
    secondaryBody:
      'Being shaped with feedback from founding creators after profiles and discovery launch.',
  },
  {
    id: 'finance',
    label: 'Finance',
    status: 'planned',
    sectionTag: 'PLANNED · CREATOR ADMIN',
    heading: 'Simple project rate and invoice notes',
    body: 'Keep agreed project terms, invoice records and payment notes organised in one private place.',
    secondaryTitle: 'Status: Planned',
    secondaryBody:
      'Planned for a later release. No fake revenue counters or invented deal numbers.',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    status: 'planned',
    sectionTag: 'PLANNED · HONEST VISIBILITY',
    heading: 'Clear discovery insights',
    body: 'See transparent profile discovery counts and portfolio clicks where supported, with zero vanity noise.',
    secondaryTitle: 'Status: Planned',
    secondaryBody:
      "When numbers appear here, you'll always know exactly where they came from.",
  },
];

export const SAMPLE_PUBLIC_PROFILE = {
  name: 'Aarav Sahu',
  handle: '@aaravsahu.cg',
  location: 'Raipur, Chhattisgarh',
  categories: ['Food and Culinary', 'Film and Production'],
  intro:
    'Visual storyteller documenting Chhattisgarh kitchens, cafe menus and short documentary reels from Raipur to Bastar.',
  avatar: PHOTO_ASSETS.photographer.src,
  avatarAlt: PHOTO_ASSETS.photographer.alt,
  socialLinks: [
    { label: 'Instagram', value: '@aaravsahu.cg' },
    { label: 'YouTube', value: 'Aarav Films CG' },
    { label: 'Portfolio', value: 'behance.net/aarav-sample' },
  ],
  featuredWork: [
    {
      title: 'Bastar Monsoon Kitchen',
      format: 'Short Film · 02:40',
      image: PHOTO_ASSETS.foodCreator.src,
      alt: PHOTO_ASSETS.foodCreator.alt,
    },
    {
      title: 'Raipur Morning Roasters',
      format: 'Menu Photography',
      image: PHOTO_ASSETS.culinaryTable.src,
      alt: PHOTO_ASSETS.culinaryTable.alt,
    },
    {
      title: 'Chitrakote Dawn Reel',
      format: 'Travel Visuals',
      image: PHOTO_ASSETS.travel.src,
      alt: PHOTO_ASSETS.travel.alt,
    },
  ],
};

export interface BrandCategoryOption {
  id: string;
  chipLabel: string;
  pluralLabel: string;
  fullCategory: string;
}

export const BRAND_EXPLORER_CATEGORIES: BrandCategoryOption[] = [
  { id: 'food', chipLabel: 'Food', pluralLabel: 'Food creators', fullCategory: 'Food and Culinary' },
  { id: 'travel', chipLabel: 'Travel', pluralLabel: 'Travel creators', fullCategory: 'Travel and Tourism' },
  { id: 'photography', chipLabel: 'Photography', pluralLabel: 'Photographers', fullCategory: 'Photography' },
  { id: 'film', chipLabel: 'Film', pluralLabel: 'Filmmakers', fullCategory: 'Film and Production' },
  { id: 'fashion', chipLabel: 'Fashion', pluralLabel: 'Fashion creators', fullCategory: 'Fashion and Style' },
  { id: 'music', chipLabel: 'Music', pluralLabel: 'Musicians', fullCategory: 'Music' },
];

export const BRAND_EXPLORER_LOCATIONS: string[] = [
  'Raipur',
  'Bhilai',
  'Durg',
  'Bilaspur',
  'Jagdalpur',
  'Bastar',
  'Korba',
  'Raigarh',
  'Surguja',
  'Anywhere in CG',
];

export const BRAND_USE_CASES = [
  {
    title: 'RESTAURANTS AND CAFÉS',
    description: 'Food creators for a menu launch or a new outlet.',
  },
  {
    title: 'HOTELS AND HOMESTAYS',
    description: 'Travel creators to show what a stay actually feels like.',
  },
  {
    title: 'TOURISM BRANDS',
    description: 'Storytellers who know the region from Raipur to Bastar.',
  },
  {
    title: 'AGENCIES',
    description: 'Photographers, filmmakers and creators to source for clients, and come back to for the next brief.',
  },
  {
    title: 'CONSUMER BRANDS',
    description: 'Local creators for regional campaigns that need to sound local.',
  },
  {
    title: 'EVENTS',
    description: 'Creators for coverage, reels and on-ground content.',
  },
];

export interface CategoryChip {
  name: string;
  tiltClass: string;
  tintClass: string;
}

export const CREATOR_CATEGORY_CHIPS: CategoryChip[] = [
  { name: 'Food and Culinary', tiltClass: '-rotate-[1.2deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Travel and Tourism', tiltClass: 'rotate-[1deg]', tintClass: 'bg-[#D6F836]' },
  { name: 'Fashion and Style', tiltClass: '-rotate-[0.8deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Lifestyle', tiltClass: 'rotate-[1.5deg]', tintClass: 'bg-[#E9E1D3]' },
  { name: 'Photography', tiltClass: '-rotate-[1deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Videography', tiltClass: 'rotate-[0.8deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Film and Production', tiltClass: 'rotate-[1.1deg]', tintClass: 'bg-[#D6F836]' },
  { name: 'Music', tiltClass: '-rotate-[1.4deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Art and Illustration', tiltClass: 'rotate-[0.9deg]', tintClass: 'bg-[#E9E1D3]' },
  { name: 'Comedy and Entertainment', tiltClass: '-rotate-[0.7deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Education', tiltClass: 'rotate-[1.2deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Technology', tiltClass: '-rotate-[1.3deg]', tintClass: 'bg-[#D6F836]' },
  { name: 'Fitness and Wellness', tiltClass: 'rotate-[0.8deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Gaming', tiltClass: '-rotate-[1.5deg]', tintClass: 'bg-[#E9E1D3]' },
  { name: 'Beauty', tiltClass: 'rotate-[1.1deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Business', tiltClass: '-rotate-[0.9deg]', tintClass: 'bg-[#FAF6EE]' },
  { name: 'Culture and Community', tiltClass: 'rotate-[1.2deg]', tintClass: 'bg-[#D6F836]' },
  { name: 'Other Creative Fields', tiltClass: '-rotate-[0.8deg]', tintClass: 'bg-[#FAF6EE]' },
];

export const ALL_CATEGORIES: string[] = CREATOR_CATEGORY_CHIPS.map((c) => c.name);

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-grovyn',
    question: 'What is Grovyn?',
    answer:
      'Grovyn Creator Network is a creator discovery platform and personal creator workspace starting in Chhattisgarh. Creators build a clean public profile with their best work and social links, while brands and agencies discover regional talent by category and city.',
  },
  {
    id: 'is-it-free',
    question: 'Is it free?',
    answer: 'Yes. Applying and joining Grovyn Creator Network is free at launch.',
  },
  {
    id: 'big-following',
    question: 'Do I need a big following?',
    answer:
      'No. There is no follower minimum. A photographer with 1,000 followers and strong work belongs here just as much as a creator with a large audience.',
  },
  {
    id: 'connect-instagram',
    question: 'Do I have to connect my Instagram?',
    answer:
      'No. Connecting Instagram is optional. Adding your public username or portfolio links manually is enough for your profile to work.',
  },
  {
    id: 'guarantee-deals',
    question: 'Does joining guarantee brand deals?',
    answer:
      'No. Joining makes your work easier for brands, local businesses and agencies to discover, but it does not guarantee enquiries or paid collaborations.',
  },
  {
    id: 'after-apply',
    question: 'What happens after I apply?',
    answer:
      'Applications are reviewed before profiles go public so the founding cohort stays genuine and well-organised. Once live registration is connected on creator.grovyn.in, we contact approved creators via the email address provided.',
  },
  {
    id: 'public-vs-private',
    question: "What's public and what stays private?",
    answer:
      'Your public profile shows your name, city, categories, short bio, featured work and public social links. Your private email address, phone number and workspace activity stay private.',
  },
  {
    id: 'brands-how-to-use',
    question: "I'm a brand or agency. How do I use Grovyn?",
    answer:
      'Use the brand brief form or explore filters to share what kind of creators and districts you are looking for. As the founding creator cohort opens, you can browse profiles directly by category and location.',
  },
  {
    id: 'only-chhattisgarh',
    question: 'Is Grovyn only for Chhattisgarh?',
    answer:
      'Chhattisgarh is our starting point, from Raipur to Bastar, because the gap between local creators and brands is real. Grovyn is built to expand and connect creators across India.',
  },
  {
    id: 'govt-or-awards',
    question: 'Is Grovyn a government or awards initiative?',
    answer:
      'No. Grovyn is an independent product. It is not affiliated with, endorsed by or operated by any government body, awards organisation or other creator platform.',
  },
];
