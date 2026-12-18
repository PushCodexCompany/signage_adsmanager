#!/usr/bin/env node
/**
 * Read-only (GET) smoke test for the AdsManager REST API.
 * Never calls create/update/delete/upload/publish endpoints.
 *
 * Usage (PowerShell):
 *   $env:API_TOKEN="<bearer token>"; $env:BRANDCODE="<brand code>"; node scripts/api-smoke-test.js
 *
 * IDs for ID-dependent endpoints are auto-picked from list endpoints. Optional env overrides:
 *   BOOKINGID, SCREENID, TAGCATEGORYID, MEDIAPLAYLISTID, MEDIAIDS, DATE (YYYY-MM-DD)
 *   API_BASE (default https://cds.push-signage.com/adsmanager)
 *
 * The token is the one the web app stores after login (cookie "signage-member", field "token").
 * Set OUT=<file.json> to also save the results as JSON (contains no token).
 * Exit code: 0 = no FAIL, 1 = at least one FAIL.
 */
const axios = require("axios");

const BASE = process.env.API_BASE || "https://cds.push-signage.com/adsmanager";
const TOKEN = process.env.API_TOKEN;
const e = { ...process.env }; // mutable: auto-discovered IDs are filled in below

if (!TOKEN || !e.BRANDCODE) {
  console.error("Set API_TOKEN and BRANDCODE first (see header of this file).");
  process.exit(2);
}

const now = new Date();
const q = (o) => new URLSearchParams(o).toString();
const bc = { brandcode: e.BRANDCODE };

// needs: env vars that must be present, otherwise the case is skipped
const buildCases = () => [
  ["get_brands", bc],
  ["get_users", { perpage: 10, page: 1 }],
  ["get_userroles", {}],
  // Disabled: only used by the "Super Admin" role (User_Account page, which is not in use); returns 404 for other roles.
  // ["get_accounts", {}],
  ["get_dashboard", bc],
  ["get_tagcategories", bc],
  ["get_categorytags", bc],
  ["get_tags", { ...bc, tagcategoryid: e.TAGCATEGORYID }, ["TAGCATEGORYID"]],
  ["get_mediarules", bc],
  ["get_screens", bc],
  ["get_screenlist", { ...bc, perpage: 10, page: 1 }],
  ["get_addscreens", { ...bc, adscapacity: 1, bookingid: e.ADDSCREEN_BOOKINGID, perpage: 10, page: 1 }, ["ADDSCREEN_BOOKINGID"]],
  ["get_screenoptions", bc],
  ["get_bookingsb", { ...bc, perpage: 10, page: 1 }],
  ["get_bookingdashboard", { ...bc, perpage: 10, page: 1 }],
  ["get_screendashboard", { ...bc, perpage: 10, page: 1 }],
  ["get_bookingslots", { ...bc, bookingid: e.BOOKINGID }, ["BOOKINGID"]],
  ["get_bookingcontent", { ...bc, bookingid: e.BOOKINGID }, ["BOOKINGID"]],
  ["get_content", { ...bc, bookingid: e.BOOKINGID }, ["BOOKINGID"]],
  ["get_mediaplaylist", { ...bc, bookingid: e.BOOKINGID }, ["BOOKINGID"]],
  ["get_mediaplaylistcontent", { ...bc, bookingid: e.BOOKINGID, mediaplaylistid: e.MEDIAPLAYLISTID }, ["BOOKINGID", "MEDIAPLAYLISTID"]],
  ["get_bookingcontentscreen", { ...bc, bookingid: e.BOOKINGID, mediaplaylistid: e.MEDIAPLAYLISTID, dates: e.DATE }, ["BOOKINGID", "MEDIAPLAYLISTID", "DATE"]],
  ["get_configurations", bc],
  ["get_media", { ...bc, mediaids: e.MEDIAIDS }, ["MEDIAIDS"]],
  ["get_medias", { ...bc, perpage: 10, page: 1 }],
  ["get_accountstorage", {}],
  ["get_screenschedule", { ...bc, screenid: e.SCREENID, selectmonth: now.getMonth() + 1, selectyear: now.getFullYear() }, ["SCREENID"]],
  ["get_screenmedia", { ...bc, screenid: e.SCREENID, bookingdate: e.DATE }, ["SCREENID", "DATE"]],
  ["get_medialog", { ...bc, perpage: 10, page: 1 }],
  ["get_screenlog", { ...bc, perpage: 10, page: 1 }],
  ["get_activitylog", { ...bc, perpage: 10, page: 1 }],
];

const get = (p, params) =>
  axios.get(`${BASE}/api/v1/${p}?${q(params)}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    timeout: 20000,
    validateStatus: () => true,
  });

// Pick sample IDs from list endpoints so ID-dependent endpoints can be tested (read-only).
// Env vars given by the user always win.
async function discover() {
  const tryset = async (key, fn) => {
    if (e[key]) return;
    try { const v = await fn(); if (v !== undefined && v !== null) e[key] = String(v); } catch (_) {}
  };
  await tryset("BOOKINGID", async () => (await get("get_bookingsb", { ...bc, perpage: 1, page: 1 })).data.booking?.[0]?.BookingID);
  // get_addscreens only works on bookings that are still editable (BookingStatus 1)
  await tryset("ADDSCREEN_BOOKINGID", async () => {
    const list = (await get("get_bookingsb", { ...bc, perpage: 20, page: 1 })).data.booking || [];
    return (list.find((b) => b.BookingStatus === 1) || {}).BookingID;
  });
  await tryset("SCREENID", async () => (await get("get_screenlist", { ...bc, perpage: 1, page: 1 })).data.screens?.[0]?.ScreenID);
  await tryset("TAGCATEGORYID", async () => (await get("get_tagcategories", bc)).data?.[0]?.TagCategoryID);
  await tryset("MEDIAIDS", async () => (await get("get_medias", { ...bc, perpage: 1, page: 1 })).data.media?.[0]?.ContentID);
  await tryset("DATE", async () => now.toISOString().slice(0, 10));
  await tryset("MEDIAPLAYLISTID", async () => {
    if (!e.BOOKINGID) return;
    const d = (await get("get_mediaplaylist", { ...bc, bookingid: e.BOOKINGID })).data;
    const find = (o) => {
      if (!o || typeof o !== "object") return undefined;
      if (o.MediaPlaylistID !== undefined) return o.MediaPlaylistID;
      for (const v of Object.values(o)) { const r = find(v); if (r !== undefined) return r; }
    };
    return find(d);
  });
}

(async () => {
  await discover();
  const cases = buildCases();
  let fail = 0;
  const rows = [];
  for (const [name, params, needs = []] of cases) {
    const missing = needs.filter((k) => !e[k]);
    if (missing.length) {
      rows.push([name, "SKIP", "-", `needs ${missing.join(",")}`]);
      continue;
    }
    const t0 = Date.now();
    try {
      const r = await axios.get(`${BASE}/api/v1/${name}?${q(params)}`, {
        headers: { Authorization: `Bearer ${TOKEN}` },
        timeout: 20000,
        validateStatus: () => true,
      });
      const d = r.data;
      // Some endpoints return a bare array/object with no status/code (the app only checks HTTP status),
      // so: FAIL only on an explicit error status/code, or a non-JSON body.
      const hasErr = d && typeof d === "object" && !Array.isArray(d) && (d.status === "error" || (d.code !== undefined && d.code !== 200));
      const okBody = d && typeof d === "object" && !hasErr;
      const ok = r.status === 200 && okBody;
      if (!ok) fail++;
      const note = ok ? "" : String(typeof d === "string" ? d : JSON.stringify(d)).replace(/\s+/g, " ").slice(0, 80);
      rows.push([name, ok ? "PASS" : "FAIL", `${r.status} ${Date.now() - t0}ms`, note]);
    } catch (err) {
      fail++;
      rows.push([name, "FAIL", `ERR ${Date.now() - t0}ms`, err.code || err.message]);
    }
  }
  for (const r of rows) console.log(r[1].padEnd(5), r[0].padEnd(28), r[2].padEnd(14), r[3]);
  const c = (s) => rows.filter((r) => r[1] === s).length;
  console.log(`\nPASS ${c("PASS")}  FAIL ${c("FAIL")}  SKIP ${c("SKIP")}`);
  if (e.OUT) require("fs").writeFileSync(e.OUT, JSON.stringify(rows.map(([name, result, http, note]) => ({ name, result, http, note })), null, 1));
  process.exit(fail ? 1 : 0);
})();
