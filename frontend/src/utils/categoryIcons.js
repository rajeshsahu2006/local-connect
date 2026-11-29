import {
  Zap,
  Droplets,
  Hammer,
  Car,
  Paintbrush,
  Sparkles,
  Snowflake,
  Wrench,
} from "lucide-react";

// Maps a service category name to its icon
const categoryIcons = {
  Electrician: Zap,
  Plumber: Droplets,
  Carpenter: Hammer,
  Mechanic: Car,
  Painter: Paintbrush,
  Cleaning: Sparkles,
  "AC Repair": Snowflake,
  "Home Repair": Wrench,
};

export const getCategoryIcon = (category) => {
  return categoryIcons[category] || Wrench;
};

export const categoryList = Object.keys(categoryIcons);