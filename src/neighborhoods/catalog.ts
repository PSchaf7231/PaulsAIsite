import { bocaBridges } from "./boca-bridges";
import { lotus, type Community } from "./lotus";
export const communities = [lotus, bocaBridges];
export const root = (c: Community) => "/neighborhoods/" + c.slug;
export function sections(c: Community) {
  return {
    "": c.name + " homes for sale in " + c.city,
    homes: "Homes for sale",
    guide: "Community guide",
    amenities: "Amenities",
    market: "Market snapshot",
    blog: "Neighborhood journal",
    ["blog/" + c.post.slug]: c.post.title,
    contact: "Contact",
  };
}
export const pages = communities.flatMap((c) =>
  Object.keys(sections(c)).map((k) => root(c) + (k ? "/" + k : "")),
);
