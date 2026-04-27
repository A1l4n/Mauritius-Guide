import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import {
  BUSINESSES_SEED,
  DEALS,
  MOCK_REVIEWS
} from "../src/moris/data.js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing env. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

function slugPrefix(name) {
  return String(name || "BIZ")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 40);
}

async function upsertBusinesses() {
  const idMap = new Map(); // old numeric -> uuid

  for (const b of BUSINESSES_SEED) {
    const payload = {
      name: b.name,
      type: b.type,
      location: b.location,
      description: b.desc ?? "",
      price_range: b.price ?? null,
      contact: b.contact ?? null,
      website: b.website ?? null,
      badge: b.badge ?? null,
      featured: !!b.featured
    };

    // Insert business
    const { data: inserted, error } = await supabase
      .from("businesses")
      .insert(payload)
      .select("id")
      .single();

    if (error) throw error;
    idMap.set(b.id, inserted.id);

    // Insert photos as placeholders into business_photos.
    // Note: this expects images to already exist in Storage. If you haven't uploaded yet,
    // you can either upload later and update storage_path, or re-run seeding after uploads.
    const images = Array.isArray(b.images) ? b.images.filter(Boolean) : [];
    if (images.length > 0) {
      const rows = images.map((url, idx) => ({
        business_id: inserted.id,
        storage_path: `remote/${slugPrefix(b.name)}/${idx}.url.txt`,
        sort_order: idx
      }));
      const { error: pErr } = await supabase.from("business_photos").insert(rows);
      if (pErr) throw pErr;
    }
  }

  return idMap;
}

async function insertDeals(idMap) {
  const rows = DEALS.map((d) => ({
    business_id: null,
    title: d.biz,
    offer: d.offer,
    when_text: d.when ?? null,
    code: d.code ?? null,
    category: d.cat ?? null,
    affiliate_code: d.affiliateCode ?? null,
    is_active: true
  }));
  const { error } = await supabase.from("deals").insert(rows);
  if (error) throw error;
}

async function insertReviews(idMap) {
  const rows = [];
  for (const [oldBizId, reviews] of Object.entries(MOCK_REVIEWS)) {
    const bizUuid = idMap.get(Number(oldBizId));
    if (!bizUuid) continue;
    for (const r of reviews) {
      rows.push({
        business_id: bizUuid,
        author_id: null,
        rating: r.rating,
        text: r.text
      });
    }
  }
  if (rows.length === 0) return;
  const { error } = await supabase.from("reviews").insert(rows);
  if (error) throw error;
}

async function main() {
  console.log("Seeding businesses...");
  const idMap = await upsertBusinesses();
  console.log("Seeding deals...");
  await insertDeals(idMap);
  console.log("Seeding reviews...");
  await insertReviews(idMap);
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

