const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const escapeRegex = require("./utils/escapeRegex");
const { User, Provider, Service, Booking, Review } = require("./models");

const SEED_EMAIL_DOMAIN = "@seed.localconnect.com";
const CUSTOMER_PASSWORD = "customer123";
const PROVIDER_PASSWORD = "provider123";

const sampleCustomers = [
  { name: "Anjali Mishra", emailName: "anjali.mishra", phone: "9876543210" },
  { name: "Rohit Patel", emailName: "rohit.patel", phone: "9823456710" },
  { name: "Sneha Jain", emailName: "sneha.jain", phone: "9712345608" },
];

const reviewComments = {
  5: [
    "Arrived on time and finished the work neatly. Fair price too.",
    "Very professional. I will definitely call again.",
    "Excellent work, explained everything before starting.",
  ],
  4: [
    "Good work and polite behaviour. Took a little longer than expected.",
    "Satisfied with the service. Price was reasonable.",
    "Did the job well, would recommend to others.",
  ],
  3: [
    "Work was okay but the provider reached later than promised.",
  ],
};

const sampleProviders = [
  {
    ownerName: "Rakesh Sharma",
    emailName: "sharma.electricals",
    phone: "9811122201",
    businessName: "Sharma Electricals",
    category: "Electrician",
    description:
      "Licensed electrician with 8 years of experience in home wiring, switchboard repair and fitting of fans, lights and inverters. Clean work and no hidden charges.",
    experience: 8,
    location: "Napier Town, Jabalpur",
    price: 350,
    availability: "Mon - Sat, 9 AM - 7 PM",
    ratings: [5, 5, 4],
    services: [
      { serviceName: "Home Wiring and Repair", description: "Switchboard repair, new wiring and fault finding.", price: 350 },
      { serviceName: "Fan and Light Fitting", description: "Ceiling fan, tube light and decorative light fitting.", price: 199 },
      { serviceName: "Inverter Installation", description: "Inverter and battery installation with proper wiring.", price: 599 },
    ],
  },
  {
    ownerName: "Sunil Verma",
    emailName: "verma.plumbing",
    phone: "9811122202",
    businessName: "Verma Plumbing Works",
    category: "Plumber",
    description:
      "Quick help for leaking taps, blocked drains, pipe fitting and bathroom repairs. We carry our own tools and spare parts for most jobs.",
    experience: 6,
    location: "Wright Town, Jabalpur",
    price: 300,
    availability: "Mon - Sun, 8 AM - 8 PM",
    ratings: [4, 5, 4],
    services: [
      { serviceName: "Leak and Pipe Repair", description: "Fix tap leaks, pipe leaks and broken fittings.", price: 300 },
      { serviceName: "Drain Cleaning", description: "Clear blocked drains in kitchens and bathrooms.", price: 449 },
      { serviceName: "Bathroom Fitting", description: "Basin, shower and toilet fitting.", price: 799 },
    ],
  },
  {
    ownerName: "Harpreet Singh",
    emailName: "singh.carpentry",
    phone: "9811122203",
    businessName: "Singh Carpentry",
    category: "Carpenter",
    description:
      "Custom furniture, door and window repair, modular kitchen fixes and polishing. 10 years of experience in both homes and shops.",
    experience: 10,
    location: "Vijay Nagar, Jabalpur",
    price: 450,
    availability: "Mon - Sat, 10 AM - 6 PM",
    ratings: [5, 5, 5],
    services: [
      { serviceName: "Furniture Repair", description: "Repair and polish of beds, tables, wardrobes and chairs.", price: 450 },
      { serviceName: "Door and Window Fitting", description: "New door, window and lock fitting.", price: 650 },
    ],
  },
  {
    ownerName: "Imran Khan",
    emailName: "quickfix.auto",
    phone: "9811122204",
    businessName: "Quick Fix Auto Care",
    category: "Mechanic",
    description:
      "Two-wheeler and car servicing, battery and brake work, and doorstep help for small breakdowns within the city.",
    experience: 12,
    location: "Madan Mahal, Jabalpur",
    price: 400,
    availability: "Mon - Sun, 9 AM - 8 PM",
    ratings: [4, 4, 5],
    services: [
      { serviceName: "Bike General Service", description: "Oil change, chain, brakes and general checkup.", price: 400 },
      { serviceName: "Car Battery Replacement", description: "Battery testing and replacement at your place.", price: 699 },
      { serviceName: "Brake Repair", description: "Brake pad and brake oil service.", price: 549 },
    ],
  },
  {
    ownerName: "Mahesh Yadav",
    emailName: "rangoli.painters",
    phone: "9811122205",
    businessName: "Rangoli Painters",
    category: "Painter",
    description:
      "Interior and exterior wall painting, putty and waterproofing. We protect your furniture and clean up after the work.",
    experience: 9,
    location: "Civil Lines, Jabalpur",
    price: 1499,
    availability: "Mon - Sat, 8 AM - 6 PM",
    ratings: [5, 4, 5],
    services: [
      { serviceName: "Interior Wall Painting", description: "Neat wall painting with quality paint and clean finishing.", price: 1499 },
      { serviceName: "Waterproofing", description: "Roof and wall waterproofing treatment.", price: 1999 },
    ],
  },
  {
    ownerName: "Pooja Sen",
    emailName: "sparklehome.cleaners",
    phone: "9811122206",
    businessName: "SparkleHome Cleaners",
    category: "Cleaning",
    description:
      "Trained cleaning team for deep cleaning of kitchens, bathrooms, sofas and full homes, using safe cleaning products.",
    experience: 5,
    location: "Adhartal, Jabalpur",
    price: 999,
    availability: "Mon - Sun, 8 AM - 7 PM",
    ratings: [5, 5, 4],
    services: [
      { serviceName: "Deep Home Cleaning", description: "Complete cleaning for kitchen, bathrooms, floors and more.", price: 999 },
      { serviceName: "Kitchen Cleaning", description: "Chimney, tiles, cabinets and platform cleaning.", price: 599 },
      { serviceName: "Sofa Cleaning", description: "Dry and wet cleaning for sofas and carpets.", price: 449 },
    ],
  },
  {
    ownerName: "Arjun Thakur",
    emailName: "coolair.ac",
    phone: "9811122207",
    businessName: "CoolAir AC Services",
    category: "AC Repair",
    description:
      "Servicing, gas refilling, installation and repair of split and window ACs of all major brands.",
    experience: 7,
    location: "Ranjhi, Jabalpur",
    price: 499,
    availability: "Mon - Sun, 9 AM - 8 PM",
    ratings: [4, 3, 5],
    services: [
      { serviceName: "AC Service", description: "Cooling problems and general servicing for all brands.", price: 499 },
      { serviceName: "AC Gas Refill", description: "Gas leak check and refilling.", price: 1799 },
      { serviceName: "AC Installation", description: "Split and window AC installation.", price: 1299 },
    ],
  },
  {
    ownerName: "Vivek Dubey",
    emailName: "homecare.handyman",
    phone: "9811122208",
    businessName: "HomeCare Handyman",
    category: "Home Repair",
    description:
      "One person for the small jobs around the house: tap and lock changes, curtain rods, shelves, TV mounting and more.",
    experience: 4,
    location: "Sadar, Jabalpur",
    price: 249,
    availability: "Mon - Sat, 10 AM - 7 PM",
    ratings: [], // a new provider with no reviews yet
    services: [
      { serviceName: "General Home Repair", description: "Small repair jobs around the house.", price: 249 },
      { serviceName: "TV and Shelf Mounting", description: "Wall mounting for TVs, shelves and curtain rods.", price: 349 },
    ],
  },
];

// Removes only the data created by this script earlier
const removeOldSeedData = async () => {
  const domainPattern = new RegExp(`${escapeRegex(SEED_EMAIL_DOMAIN)}$`, "i");
  const oldUsers = await User.find({ email: domainPattern });
  const oldUserIds = oldUsers.map((user) => user._id);

  const oldProviders = await Provider.find({ userId: { $in: oldUserIds } });
  const oldProviderIds = oldProviders.map((provider) => provider._id);

  await Booking.deleteMany({
    $or: [{ providerId: { $in: oldProviderIds } }, { customerId: { $in: oldUserIds } }],
  });
  await Review.deleteMany({
    $or: [{ providerId: { $in: oldProviderIds } }, { customerId: { $in: oldUserIds } }],
  });
  await Service.deleteMany({ providerId: { $in: oldProviderIds } });
  await Provider.deleteMany({ _id: { $in: oldProviderIds } });
  await User.deleteMany({ _id: { $in: oldUserIds } });
};

const runSeed = async () => {
  await connectDB();
  await removeOldSeedData();

  // Customers (User.create hashes the passwords)
  const customers = [];
  for (const customer of sampleCustomers) {
    const createdCustomer = await User.create({
      name: customer.name,
      email: customer.emailName + SEED_EMAIL_DOMAIN,
      phone: customer.phone,
      password: CUSTOMER_PASSWORD,
      role: "customer",
    });
    customers.push(createdCustomer);
  }

  // Providers, their services and reviews
  for (const [providerIndex, item] of sampleProviders.entries()) {
    const owner = await User.create({
      name: item.ownerName,
      email: item.emailName + SEED_EMAIL_DOMAIN,
      phone: item.phone,
      password: PROVIDER_PASSWORD,
      role: "provider",
    });

    const provider = await Provider.create({
      userId: owner._id,
      businessName: item.businessName,
      category: item.category,
      description: item.description,
      experience: item.experience,
      location: item.location,
      price: item.price,
      availability: item.availability,
    });

    await Service.insertMany(
      item.services.map((service) => ({
        ...service,
        providerId: provider._id,
        category: item.category,
      }))
    );

    if (item.ratings.length > 0) {
      const reviews = item.ratings.map((rating, index) => {
        const comments = reviewComments[rating];
        return {
          customerId: customers[index]._id,
          providerId: provider._id,
          rating,
          comment: comments[(providerIndex + index) % comments.length],
        };
      });
      await Review.insertMany(reviews);

      const total = item.ratings.reduce((sum, rating) => sum + rating, 0);
      provider.averageRating = Math.round((total / item.ratings.length) * 10) / 10;
      provider.reviewCount = item.ratings.length;
      await provider.save();
    }
  }

  console.log("Sample data added successfully:");
  console.log(`  ${sampleProviders.length} providers with their services and reviews`);
  console.log(`  ${sampleCustomers.length} customers`);
  console.log("");
  console.log("Test logins:");
  console.log(`  Provider: sharma.electricals${SEED_EMAIL_DOMAIN} / ${PROVIDER_PASSWORD}`);
  console.log(`  Customer: anjali.mishra${SEED_EMAIL_DOMAIN} / ${CUSTOMER_PASSWORD}`);

  await mongoose.disconnect();
};

runSeed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});