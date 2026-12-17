import test from "node:test";
import assert from "node:assert/strict";
import { initial, match, cost, toggle, sortBy } from "../src/model.js";
import { cards } from "../src/cards.js";
import { site } from "../src/config.js";
test("card records and external links", () => {
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  for (const c of cards) {
    assert.ok(c.sources.length);
    for (const source of c.sources)
      assert.equal(new URL(source).protocol, "https:");
    assert.ok(c.fx === null || (Number.isFinite(c.fx) && c.fx >= 0));
    assert.equal(c.eligibility.length, 2);
    assert.equal(c.notes.length, 2);
  }
  for (const [id, partner] of Object.entries(site.partners)) {
    assert.ok(cards.some((c) => c.id === id));
    assert.equal(new URL(partner.url).protocol, "https:");
  }
});
test("fees and missing data", () => {
  assert.equal(cost(500, 2), 10);
  assert.equal(cost(500, 1.7), 8.5);
  assert.deepEqual(
    [{ fx: null }, { fx: 2 }, { fx: 0 }].sort(sortBy("fx")).map((c) => c.fx),
    [0, 2, null],
  );
});
test("filters intersect, bookmark toggles", () => {
  const f = { ...initial, service: "Alipay", document: "passport" };
  const c = {
    name: "Test",
    network: "Visa",
    eligibility: [],
    notes: [],
    uses: [],
    services: ["Alipay"],
    documents: ["passport"],
  };
  assert.ok(match(c, f, []));
  assert.ok(!match(c, { ...f, free: true }, []));
  assert.deepEqual(toggle(toggle([], "abc"), "abc"), []);
});
test("complete catalog and distinct ID evidence", () => {
  const filter = (scope) =>
    cards.filter((c) => match(c, { ...initial, scope }, []));
  const directory = filter("directory");
  assert.equal(directory.length, 270);
  assert.equal(new Set(directory.map((c) => c.ref)).size, 270);
  assert.equal(directory.flatMap((c) => c.variants).length, 301);
  assert.equal(filter("identity").length, 7);
  assert.equal(
    filter("identity").filter((c) => c.status === "conflict").length,
    6,
  );
  assert.equal(filter("domestic").length, 3);
  assert.equal(filter("unknown").length, 215);
  assert.equal(filter("restricted").length, 32);
  assert.equal(filter("passport").length, 22);
  assert.equal(filter("identity").filter((c) => c.status === "lead").length, 1);
});
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { picture, version } from "../src/profile.js";
test("every product and variant has individual WebP artwork", () => {
  const images = new Set();
  for (const c of cards) {
    if (c.ref) assert.equal(c.profile.versions.length, c.variants.length);
    for (let i = 0; i < (c.variants?.length || 1); i++) {
      const buf = readFileSync("public/" + picture(c, i));
      assert.equal(buf.toString("ascii", 8, 12), "WEBP");
      images.add(createHash("sha256").update(buf).digest("hex"));
      if (c.ref) assert.equal(version(c, i).title, c.variants[i][0]);
    }
  }
  assert.equal(images.size, 306);
});
test("reference views and version-specific costs", () => {
  const query = (f) => cards.filter((c) => match(c, { ...initial, ...f }, []));
  assert.equal(query({ scope: "global" }).length, 43);
  assert.equal(query({ tested: true }).length, 16);
  assert.equal(query({ grade: "A" }).length, 7);
  const mp = query({ q: "456599" }).find((c) => c.id === "mp");
  assert.equal(version(mp).fees.open[0], "10 USDT");
  assert.equal(version(mp, 1).fees.open[0], "100 USDT");
  assert.equal(version(mp, 1).title, "无界卡");
});
