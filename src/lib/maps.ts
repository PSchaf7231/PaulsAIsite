// Official Google Maps search URL: free, no API key, opens the Maps app on phones.
export function mapsUrl(place: { name: string; address?: string; city?: string }) {
  const query = [place.name, place.address || place.city || "Delray Beach, FL"].join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
