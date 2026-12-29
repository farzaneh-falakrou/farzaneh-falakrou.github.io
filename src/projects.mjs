// Published order drives cards, CAD rotation, navigation and route coverage.
// Pair asterisks around the words to emphasize. Backdrops belong to the artwork.
export const featuredCount = 3;
export const projects = [
  {
    slug: 'shortlist_case_study',
    name: '*Shortlist*',
    plan: { asset: 'Shortlist', layers: ['Job ad', 'Ranking', 'Feedback'] },
    summary: 'How I built a job search dashboard that uses AI to filter and rank openings and lets me challenge its decisions.',
    year: '2026',
    tags: ['Web App', 'Product Design', 'AI'],
    stats: 'Personal project',
    image: 'visuals/work.png',
    alt: 'Shortlist on a Surface Pro, showing ranked jobs and why a UI designer role is a strong match',
    description: 'I built a dashboard for my own job search. AI filters and ranks the openings, and *I can see why a job was ruled out and bring it back*.',
    teaser: 'I found more jobs. Which ones were *worth reading?*',
    backdrop: '#c4dbd3',
    scale: 1,
  },
  {
    slug: 'cutline',
    plan: { asset: 'Cutline', layers: ['Replay', 'Timeline', 'Review'] },
    name: '*Cutline*',
    summary: 'How I designed and built a workspace for experts to check AI suggestions, correct labels and find missed events in recordings.',
    year: '2026',
    tags: ['Web App', 'Product Design', 'AI'],
    stats: 'Independent project',
    image: 'visuals/review.jpg',
    alt: 'Cutline showing a beam routine, two possible jump labels and the timeline of movements',
    backdrop: '#cbd5be',
    scale: 0.9,
    description: 'Experts can check every AI suggestion and still miss an entire jump. I built a workspace that helps them *spot what the model missed*.',
    teaser: 'What if the gymnast jumps twice and *the model sees only one?*',
  },
  {
    slug: "splitsmart-case-study",
    summary: "How I redesigned SplitSmart to help people see what they owe across groups, track shared expenses and settle up with fewer transfers.",
    name: "*SplitSmart*",
    plan: { asset: "SplitSmart", layers: ["Dashboard", "Budget", "Ledger"] },
    year: "2026 redesign",
    tags: ["Website", "UX Research", "Fintech"],
    stats: "2 months",
    image: "visuals/splitsmart-home-mock.png",
    alt: "SplitSmart Overview dashboard shown on a MacBook Pro",
    description: "An expense-splitting app for people juggling multiple groups at once. Splitwise, Tricount, and Venmo Groups all show the group's side of the ledger — *none show what it costs you personally*.",
    teaser: "Every expense app tracks the group's money. SplitSmart tracks *yours*.",
    backdrop: "#e0d8f7",
    scale: 1.16,
  },
  {
    slug: "dino_studio_case_study",
    summary: "How I turned a Natural History Museum dataset into Dino Studio, a single-page experience for exploring hundreds of dinosaurs by time, place and diet.",
    name: "*Dino* Studio",
    plan: { asset: "DinoStudio", layers: ["Taxonomy", "Timeline", "Fossils"] },
    year: "2026 redesign",
    tags: ["Web App", "Information Design", "EdTech"],
    stats: "6 weeks",
    image: "visuals/dino-home-laptops.png",
    alt: "Dino Studio app shown on two floating laptops — the homepage in light mode and the search, map, and results view in dark mode",
    description: "A one-page app turning a Natural History Museum dataset of hundreds of dinosaurs into something people actually want to explore. *A large, complex dataset made simple, clear, and easy to browse.*",
    teaser: "A museum's worth of dinosaur data. One scroll to explore *all* of it.",
    backdrop: "#f4efe1",
    scale: 1.15,
  },
  {
    slug: "homelon_case_study",
    summary: "How I designed Homelon to help first-time homebuyers compare listings side by side, explore neighborhoods and contact agents.",
    name: "*Homelon*",
    plan: { asset: "Homelon", layers: ["Map", "Listings", "Compare"] },
    year: "2023",
    tags: ["Web App", "UI Design", "PropTech"],
    stats: "2 months",
    image: "visuals/homelon-home-mock.png",
    alt: "Homelon shown on two iPhones — a property detail for The Berlin Retreat and the map search results screen",
    description: "Home search platform for first-time buyers — a population terrified by listings written for sellers. *A side-by-side comparison view that turns overwhelm into a confident decision.*",
    teaser: "Real estate listings bury buyers in *information*. Homelon leads with comparison.",
    backdrop: "#d9ead7",
    scale: 1,
  },
  {
    slug: "top_notch_case_study",
    summary: "How I designed and tested Top-notch Beauty, a mobile app for personal beauty advice, virtual makeup try-on and shopping.",
    name: "*Top-notch* Beauty",
    plan: { asset: "TopNotch", layers: ["Mesh", "Booking", "Experts"] },
    year: "2023",
    tags: ["Mobile App", "UX Research", "Beauty & Wellness"],
    stats: "6 months",
    image: "visuals/topnotch-home.jpg",
    alt: "Top-notch Beauty app screens: find an expert and virtual makeup try-on",
    description: "Beauty experts, virtual try-on and shopping in one app, for advice that fits your own skin. *The full UX process, from interviews and card sorting to two rounds of usability testing.*",
    teaser: "Beauty advice online is loud and biased. Top-notch Beauty makes it *personal*.",
    backdrop: "#d8e4f9",
    scale: 1,
  },
];

export const slugs = projects.map(project => project.slug);
export const routes = ['/', ...slugs.map(slug => '/' + slug + '/')];

export function nextProject(pathname) {
  const slug = pathname.split('/')[1];
  const index = slugs.indexOf(slug);
  if (index < 0) throw Error('Unregistered case study ' + pathname);
  return projects[(index + 1) % projects.length];
}
