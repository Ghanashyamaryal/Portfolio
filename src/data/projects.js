// Featured products. Copy comes from each product's public site.
// Double-check `role`, `year` and `stack` against what you actually did on each one.

const projects = [
  {
    slug: "inska-ai",
    name: "Inska AI",
    category: "AI · Web app",
    year: "2026",
    role: "Founding team · Full-stack developer",
    client: "Inska AI (own product)",
    services: ["AI product", "Web app", "2D & 3D design"],
    url: "https://www.inskaai.com/",
    image: "/projects/inska-ai.jpg",
    tone: "#1c1714",
    tagline: "Describe your house. Get real drawings.",
    summary:
      "Describe a house in plain language and get a dimensioned 2D floor plan and a live 3D model, refined with every prompt.",
    description:
      "An AI house designer: write one sentence, get real drawings. A dimensioned floor plan and a walkable 3D model that update as you talk.",
    overview: [
      "Inska AI turns a sentence like “three bedrooms on a 12 by 10 metre plot with a garage” into a fully dimensioned 2D floor plan and a live 3D model in seconds. No CAD, no learning curve.",
      "As part of the founding team I work across the stack, from the pipeline that turns language into design commands to the editor people use every day.",
    ],
    features: [
      { title: "Describe", text: "Plain-language briefs become precise, editable design commands you can keep refining." },
      { title: "Visualise", text: "A dimensioned floor plan and a live 3D model, with walls, floors and furniture placed in context automatically." },
      { title: "Refine", text: "Design as a conversation: change a room, resize the plot or rethink the layout, with undo, redo and autosave." },
      { title: "Walk through", text: "Orbit, inspect and walk through a home before a single brick is laid." },
    ],
    stack: ["Next.js", "TypeScript", "LLMs", "3D rendering"],
    platforms: ["Web"],
    highlight:
      "Co-built an AI architect: type one sentence, get a dimensioned floor plan and a 3D model you can walk through.",
  },
  {
    slug: "epiphra",
    name: "Epiphra",
    category: "Mobile app · AI",
    year: "2026",
    role: "Full-stack developer",
    client: "Epiphra",
    services: ["Mobile app", "AI reflections", "Privacy"],
    url: "https://www.epiphra.com/",
    image: "/projects/epiphra.jpg",
    tone: "#f3e6dc",
    tagline: "Reflect. Untangle. Release.",
    summary:
      "An AI-powered mindfulness and reflection companion. Speak or type what's on your mind and get reflections that help you notice patterns.",
    description:
      "A quiet companion for heavy moments. Share by voice or text and get AI reflections that surface patterns. Private by design, on iOS and Android.",
    overview: [
      "Epiphra helps people slow down, notice patterns in their thoughts and emotions, and leave each session with more clarity and less overwhelm.",
      "Journal entries are personal, so privacy is part of the product: entries are end-to-end encrypted, never sold or shared, and can be deleted at any time.",
    ],
    features: [
      { title: "Voice or text", text: "Share however it comes out: talk it through or type it down." },
      { title: "AI reflections", text: "Reflections that help you see patterns in your thoughts, not generic advice." },
      { title: "Private by design", text: "End-to-end encrypted, never sold, never shared, and deletable anytime." },
      { title: "Two stores", text: "Shipped to both the App Store and Google Play." },
    ],
    stack: ["iOS & Android", "AI", "End-to-end encryption", "Next.js"],
    platforms: ["iOS", "Android"],
    highlight:
      "Shipped Epiphra to the App Store and Google Play: an AI reflection companion where every entry is end-to-end encrypted.",
  },
  {
    slug: "simple-tattooer",
    name: "Simple Tattooer",
    category: "SaaS · Booking app",
    year: "2026",
    role: "Full-stack developer",
    client: "Simple Tattooer",
    services: ["Booking app", "Client portal", "Payments"],
    url: "https://simpletattooer.com/",
    image: "/projects/simple-tattooer.jpg",
    tone: "#0b0b0b",
    tagline: "A calmer way to work.",
    summary:
      "An all-in-one booking and business app, designed by a tattoo artist for tattoo artists and their clients.",
    description:
      "Bookings, deposits, drawings and client messages in one calm app. Designed by a working tattoo artist to replace a pile of admin.",
    overview: [
      "Simple Tattooer brings scheduling, client management, messaging, drawing approvals, deposits and everyday admin into one app, so artists spend less time on admin and more time tattooing.",
      "Clients get their own portal to message their artist, check appointments, review drawings and browse flash. One simple price: $30 a month, with no commission on earnings.",
    ],
    features: [
      { title: "Bookings", text: "Manual and automatic booking, calendar management and automated reminders." },
      { title: "Client portal", text: "One place for clients to message, check appointments, approve drawings and browse flash." },
      { title: "Drawings & deposits", text: "Drawing management and approvals, with deposit and payment tracking alongside." },
      { title: "Fills the gaps", text: "An automated cancellation list, plus guest spots, conventions and consultations." },
    ],
    stack: ["Next.js", "Web app", "Client portal", "Payments"],
    platforms: ["Web", "Mobile"],
    highlight:
      "Built Simple Tattooer, a booking app that runs a tattoo studio: bookings, deposits, drawing approvals and a client portal.",
  },
  {
    slug: "newtree",
    name: "NewTree",
    category: "Mobile app · Community",
    year: "2026",
    role: "Full-stack developer",
    client: "NewTree Social",
    services: ["Mobile app", "Events", "Community"],
    url: "https://www.newtreehq.com/",
    image: "/projects/newtree.jpg",
    tone: "#e9f6f1",
    tagline: "Live well. Be active. Make friends.",
    summary: "A community app for events: everything happening around you, in one place.",
    description:
      "Find wellness, fitness and social events nearby, meet people who love to live well, and host your own. Launching across Tampa Bay.",
    overview: [
      "NewTree Social helps people make friends through shared interests: discover wellness, fitness, social and community events nearby, then show up and branch out.",
      "It serves two sides: verified hosts who manage events and share content, and everyone looking for a safe, trusted way to find what's on. Launching in St. Pete, Clearwater and Tampa Bay.",
    ],
    features: [
      { title: "Discover events", text: "Wellness, fitness, social and community events near you." },
      { title: "Branch out", text: "Meet like-minded people who love to live well and try new things." },
      { title: "For hosts", text: "Tools for hosts to manage events and share multiple pieces of content." },
      { title: "Safe & trusted", text: "Verified hosts and a community people can feel good about." },
    ],
    stack: ["iOS app", "Events platform", "Host tools", "Next.js"],
    platforms: ["iOS"],
    highlight:
      "Built NewTree, an events app that helps people in Tampa Bay find their crowd and gives hosts the tools to run events.",
  },
  {
    slug: "hamro-motors",
    name: "Hamro Motors",
    category: "Automotive portal",
    year: "2024",
    role: "Developer at Inseed Tech",
    client: "Hamro Motors (via Inseed Tech)",
    services: ["Web app", "Headless CMS", "GraphQL"],
    url: "https://hamromotorsnp.com/",
    image: "/hamromotors.png",
    tone: "#f4f4f4",
    tagline: "Nepal's automobile portal.",
    summary:
      "A full automobile portal for Nepal, built with Next.js, TypeScript, GraphQL and a headless CMS.",
    description:
      "A CMS-driven automobile portal for Nepal, built with Next.js, TypeScript and GraphQL so editors publish without touching code.",
    overview: [
      "Hamro Motors is a full-fledged automobile portal. I built it at Inseed Tech with Next.js, TypeScript and GraphQL, on top of a headless CMS so the content team can publish on their own.",
      "Enquiry emails go out through Nodemailer, and every page is server-rendered so it loads fast and indexes well.",
    ],
    features: [
      { title: "Headless CMS", text: "Content managed in Sanity, so editors publish without a deploy." },
      { title: "GraphQL layer", text: "A typed GraphQL layer between the CMS and the frontend." },
      { title: "Server-rendered", text: "Next.js pages that load fast and index well." },
      { title: "Enquiries", text: "Contact and enquiry emails delivered with Nodemailer." },
    ],
    stack: ["Next.js", "TypeScript", "GraphQL", "Sanity", "Tailwind CSS", "Nodemailer"],
    platforms: ["Web"],
  },
];

// Older experiments, listed at the bottom of /work.
export const archive = [
  {
    name: "Travel Recommendation",
    category: "MERN web app",
    url: "https://sfgtravel.vercel.app/",
    github: "https://github.com/Ghanashyamaryal/frontend",
  },
  {
    name: "Blog Application",
    category: "React + Appwrite",
    github: "https://github.com/Ghanashyamaryal/Blog-website",
  },
];

export const companies = ["Inska AI", "Epiphra", "Simple Tattooer", "NewTree", "Hamro Motors", "Inseed Tech"];

export default projects;
