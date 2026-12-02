// What I offer. `mock` picks the animated illustration on each "What's included" card
// (see src/components/ui/Mockups.jsx for the available kinds).

const services = [
  {
    id: "web-apps",
    title: "Web apps",
    short: "that people actually use",
    intro:
      "The interface is what people see; the data layer, auth and infrastructure are what keep them coming back. You get all of it, built together, typed end to end and shipped on a pipeline that makes every release uneventful.",
    capabilities: [
      { label: "Frontend", value: "React, Next.js & TypeScript" },
      { label: "Backend", value: "Node.js, Express & GraphQL APIs" },
      { label: "Data", value: "MongoDB, PostgreSQL & Supabase" },
      { label: "Content", value: "Sanity, Contentful & Strapi" },
      { label: "After launch", value: "Monitoring, fixes & new features" },
    ],
    builtWith: ["Next.js", "React", "TypeScript", "Node.js", "Express", "GraphQL", "MongoDB", "Supabase", "Tailwind CSS", "Redux", "Sanity", "Vercel"],
    countOn: [
      "Pages that load fast on a cheap phone and a bad connection.",
      "APIs with types and validation, so bad data never reaches the database.",
      "A codebase your next developer can read on day one.",
    ],
    included: [
      { title: "Web apps & dashboards", text: "Products, portals and internal tools designed around how your team actually works.", mock: "browser" },
      { title: "APIs & backends", text: "REST and GraphQL APIs, webhooks and jobs, typed end to end and documented.", mock: "code" },
      { title: "Auth & payments", text: "Sign-in, roles and checkouts where every price is checked on the server.", mock: "checkout" },
      { title: "Headless CMS", text: "Sanity, Contentful or Strapi set up so editors publish without a deploy.", mock: "cms" },
      { title: "Speed & SEO", text: "Server rendering, image tuning and structured data that keep Lighthouse happy.", mock: "score" },
      { title: "Admin panels", text: "Tables, filters and exports for the data your business runs on.", mock: "table" },
    ],
  },
  {
    id: "mobile-apps",
    title: "Mobile apps",
    short: "for iOS and Android",
    intro:
      "One codebase, two stores. I build apps people keep on their home screen: quick to open, kind to batteries and backed by the same solid API as your web app. The builds, the store listings and the review process are handled too.",
    capabilities: [
      { label: "Apps", value: "iOS & Android from one codebase" },
      { label: "Backend", value: "Auth, sync & push notifications" },
      { label: "Payments", value: "Bookings, deposits & subscriptions" },
      { label: "Release", value: "App Store & Google Play submissions" },
      { label: "After launch", value: "Crash reports, updates & analytics" },
    ],
    builtWith: ["React Native", "Expo", "TypeScript", "Node.js", "Supabase", "Firebase", "App Store", "Google Play"],
    countOn: [
      "Smooth on a three-year-old Android, not just the latest iPhone.",
      "Screens that still work offline and sync when the signal comes back.",
      "Store-ready builds, screenshots and review notes handled for you.",
    ],
    included: [
      { title: "iOS & Android apps", text: "Native-feeling apps from one codebase, shipped to both stores.", mock: "phone" },
      { title: "Accounts & onboarding", text: "Sign-up flows that get people to the good part in under a minute.", mock: "login" },
      { title: "Push notifications", text: "Reminders and updates people actually want to receive.", mock: "notify" },
      { title: "Bookings & payments", text: "Calendars, deposits and receipts that line up with your back office.", mock: "calendar" },
      { title: "Real-time sync", text: "Data that stays in step across phone, web and admin.", mock: "sync" },
      { title: "Store launch", text: "Listings, privacy labels and review notes, done properly the first time.", mock: "store" },
    ],
  },
  {
    id: "ai-products",
    title: "AI products",
    short: "that turn words into work",
    intro:
      "I build AI products that take a plain sentence and return something real: a dimensioned floor plan, a thoughtful reflection, a structured record. The model is the easy part. The guardrails, the structured output and the interface around it are where the work is.",
    capabilities: [
      { label: "LLM features", value: "OpenAI & Claude APIs" },
      { label: "Structured output", value: "Prompts that return valid data, every time" },
      { label: "Voice & text", value: "Speech input and conversational UIs" },
      { label: "Your data", value: "Retrieval, embeddings & search" },
      { label: "Guardrails", value: "Rate limits, moderation & cost control" },
    ],
    builtWith: ["OpenAI", "Claude", "Python", "Node.js", "Supabase", "Next.js", "TypeScript", "Three.js"],
    countOn: [
      "Answers grounded in your data, not the model's imagination.",
      "Costs you can predict: caching, limits and the right model for each job.",
      "A human-friendly fallback when the AI isn't sure.",
    ],
    included: [
      { title: "Chat & assistants", text: "Assistants that know your product and hand over to a human when they should.", mock: "chat" },
      { title: "Text to structure", text: "Messy input in, clean JSON out, validated before it touches your database.", mock: "json" },
      { title: "Voice input", text: "Talk instead of type, with transcripts you can search later.", mock: "wave" },
      { title: "Generative design", text: "From a sentence to a plan, a layout or a 3D model you can edit.", mock: "plan" },
      { title: "Search that understands", text: "Find things by meaning, not just matching keywords.", mock: "search" },
      { title: "Usage & cost tracking", text: "See what every feature costs and where to trim.", mock: "bars" },
    ],
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps",
    short: "that stays up at 3 a.m.",
    intro:
      "Shipping is a habit, not an event. I set up the cloud, the pipelines and the monitoring so releases are small, safe and frequent, on AWS, Google Cloud or Supabase, whichever fits the job and the budget.",
    capabilities: [
      { label: "Cloud", value: "AWS (EC2, S3) & Google Cloud" },
      { label: "Backend platform", value: "Supabase: Postgres, auth & storage" },
      { label: "Pipelines", value: "CI/CD with tests & preview deploys" },
      { label: "Containers", value: "Docker images & repeatable builds" },
      { label: "Reliability", value: "Domains, SSL, monitoring & backups" },
    ],
    builtWith: ["AWS", "Google Cloud", "Supabase", "Docker", "GitHub Actions", "Linux", "Nginx", "Vercel", "PostgreSQL"],
    countOn: [
      "Every push builds, tests and deploys itself.",
      "Secrets in a vault, not in the repo.",
      "Backups you have actually restored from.",
    ],
    included: [
      { title: "Cloud setup", text: "Servers, storage and networking sized for today, ready for next year.", mock: "servers" },
      { title: "CI/CD pipelines", text: "Push to main, watch it test, build and deploy itself.", mock: "pipeline" },
      { title: "Domains & SSL", text: "DNS, certificates and redirects that renew without anyone remembering.", mock: "domain" },
      { title: "Databases", text: "Postgres, MongoDB or Supabase with migrations and point-in-time backups.", mock: "table" },
      { title: "Monitoring & alerts", text: "Uptime checks and error alerts before your users notice.", mock: "uptime" },
      { title: "Cost tuning", text: "Right-sized instances and caching so the bill stays boring.", mock: "bars" },
    ],
  },
];

export default services;
