/**
 * KABIR & MEERA — EDITORIAL WEDDING PROTOTYPE CONFIG
 * Distinct Peacock Emerald, Sandstone Alabaster, Burnished Brass & Terracotta theme.
 */
window.WEDDING_CONFIG = {
  pageTitle: "Kabir & Meera — Udaipur · November 2027",

  couple: {
    firstPartner: "Kabir",
    secondPartner: "Meera",
    monogram: "K & M",
    datesLabel: "21 – 23 NOVEMBER 2027",
    venueLabel: "LAKEVIEW PALACE COURTYARD · UDAIPUR, RAJASTHAN",
    hashtag: "#KabirKiMeera",
    countdownTargetIso: "2027-11-21T10:00:00+05:30",
    dayLayerImg: "assets/palace-day.svg",
    nightLayerImg: "assets/palace-night.svg",
  },

  audioSrc: "",
  rsvpWebhookUrl: "",

  dockNav: [
    { id: "hero", label: "Portal" },
    { id: "story", label: "Journey" },
    { id: "weekend", label: "Weekend" },
    { id: "gallery", label: "Gallery" },
    { id: "concierge", label: "RSVP" },
  ],

  storyChapters: [
    {
      num: "01",
      era: "OCTOBER 2022 · MUMBAI",
      title: "Two iced coffees & a missed ferry",
      text: "What started as a 20-minute catch-up near Colaba turned into four hours of debating old Hindi cinema while the last boat left without us.",
    },
    {
      num: "02",
      era: "AUGUST 2025 · UDAIPUR",
      title: "Monsoon mist over Lake Pichola",
      text: "Under a sudden August drizzle on a quiet stone jetty, Kabir pulled a brass ring box from his jacket pocket before Meera could finish her chai.",
    },
    {
      num: "03",
      era: "NOVEMBER 2027 · THE COURTYARD",
      title: "Three days of music, marigolds & lake breeze",
      text: "We are bringing everyone we love back to the city where we said yes—for sunlit pheras, starlit sangeet nights, and midnight dancing.",
    },
  ],

  keepsakes: [
    { id: "pass", title: "Colaba Ferry Stub", subtitle: "Oct 14, 2022 · 6:40 PM", accent: "#b5894c", icon: "✦" },
    { id: "chai", title: "Monsoon Chai Note", subtitle: "Jetty #4, Udaipur", accent: "#b84a39", icon: "☕" },
    { id: "seal", title: "Palace Keycard", subtitle: "Suite 21 · Lake Wing", accent: "#0e2a2b", icon: "⚷" },
    { id: "song", title: "First Dance Vinyl", subtitle: "Side A · Track 01", accent: "#9c5b34", icon: "♪" },
  ],

  events: [
    {
      id: "haldi",
      theme: "haldi",
      day: "SUNDAY · 21 NOV · 2:00 PM",
      venue: "Poolside Veranda",
      title: "Haldi by the Lake",
      teaser: "Marigolds, brass urlis & sunlit afternoon splashes.",
      moodTag: "Sunlit Yellows",
      backHeadline: "Sunlit Yellows & Ivory Linen",
      backNotes: "Lightweight kurtas, cotton sarees, or breezy linen sets. Sunglasses encouraged—haldi stains welcome.",
      packingTip: "Breathable cotton + sunglasses",
      swatches: [
        { name: "Lemon", hex: "#fff3a6" },
        { name: "Sunflower", hex: "#ffd23f" },
        { name: "Marigold", hex: "#f59e0b" },
        { name: "Ochre", hex: "#b4690e" },
      ],
    },
    {
      id: "sangeet",
      theme: "sangeet",
      day: "SUNDAY · 21 NOV · 7:30 PM",
      venue: "The Grand Courtyard",
      title: "Sagai & Sangeet",
      teaser: "Choreographed chaos under an open Udaipur sky.",
      moodTag: "Jewel Tones",
      backHeadline: "Jewel Tones, Velvet & Shimmer",
      backNotes: "Peacock emerald, wine, plum, and antique gold. Evening temperature dips near 13°C by the lake—bring a pashmina or sharp jacket.",
      packingTip: "Evening shawl + dancing shoes",
      swatches: [
        { name: "Peacock", hex: "#0e5a54" },
        { name: "Wine", hex: "#6d1b34" },
        { name: "Plum", hex: "#431f63" },
        { name: "Brass", hex: "#c9973b" },
      ],
    },
    {
      id: "after",
      theme: "after",
      day: "SUNDAY · MIDNIGHT ONWARDS",
      venue: "The Glass Conservatory",
      title: "Midnight Afters",
      teaser: "Vinyl, espresso martinis & neon laser beams.",
      moodTag: "After Hours",
      backHeadline: "Anything You Can Dance In",
      backNotes: "Stay in your Sangeet glamour or swap into sneakers and metallic separates. Indoors and warm until 3 AM.",
      packingTip: "Comfortable sneakers or flats",
      badges: [
        { label: "NEON", bg: "#39ff14", color: "#081c08" },
        { label: "GLOW", bg: "#ff2bd6", color: "#ffffff" },
        { label: "DANCE", bg: "#00e5ff", color: "#041c24" },
      ],
    },
    {
      id: "phere",
      theme: "phere",
      day: "MONDAY · 22 NOV · 11:00 AM & 2:30 PM",
      venue: "Lakeside Mandap",
      title: "Baraat & Phere",
      teaser: "Dhol beats at the gate, sacred vows by the water.",
      moodTag: "Heritage Pastels",
      backHeadline: "Heritage Pastels & Safas",
      backNotes: "Sage, dusty rose, terracotta blush, ivory, and powder blue. Traditional sarees, lehengas, bandhgalas, and crisp safas.",
      packingTip: "Block heels for courtyard stone",
      swatches: [
        { name: "Sage", hex: "#8fb399" },
        { name: "Dusty Rose", hex: "#e2a9a3" },
        { name: "Blush", hex: "#f3c7d0" },
        { name: "Sandstone", hex: "#e5cbb0" },
      ],
    },
    {
      id: "reception",
      theme: "reception",
      day: "MONDAY · 22 NOV · 7:30 PM",
      venue: "The Starlight Terrace",
      title: "Grand Reception",
      teaser: "Candlelit toasts, brass jazz & lakefront fireworks.",
      moodTag: "Black-Tie Formal",
      backHeadline: "Black-Tie & Evening Formal",
      backNotes: "Structured gowns, embroidered anarkalis, tuxedos, and midnight bandhgalas. Crisp lake breeze after 9 PM.",
      packingTip: "Formal wrap or tailored blazer",
      swatches: [
        { name: "Emerald", hex: "#0b6e4f" },
        { name: "Midnight", hex: "#1b3058" },
        { name: "Copper", hex: "#9c5b34" },
        { name: "Champagne", hex: "#e6bd79" },
      ],
    },
  ],

  gallery: [
    { src: "assets/photo-1.svg", fullSrc: "assets/photo-1.svg", caption: "Udaipur Courtyard" },
    { src: "assets/photo-2.jpg", fullSrc: "assets/photo-2.jpg", caption: "Autumn Walk" },
    { src: "assets/photo-3.jpg", fullSrc: "assets/photo-3.jpg", caption: "Under Fairy Lights" },
    { src: "assets/photo-4.svg", fullSrc: "assets/photo-4.svg", caption: "Monsoon & Marigold" },
    { src: "assets/photo-5.svg", fullSrc: "assets/photo-5.svg", caption: "Haldi Sunshine" },
    { src: "assets/photo-6.svg", fullSrc: "assets/photo-6.svg", caption: "Starlit Lanterns" },
  ],

  arrivalModes: {
    air: {
      label: "Flying to Udaipur (UDR)",
      routeTitle: "Maharana Pratap Airport (UDR) → Palace",
      routeDetail: "40 min scenic drive · Our hospitality chauffeur meets every arrival at Gate 2.",
      mapUrl: "https://maps.google.com/?q=Maharana+Pratap+Airport+Udaipur",
    },
    train: {
      label: "Train to Udaipur City (UDZ)",
      routeTitle: "Udaipur City Junction (UDZ) → Palace",
      routeDetail: "20 min transfer · Dedicated palace shuttle runs every 30 minutes on Nov 21.",
      mapUrl: "https://maps.google.com/?q=Udaipur+City+Railway+Station",
    },
    road: {
      label: "Driving via NH48 / Jaipur",
      routeTitle: "Rani Road Promenade → Courtyard Gate A",
      routeDetail: "Valet parking & EV charging right at the palace sandstone archway.",
      mapUrl: "https://maps.google.com/?q=Lake+Pichola+Udaipur",
    },
  },
};
