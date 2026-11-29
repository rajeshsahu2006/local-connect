// Sample data for design and testing only.
// In Phase 9 this will be replaced with real data from the backend API.

export const sampleProviders = [
  {
    _id: "p1",
    businessName: "Sharma Electricals",
    category: "Electrician",
    description:
      "Licensed electrician with 8 years of experience in home wiring, switchboard repair and fitting of fans, lights and inverters. Clean work and no hidden charges.",
    experience: 8,
    location: "Napier Town, Jabalpur",
    price: 350,
    availability: "Mon - Sat, 9 AM - 7 PM",
    averageRating: 4.6,
    reviewCount: 24,
    services: [
      { _id: "s1", serviceName: "Home Wiring and Repair", price: 350 },
      { _id: "s2", serviceName: "Fan and Light Fitting", price: 199 },
      { _id: "s3", serviceName: "Inverter Installation", price: 599 },
    ],
  },
  {
    _id: "p2",
    businessName: "Verma Plumbing Works",
    category: "Plumber",
    description:
      "Quick help for leaking taps, blocked drains, pipe fitting and bathroom repairs. We carry our own tools and spare parts for most jobs.",
    experience: 6,
    location: "Wright Town, Jabalpur",
    price: 300,
    availability: "Mon - Sun, 8 AM - 8 PM",
    averageRating: 4.4,
    reviewCount: 18,
    services: [
      { _id: "s4", serviceName: "Leak and Pipe Repair", price: 300 },
      { _id: "s5", serviceName: "Drain Cleaning", price: 449 },
      { _id: "s6", serviceName: "Bathroom Fitting", price: 799 },
    ],
  },
  {
    _id: "p3",
    businessName: "Singh Carpentry",
    category: "Carpenter",
    description:
      "Custom furniture, door and window repair, modular kitchen fixes and polishing. 10 years of experience in both homes and shops.",
    experience: 10,
    location: "Vijay Nagar, Jabalpur",
    price: 450,
    availability: "Mon - Sat, 10 AM - 6 PM",
    averageRating: 4.8,
    reviewCount: 31,
    services: [
      { _id: "s7", serviceName: "Furniture Repair", price: 450 },
      { _id: "s8", serviceName: "Door and Window Fitting", price: 650 },
    ],
  },
  {
    _id: "p4",
    businessName: "Quick Fix Auto Care",
    category: "Mechanic",
    description:
      "Two-wheeler and car servicing, battery and brake work, and doorstep help for small breakdowns within the city.",
    experience: 12,
    location: "Madan Mahal, Jabalpur",
    price: 400,
    availability: "Mon - Sun, 9 AM - 8 PM",
    averageRating: 4.3,
    reviewCount: 15,
    services: [
      { _id: "s9", serviceName: "Bike General Service", price: 400 },
      { _id: "s10", serviceName: "Car Battery Replacement", price: 699 },
      { _id: "s11", serviceName: "Brake Repair", price: 549 },
    ],
  },
  {
    _id: "p5",
    businessName: "Rangoli Painters",
    category: "Painter",
    description:
      "Interior and exterior wall painting, putty and waterproofing. We protect your furniture and clean up after the work.",
    experience: 9,
    location: "Civil Lines, Jabalpur",
    price: 1499,
    availability: "Mon - Sat, 8 AM - 6 PM",
    averageRating: 4.5,
    reviewCount: 22,
    services: [
      { _id: "s12", serviceName: "Interior Wall Painting", price: 1499 },
      { _id: "s13", serviceName: "Waterproofing", price: 1999 },
    ],
  },
  {
    _id: "p6",
    businessName: "SparkleHome Cleaners",
    category: "Cleaning",
    description:
      "Trained cleaning team for deep cleaning of kitchens, bathrooms, sofas and full homes, using safe cleaning products.",
    experience: 5,
    location: "Adhartal, Jabalpur",
    price: 999,
    availability: "Mon - Sun, 8 AM - 7 PM",
    averageRating: 4.7,
    reviewCount: 40,
    services: [
      { _id: "s14", serviceName: "Deep Home Cleaning", price: 999 },
      { _id: "s15", serviceName: "Kitchen Cleaning", price: 599 },
      { _id: "s16", serviceName: "Sofa Cleaning", price: 449 },
    ],
  },
  {
    _id: "p7",
    businessName: "CoolAir AC Services",
    category: "AC Repair",
    description:
      "Servicing, gas refilling, installation and repair of split and window ACs of all major brands.",
    experience: 7,
    location: "Ranjhi, Jabalpur",
    price: 499,
    availability: "Mon - Sun, 9 AM - 8 PM",
    averageRating: 4.2,
    reviewCount: 27,
    services: [
      { _id: "s17", serviceName: "AC Service", price: 499 },
      { _id: "s18", serviceName: "AC Gas Refill", price: 1799 },
      { _id: "s19", serviceName: "AC Installation", price: 1299 },
    ],
  },
  {
    _id: "p8",
    businessName: "HomeCare Handyman",
    category: "Home Repair",
    description:
      "One person for the small jobs around the house: tap and lock changes, curtain rods, shelves, TV mounting and more.",
    experience: 4,
    location: "Sadar, Jabalpur",
    price: 249,
    availability: "Mon - Sat, 10 AM - 7 PM",
    averageRating: 0,
    reviewCount: 0,
    services: [
      { _id: "s20", serviceName: "General Home Repair", price: 249 },
      { _id: "s21", serviceName: "TV and Shelf Mounting", price: 349 },
    ],
  },
];

// Placeholder reviews shown on every provider page for now
export const sampleReviews = [
  {
    _id: "r1",
    customerName: "Anjali Mishra",
    rating: 5,
    comment: "Arrived on time and finished the work neatly. Fair price too.",
    date: "12 Oct 2026",
  },
  {
    _id: "r2",
    customerName: "Rohit Patel",
    rating: 4,
    comment: "Good work and polite behaviour. Took a little longer than expected.",
    date: "28 Sep 2026",
  },
  {
    _id: "r3",
    customerName: "Sneha Jain",
    rating: 5,
    comment: "Very professional. I will definitely call again.",
    date: "03 Sep 2026",
  },
];