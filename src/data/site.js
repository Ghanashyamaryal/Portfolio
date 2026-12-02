// Everything personal lives here: change it once, it updates everywhere.

const site = {
  name: "Ghanashyam Aryal",
  firstName: "Ghanashyam",
  wordmark: "Ghanashyam Aryal",
  role: "Full-Stack Developer",
  email: "ghanashyamaryal9@gmail.com",
  location: "Kathmandu, Nepal",
  country: "Nepal",
  timezone: "Asia/Kathmandu",
  gmtLabel: "GMT +5:45",
  status: "Open for new projects",
  resume: "/Resume.pdf",
  year: new Date().getFullYear(),

  // The character that walks, sits and waves through the site.
  //   "image"   your picture: save a full-body PNG with a transparent background as
  //             public/character/standing.png
  //   "builtin" the 3D cartoon drawn from shapes
  //   "model"   a rigged .glb with animation clips (set `model` and match `clips` to its clip names)
  character: {
    mode: "builtin",
    images: {
      stand: "/character/standing.png",
      // Optional extra poses of the same character; missing ones fall back to the standing picture.
      walk: [], // walk-cycle frames, e.g. ["/character/walk-1.png", "/character/walk-2.png"]
      sit: null, // sitting on a ledge, legs dangling
      wave: null, // waving
      type: null, // sitting with a laptop
      dance: [],
    },
    // Where the standing picture is cut so the legs can step, as fractions of the
    // picture measured from the feet (0) to the top of the head (1). Set to null for no cut.
    rig: { waist: 0.445, legsTop: 0.475, crotchX: 0.442, hipLX: 0.312, hipRX: 0.568, hipY: 0.455 },
    flipToWalk: false,
    model: null, // e.g. "/models/avatar.glb"
    seatHeight: 0.5, // hip height of the model's sitting clip, in model units
    clips: {
      idle: "Idle",
      wave: "Waving",
      walk: "Walking",
      run: "Running",
      sitEdge: "SittingEdge",
      sitWave: "SittingEdge",
      sitChair: "Sitting",
      type: "Typing",
      lap: "SittingEdge",
      present: "Presenting",
      think: "Thinking",
      point: "Pointing",
      leap: "Jump",
      dance: "Dancing",
    },
  },

  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/ghanashyam-aryal-78b839244/" },
    { label: "GitHub", url: "https://github.com/Ghanashyamaryal" },
    { label: "X", url: "https://x.com/AnjanAr99587200" },
  ],

  nav: [
    { label: "Home", to: "/" },
    { label: "Work", to: "/work" },
    { label: "Services", to: "/services" },
    { label: "About", to: "/about" },
    { label: "Playground", to: "/playground" },
    { label: "Contact", to: "/contact" },
  ],

  footerPages: [
    { label: "Home", to: "/" },
    { label: "Work", to: "/work" },
    { label: "Services", to: "/services" },
    { label: "About", to: "/about" },
    { label: "Playground", to: "/playground" },
    { label: "FAQ", to: "/faq" },
    { label: "Contact", to: "/contact" },
    { label: "Résumé", href: "/Resume.pdf" },
  ],
};

export default site;
