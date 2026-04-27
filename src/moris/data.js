// Static data used by MorisGuide UI.

export const BUSINESSES_SEED = [
  {
    id: 1,
    name: "Blue Lagoon Beach Hotel",
    type: "Hotel",
    rating: 4.7,
    reviews: 312,
    price: "$145/night",
    location: "Blue Bay",
    emoji: "🏨",
    badge: "Breakfast incl.",
    featured: true,
    affiliate: "MORIS-BLH15",
    affiliatePct: 15,
    desc: "Stunning beachfront hotel with crystal-clear lagoon views and world-class service.",
    tags: ["pool", "beachfront", "breakfast"],
    visits: 1842,
    bookings: 134,
    images: [
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=70"
    ]
  },
  {
    id: 2,
    name: "Roti Chaud Kitchen",
    type: "Restaurant",
    rating: 4.9,
    reviews: 589,
    price: "MUR 80–200",
    location: "Port Louis Market",
    emoji: "🍛",
    badge: "Local favourite",
    featured: true,
    affiliate: "MORIS-RCK10",
    affiliatePct: 10,
    desc: "The most authentic Mauritian street food. Roti, dholl puri, and curries made fresh daily.",
    tags: ["street food", "local", "cheap"],
    visits: 2340,
    bookings: 67,
    images: [
      "https://images.unsplash.com/photo-1604908176997-125f25cc500f?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=70"
    ]
  },
  {
    id: 3,
    name: "MQ Quad Adventures",
    type: "Activity",
    rating: 4.8,
    reviews: 214,
    price: "$65/person",
    location: "Chamarel",
    emoji: "🏍️",
    badge: "Groups 10% off",
    featured: false,
    affiliate: "MORIS-MQA12",
    affiliatePct: 12,
    desc: "Thrilling quad biking through Chamarel's volcanic landscapes and coloured earth.",
    tags: ["adventure", "outdoor", "groups"],
    visits: 987,
    bookings: 89,
    images: [
      "https://images.unsplash.com/photo-1523413457865-4fdc2a20a3a2?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1200&q=70"
    ]
  },
  {
    id: 4,
    name: "Grand Baie Diving",
    type: "Dive Centre",
    rating: 4.6,
    reviews: 178,
    price: "$50/dive",
    location: "Grand Baie",
    emoji: "🤿",
    badge: "Free equipment",
    featured: false,
    affiliate: "MORIS-GBD10",
    affiliatePct: 10,
    desc: "PADI certified dive centre with access to Mauritius' best reef sites.",
    tags: ["diving", "ocean", "PADI"],
    visits: 756,
    bookings: 43,
    images: [
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=70"
    ]
  },
  {
    id: 5,
    name: "Tamarin Villa",
    type: "Villa",
    rating: 4.9,
    reviews: 93,
    price: "$200/night",
    location: "Tamarin",
    emoji: "🌴",
    badge: "7th night free",
    featured: true,
    affiliate: "MORIS-TV20",
    affiliatePct: 20,
    desc: "Private luxury villa steps from Tamarin's world-famous surf break. Pool, garden, chef on request.",
    tags: ["luxury", "pool", "surf"],
    visits: 1103,
    bookings: 58,
    images: [
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1505692952047-1a78307da8f2?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1200&q=70"
    ]
  },
  {
    id: 6,
    name: "L'Artisan Flavours",
    type: "Restaurant",
    rating: 4.7,
    reviews: 267,
    price: "MUR 400–800",
    location: "Flic en Flac",
    emoji: "🍽️",
    badge: "Seafood specialist",
    featured: false,
    affiliate: "MORIS-LAF8",
    affiliatePct: 8,
    desc: "Refined Mauritian-French fusion with the freshest local catch. Sunset views guaranteed.",
    tags: ["fine dining", "seafood", "sunset"],
    visits: 1234,
    bookings: 91,
    images: [
      "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=1200&q=70",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=70"
    ]
  }
];

export const DEALS = [
  { id: 1, biz: "Jumbo Score", offer: "15% off all groceries", when: "Mon–Thu", code: "MORIS15", cat: "🛒 Groceries", affiliateCode: "MORIS-JMB15" },
  { id: 2, biz: "Happy Feet Spa", offer: "2-for-1 massage", when: "Mondays", code: "SPA2FOR1", cat: "💆 Wellness", affiliateCode: "MORIS-HFS10" },
  { id: 3, biz: "Waves Restaurant", offer: "Free dessert with main", when: "Tue & Wed", code: "WAVES2U", cat: "🍴 Dining", affiliateCode: "MORIS-WVS8" },
  { id: 4, biz: "Attitude Hotels", offer: "Kids stay & eat free", when: "School holidays", code: "KIDSFREE", cat: "🏨 Hotels", affiliateCode: "MORIS-ATH15" },
  { id: 5, biz: "Fun Adventures", offer: "20% off zip-lining", when: "Weekdays only", code: "ZIPFUN20", cat: "🏄 Activities", affiliateCode: "MORIS-FNA12" }
];

export const PHRASES = [
  { en: "Hello / Good morning", cr: "Bonzour", pron: "bohn-zhoor", cat: "Greetings" },
  { en: "Good evening", cr: "Bonswar", pron: "bohn-swahr", cat: "Greetings" },
  { en: "How are you?", cr: "Koter?", pron: "koh-tehr", cat: "Greetings" },
  { en: "Fine, thank you", cr: "Mo byen, mersi", pron: "mo byan, mair-see", cat: "Greetings" },
  { en: "Thank you", cr: "Mersi", pron: "mair-see", cat: "Essentials" },
  { en: "Please", cr: "Silvouple", pron: "sil-voo-play", cat: "Essentials" },
  { en: "Excuse me / Sorry", cr: "Pardon", pron: "par-dohn", cat: "Essentials" },
  { en: "Yes / No", cr: "Wi / Non", pron: "wee / nohn", cat: "Essentials" },
  { en: "Where is...?", cr: "Kot ete...?", pron: "koht eh-teh", cat: "Navigation" },
  { en: "How far?", cr: "Konbyen lwin?", pron: "kohn-byan lwahn", cat: "Navigation" },
  { en: "Turn left / right", cr: "Vire agos / adroat", pron: "vee-reh ah-gohs / ah-drwaht", cat: "Navigation" },
  { en: "How much?", cr: "Konbyen?", pron: "kohn-byan", cat: "Shopping" },
  { en: "Too expensive!", cr: "Tro ser!", pron: "troh sehr", cat: "Shopping" },
  { en: "Can you reduce the price?", cr: "To kapab bese pri?", pron: "toh kah-pahb bay-seh pree", cat: "Shopping" },
  { en: "Water", cr: "Dilo", pron: "dee-loh", cat: "Food & Drink" },
  { en: "Beer", cr: "Labier", pron: "la-byer", cat: "Food & Drink" },
  { en: "I'm hungry", cr: "Mo finn faim", pron: "mo feen fay", cat: "Food & Drink" },
  { en: "Delicious!", cr: "Bizen!", pron: "bee-zen", cat: "Food & Drink" },
  { en: "Beach", cr: "Laplaz", pron: "la-plaz", cat: "Places" },
  { en: "Bathroom / Toilet", cr: "Toilet", pron: "twah-leh", cat: "Places" },
  { en: "Market", cr: "Marse", pron: "mar-seh", cat: "Places" },
  { en: "Help!", cr: "Ed mwa!", pron: "ehd mwah", cat: "Emergency" },
  { en: "Call a doctor!", cr: "Apel enn dokter!", pron: "ah-pehl en dok-tehr", cat: "Emergency" },
  { en: "I don't understand", cr: "Mo pa konpran", pron: "mo pah kohn-prahn", cat: "Emergency" }
];

export const EXPLORE_CATS = [
  { emoji: "🏖️", label: "Beaches", desc: "40+ spots" },
  { emoji: "🍛", label: "Food & Dining", desc: "Local & international" },
  { emoji: "🤿", label: "Water Sports", desc: "Snorkel, dive & surf" },
  { emoji: "🦩", label: "Wildlife", desc: "Nature & reserves" },
  { emoji: "🏛️", label: "Culture", desc: "History & temples" },
  { emoji: "🛍️", label: "Shopping", desc: "Markets & malls" }
];

export const PLANS = [
  {
    id: "free", name: "Starter", price: "Free", period: "",
    color: "#546E7A", badge: null,
    features: ["Listed in directory", "Basic business profile", "1 photo", "Customer inquiries"],
    missing: ["Featured placement", "Analytics dashboard", "Deals promotion", "Priority support"]
  },
  {
    id: "pro", name: "Pro", price: "MUR 1,500", period: "/mo",
    color: "#005F6B", badge: "Most Popular",
    features: ["Everything in Starter", "Featured on homepage", "Full analytics dashboard", "Up to 10 photos", "1 deal promotion/month", "Affiliate tracking", "Priority listing", "Priority support"],
    missing: []
  },
  {
    id: "elite", name: "Elite", price: "MUR 3,500", period: "/mo",
    color: "#D4A843", badge: "Best Value",
    features: ["Everything in Pro", "Top of category rankings", "Unlimited deal promotions", "AI itinerary placement", "Affiliate revenue share", "Dedicated account manager", "Monthly insights report"],
    missing: []
  }
];

export const MOCK_REVIEWS = {
  1: [
    { id: 1, author: "Sophie L.", country: "🇫🇷", rating: 5, date: "Apr 2025", text: "Absolutely breathtaking. Woke up every morning to the lagoon right outside our window. The staff remembered our names by day two.", helpful: 34 },
    { id: 2, author: "James M.", country: "🇬🇧", rating: 4, date: "Mar 2025", text: "Gorgeous property and excellent food. The breakfast spread was incredible. Slight wait at check-in but worth it overall.", helpful: 18 },
    { id: 3, author: "Aïcha D.", country: "🇩🇪", rating: 5, date: "Feb 2025", text: "Best hotel in Blue Bay. Crystal clear water right at your feet. Perfect for snorkeling.", helpful: 22 }
  ],
  2: [
    { id: 1, author: "Marco V.", country: "🇮🇹", rating: 5, date: "Apr 2025", text: "The best roti I've ever tasted! MUR 80 for something this good — unreal. This place is the real deal.", helpful: 56 },
    { id: 2, author: "Priya S.", country: "🇮🇳", rating: 5, date: "Apr 2025", text: "Reminded me of home but with a Mauritian twist. The dholl puri is exceptional. Came back three times!", helpful: 41 }
  ],
  3: [
    { id: 1, author: "Tom H.", country: "🇦🇺", rating: 5, date: "Mar 2025", text: "Best experience of our whole trip. The guides know every trail. Absolutely wild landscape.", helpful: 29 }
  ]
};

