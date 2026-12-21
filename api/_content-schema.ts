import type { SiteContent } from "../src/types/content";

const MAX_ITEMS = 30;
const MAX_TEXT = 5_000;

const hasOnlyKeys = (value: Record<string, unknown>, keys: string[]) =>
  Object.keys(value).every((key) => keys.includes(key));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isText = (value: unknown, max = MAX_TEXT): value is string =>
  typeof value === "string" && value.length <= max;

const isId = (value: unknown): value is string =>
  isText(value, 100) && /^[a-zA-Z0-9_-]+$/.test(value);

const isImageUrl = (value: unknown): value is string => {
  if (!isText(value, 2_000)) return false;
  if (value === "") return true;
  if (value.startsWith("/")) return !value.startsWith("//");
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const isMapUrl = (value: unknown): value is string => {
  if (!isText(value, 2_000)) return false;
  if (value === "") return true;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "google.com" || url.hostname.endsWith(".google.com"))
    );
  } catch {
    return false;
  }
};

export function isSiteContent(value: unknown): value is SiteContent {
  if (!isRecord(value) || !hasOnlyKeys(value, ["nav", "hero", "team", "services", "contact"]))
    return false;

  const { nav, hero, team, services, contact } = value;
  if (!isRecord(nav) || !isText(nav.title, 200) || !Array.isArray(nav.links) || nav.links.length > 10)
    return false;
  if (!nav.links.every((link) => isRecord(link) && hasOnlyKeys(link, ["label", "href"]) && isText(link.label, 100) && isId(link.href)))
    return false;

  if (!isRecord(hero) || !hasOnlyKeys(hero, ["slides", "notice", "noticeActive"]) || !Array.isArray(hero.slides) || hero.slides.length > 10)
    return false;
  if (!(hero.notice === undefined || isText(hero.notice, 500)) || !(hero.noticeActive === undefined || typeof hero.noticeActive === "boolean"))
    return false;
  if (!hero.slides.every((slide) => isRecord(slide) && hasOnlyKeys(slide, ["id", "title", "maintext", "subtext", "image", "dark"]) && isId(slide.id) && isText(slide.title, 300) && isText(slide.maintext, 1_000) && isText(slide.subtext, 1_000) && isImageUrl(slide.image) && typeof slide.dark === "boolean"))
    return false;

  if (!isRecord(team) || !hasOnlyKeys(team, ["title", "description", "members"]) || !isText(team.title, 300) || !isText(team.description) || !Array.isArray(team.members) || team.members.length > MAX_ITEMS)
    return false;
  if (!team.members.every((member) => isRecord(member) && hasOnlyKeys(member, ["id", "name", "role", "description", "image"]) && isId(member.id) && isText(member.name, 300) && isText(member.role, 300) && isText(member.description) && isImageUrl(member.image)))
    return false;

  if (!isRecord(services) || !hasOnlyKeys(services, ["title", "description", "items"]) || !isText(services.title, 300) || !isText(services.description) || !Array.isArray(services.items) || services.items.length > MAX_ITEMS)
    return false;
  if (!services.items.every((item) => isRecord(item) && hasOnlyKeys(item, ["id", "title", "description", "image"]) && isId(item.id) && isText(item.title, 300) && isText(item.description) && isImageUrl(item.image)))
    return false;

  if (!isRecord(contact) || !hasOnlyKeys(contact, ["name", "address", "city", "phone", "fax", "email", "hours", "mapEmbed"]) || !isText(contact.name, 300) || !isText(contact.address, 500) || !isText(contact.city, 300) || !isText(contact.phone, 100) || !isText(contact.fax, 100) || !isText(contact.email, 320) || !isMapUrl(contact.mapEmbed) || !Array.isArray(contact.hours) || contact.hours.length > MAX_ITEMS)
    return false;
  return contact.hours.every((hour) => isRecord(hour) && hasOnlyKeys(hour, ["day", "time"]) && isText(hour.day, 100) && isText(hour.time, 300));
}
