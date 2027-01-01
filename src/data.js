import localheart from './assets/img/localheart.webp'
import starstage from './assets/img/starstage.webp'
import crmTeam from './assets/img/crm-team.webp'
import crmCard from './assets/img/crm-card.webp'
import campus from './assets/img/campus.webp'
import financehub from './assets/img/financehub.webp'
import pokeble from './assets/img/pokeble.webp'
import reelradar from './assets/img/reelradar.webp'
import rutimer from './assets/img/rutimer.webp'
import fireup from './assets/img/fireup.webp'
import aerox from './assets/img/aerox.webp'
import idol from './assets/img/idol.webp'
import room from './assets/img/room.webp'
import paper from './assets/img/paper.webp'
import awe from './assets/img/awe.webp'
import creation from './assets/img/creation.webp'
import { SIM_PATH } from './visits.js'

export const GITHUB = 'https://github.com/Git-Ganesh123'
export const LINKEDIN = 'https://www.linkedin.com/in/ganesh-bhat-33a20b216/'

export const EMAIL = 'ganeshmb05@gmail.com'
export const PHONE = '+61 460 968 864'
export const WCA = 'https://www.worldcubeassociation.org/persons/2014BHAT07'

// `invite` is the line on the page's door on the home view.
export const pages = [
  { key: 'home', label: 'Home' },
  { key: 'experience', label: 'Experience', invite: 'My roles' },
  { key: 'code', label: 'Code', invite: 'My apps' },
  { key: 'art', label: 'Art', invite: 'Drawings' },
  { key: 'design', label: 'Hustling', invite: 'Branding' },
  { key: 'contact', label: 'Contact', invite: 'Say hello' },
]

// They stand in a circle in this order. LocalHeart is in the middle when the page opens, with
// the next ones on its right and the last ones on its left.
export const codeProjects = [
  {
    id: 'localheart',
    title: 'LocalHeart',
    line: 'Your own AI, on your own computer.',
    description:
      'A desktop app that checks what your computer can run, downloads an AI model in one click and lets you chat with it. Free, private and works offline on Mac, Windows and Linux.',
    image: localheart,
    alt: 'LocalHeart banner reading: Your own AI. On your computer.',
    size: [1760, 820],
    date: '2026',
    tags: ['Tauri', 'React', 'TypeScript', 'Rust'],
    live: { href: 'https://mylocalheart.com/', label: 'Visit site' },
    github: `${GITHUB}/LocalHeart`,
  },
  {
    id: 'starstage',
    title: 'StarStage',
    line: 'Point at the sky and see what’s there.',
    description:
      'An iPhone app that names the stars, planets and constellations in front of you. Pick one and an arrow leads you to it. If it’s cloudy, it suggests somewhere nearby with a clear sky. No login, no ads, no tracking.',
    image: starstage,
    alt: 'StarStage’s icon beside three of its screens: Orion with its stars named, an arrow pointing to Saturn, and a clear sky found 30 km west',
    size: [1600, 900],
    date: '2026',
    tags: ['Swift', 'SwiftUI', 'Open-Meteo'],
    note: 'On its way to the App Store.',
  },
  {
    id: 'crm',
    title: 'Tutoring Lead CRM',
    line: 'A crowded Notion table, made into a simple CRM.',
    description:
      'New leads flow in from Notion within minutes, and each becomes a card with its details, contact log, pipeline stage and next contact date. Staff can see who to contact today, plan ahead in a calendar, assign leads and track trials.',
    image: crmTeam,
    alt: 'The CRM’s team view with invented people: each lead is a name tag under the person looking after it',
    size: [1776, 999],
    date: '2026',
    tags: ['JavaScript', 'Cloudflare Workers', 'D1', 'Notion API'],
    note: 'Private work project, shown with invented people.',
  },
  {
    id: 'proptesting',
    title: 'Proptesting',
    line: 'A Claude skill that hunts for real bugs.',
    description:
      'Finds bugs with property-based testing in Python, TypeScript and Rust. Every property cites its source, and every test has to catch a planted bug before it is kept.',
    rules: ['No property without a source.', 'No test without teeth.', 'No report without a defence.'],
    date: '2026',
    tags: ['Claude skill', 'Python', 'Hypothesis', 'fast-check'],
    live: { href: 'https://www.agensi.io/skills/intent-pbt', label: 'Get it on Agensi' },
    github: `${GITHUB}/proptesting`,
  },
  {
    id: 'pokeble',
    title: 'Pokeble',
    line: 'The rarer your answer, the higher you climb.',
    description:
      'A daily Pokémon trivia game with five prompts and 20 seconds each. Everyone gets the same set, and rare answers take you from the Meadow up to the Sky.',
    image: pokeble,
    alt: 'Pokeble start screen in pixel art: Five prompts. The rarer your answer, the higher you climb.',
    size: [1600, 1000],
    date: '2026',
    tags: ['JavaScript', 'Supabase', 'PokéAPI'],
    live: { href: 'https://git-ganesh123.github.io/Pokeble/', label: 'Play it' },
    github: `${GITHUB}/Pokeble`,
  },
  {
    id: 'reelradar',
    title: 'Reel Radar',
    line: 'Find your next viral trend.',
    description:
      'A web app that helps content creators discover and track popular content on YouTube, TikTok and Instagram.',
    image: reelradar,
    alt: 'Reel Radar search page: Find your next viral trend',
    size: [1600, 864],
    date: '2026',
    tags: ['TypeScript', 'Supabase', 'Claude', 'Vercel'],
    github: `${GITHUB}/reel-radar`,
  },
  {
    id: 'rutimer',
    title: 'RuTimer',
    line: 'A timer for people who solve these.',
    description:
      'A simple Rubik’s cube timer that tracks your solves and averages. A solution generator to help beginners is in progress.',
    image: rutimer,
    alt: 'RuTimer showing a scramble, a timer and session statistics',
    size: [1600, 864],
    date: 'In progress',
    tags: ['JavaScript', 'HTML', 'CSS'],
    github: `${GITHUB}/RuTimer`,
  },
  {
    id: 'financehub',
    title: 'Finance Hub',
    line: 'All your investments in one number.',
    description:
      'A private desktop app that adds up your shares, ETFs, savings and term deposits, with live prices and graphs. There is no account to make, and your holdings stay encrypted on your own computer.',
    image: financehub,
    alt: 'Finance Hub showing a made-up portfolio: one total and a graph, beside shares, ETFs, savings and term deposits',
    size: [1600, 1000],
    date: '2026',
    tags: ['Tauri', 'Rust', 'JavaScript'],
    live: { href: 'https://git-ganesh123.github.io/PersonalFinanceHub/', label: 'Visit site' },
    github: `${GITHUB}/PersonalFinanceHub`,
  },
  {
    id: 'campus',
    title: 'UniMelb Campus Sim',
    line: 'Walk the campus before your first day.',
    description:
      'A 3D walking simulator of the Parkville and Southbank campuses, built from real map data: 7,350 buildings, moving trams, a campus directory and walking directions to your next class.',
    image: campus,
    alt: 'UniMelb Campus Sim start screen over a 3D view of Parkville',
    size: [1280, 720],
    date: '2026',
    tags: ['Three.js', 'JavaScript', 'Python', 'OpenStreetMap'],
    live: { href: 'https://git-ganesh123.github.io/UnimelbGuide/', label: 'Play it' },
    github: `${GITHUB}/UnimelbGuide`,
    visits: SIM_PATH,
  },
]

export const artProjects = [
  {
    id: 'idol',
    title: 'Idol Portrait',
    description:
      'A four-foot tall, hyperrealistic multimedia piece of Lord Ganesh, the Hindu god I was named after.',
    image: idol,
    size: [832, 1066],
    date: '2023',
    medium: 'Charcoal, paint and colour pencil',
  },
  {
    id: 'awe',
    title: 'Awe',
    description:
      'Block painted from start to finish on a piece of scrap plywood. I wanted to show the fear and shock of innocent children caught up in war.',
    image: awe,
    size: [1130, 1396],
    date: '2024',
    medium: 'Acrylic on plywood',
  },
  {
    id: 'paper',
    title: 'Hyperrealism',
    description: 'My first successful attempt at hyperrealism, using only HB pencils.',
    image: paper,
    size: [1179, 1462],
    date: '2024',
    medium: 'Pencil',
  },
  {
    id: 'room',
    title: 'AI Visualised',
    description:
      'I kept picturing an empty room that still felt like someone lived there. I used AI to work out a base image, then sketched this from it.',
    image: room,
    size: [1179, 1272],
    date: '2023',
    medium: 'Graphite pencil',
  },
  {
    id: 'creation',
    title: 'Michelangelo Revamped',
    description: 'My graphite take on one of the most famous artworks of all time.',
    image: creation,
    size: [1118, 728],
    date: '2024',
    medium: 'Graphite pencil',
  },
]

export const designProjects = [
  {
    id: 'crm',
    title: 'Tutoring Lead CRM',
    description:
      'A web app that turns a tutoring company’s crowded Notion table into a simple CRM for its sales team. Shown with invented people.',
    image: crmCard,
    alt: 'A lead’s card in the CRM, for an invented person: outcome buttons, who it is assigned to, contact details and call notes',
    size: [1800, 1290],
    date: '2026',
    fields: 'Product and interface design',
    tools: ['JavaScript', 'CSS', 'Cloudflare Workers'],
    fixesTitle: 'What it fixed from the original Notion setup',
    fixes: [
      ['Hard to scan', 'Each lead was a row in a very wide table. Now it’s a name tag that opens into a clean card.'],
      ['Spread out', 'Applications, trials and sign-ups sat in three tables, so one person could appear several times. Now matching records join into one card, and possible duplicates are flagged.'],
      ['Buried call notes', 'Contact history was crammed into long text fields. Now every lead has a dated contact log.'],
      ['Easy to miss follow-ups', 'Now there’s a Today view, a calendar and overdue flags, and new leads are marked late if nobody contacts them within two days.'],
      ['Manual updates', 'Now one “Contacted today” button logs the call, moves the pipeline stage forward and asks for the next contact date.'],
      ['Unclear ownership', 'Now staff can see just their own leads, claim new ones and get a notice when one is assigned to them.'],
      ['Clutter', 'Old and finished leads sat among active ones. Now they’re sorted or archived.'],
    ],
  },
  {
    id: 'fireup',
    title: 'FireUp Energy Drink',
    description:
      'Prototype can designs for the Fire Up energy drink brand, promoted at the Australian Fitness Expo 2026.',
    image: fireup,
    alt: 'Flat can label for Fire Up energy drink, pineapple flavour',
    size: [1554, 1284],
    date: '2026',
    fields: 'Product and graphic design',
    tools: ['Figma', 'Affinity Designer'],
  },
  {
    id: 'aerox',
    title: 'Aerox Breathing',
    description: 'Helped design the website for Aerox, a nasal strip company.',
    image: aerox,
    alt: 'Aerox website hero: Breathe better, sleep better, perform better',
    size: [1800, 972],
    date: '2025',
    fields: 'Branding and web design',
    tools: ['Figma', 'Cursor', 'CSS'],
  },
]

// `from` and `to` are the first and last month, used to mark current roles.
export const jobs = [
  {
    id: 'phoenixdx',
    company: 'PhoenixDX',
    role: 'Intern, training as a forward deployed engineer',
    from: '2026-12',
    to: '2027-03',
    description:
      'Building client and internal tools with OutSystems and agentic AI workflows, aimed at speed and efficiency.',
    initials: 'PDx',
  },
  {
    id: 'novicate',
    company: 'Novicate Academy',
    role: 'Education consultant, sales',
    from: '2026-09',
    to: '2027-02',
    description:
      'I manage the CRM, reach out to leads through cold calls, and help people choose the right option and sign up.',
    initials: 'N',
  },
  {
    id: 'grilld',
    company: 'Grill’d',
    role: 'Waiter and chef',
    from: '2024-11',
    to: '2025-02',
    description:
      'Daily quotas, food safety and a very fast kitchen at one of Australia’s biggest burger chains.',
    initials: 'G',
  },
  {
    id: 'ebiz',
    company: 'Total eBiz Solutions',
    note: 'Now part of Avanade',
    role: 'Software engineer intern',
    from: '2024-06',
    to: '2024-09',
    description:
      'Helped build an HR chatbot in Python and Copilot Studio with the Google Maps API, added Azure computer and custom vision, and automated processes with Power Automate.',
    initials: 'Te',
  },
]

export const education = [
  {
    school: 'University of Melbourne',
    date: '2024 – present',
    description: 'Bachelor of Design, Computing and Software Systems. Third year in 2027',
  },
  {
    school: 'United World College SEA, Singapore',
    date: '2022 – 2024',
    description:
      'HL Math Analysis and Approaches, Computer Science, Visual Arts. SL Spanish B, Psychology, English',
  },
  {
    school: 'NPS International',
    date: '2018 – 2022',
    description: 'IGCSE, 10 A*',
  },
]

export const skills = {
  Code: ['Python', 'JavaScript', 'Next.js', 'Git', 'Full-stack development', 'OutSystems'],
  Design: ['Figma', 'Illustrator', 'Fusion 360', 'Web design'],
  Art: ['Graphite', 'Charcoal', 'Painting', 'Digital art'],
}
