export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || "";

export const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";

export const GOOGLE_PLACES_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY?.trim() || "";

console.log("ENV FILE API_BASE_URL =", API_BASE_URL);
console.log(
  "RAW EXPO_PUBLIC_API_BASE_URL =",
  process.env.EXPO_PUBLIC_API_BASE_URL
);