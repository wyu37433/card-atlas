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
  assert.equal(directory.flatMap((c) => c.variants).length, 299);
  assert.equal(filter("identity").length, 8);
  assert.equal(
    filter("identity").filter((c) => c.status === "conflict").length,
    6,
  );
  assert.equal(filter("domestic").length, 3);
  assert.equal(filter("unknown").length, 215);
  assert.equal(filter("restricted").length, 33);
  assert.equal(filter("passport").length, 21);
  assert.equal(filter("identity").filter((c) => c.status === "lead").length, 1);
});
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { picture, version } from "../src/profile.js";
test("every product and variant has a matching product image", () => {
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
  // Three separately named source images are byte-identical.
  const common = ["cf-picnic", "cf-zeal", "cf-gnosis-pay"].map((name) =>
    readFileSync("public/id-art/" + name + ".webp"),
  );
  assert.ok(common[0].equals(common[1]) && common[0].equals(common[2]));
  assert.equal(images.size, 279);
});
test("reference views and version-specific costs", () => {
  const query = (f) => cards.filter((c) => match(c, { ...initial, ...f }, []));
  assert.equal(query({ scope: "global" }).length, 45);
  assert.equal(query({ tested: true }).length, 18);
  assert.equal(query({ grade: "A" }).length, 7);
  const mp = query({ q: "456599" }).find((c) => c.id === "mp");
  assert.equal(version(mp).fees.open[0], "10 USDT");
  assert.equal(version(mp, 1).fees.open[0], "100 USDT");
  assert.equal(version(mp, 1).title, "无界卡");
});

test("identity snapshot has matching cards, variants, images and payment evidence", async () => {
  const { readFileSync, statSync } = await import("node:fs");
  const details = JSON.parse(
    readFileSync(new URL("../src/id-data.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(
    details.map((c) => c.versions.length),
    [2, 4, 3, 4, 2, 3, 2, 1],
  );
  assert.equal(details.filter((c) => c.restricted).length, 6);
  const versions = details.flatMap((c) => c.versions);
  assert.equal(
    versions.reduce((n, v) => n + Object.keys(v.scenes).length, 0),
    182,
  );
  assert.equal(new Set(versions.map((v) => v.image)).size, 12);
  for (const c of details) {
    assert.ok(cards.find((x) => x.id === c.id));
    assert.equal(new Set(c.versions.map((v) => v.idx)).size, c.versions.length);
    for (const v of c.versions) {
      assert.ok(
        statSync(new URL("../public/id-art/" + v.image, import.meta.url)).size >
          500,
      );
      assert.ok(v.notes.length && v.fees.open[0] && v.fees.spend[0]);
      assert.equal(new URL(v.origin).hostname, "cardwiki.net");
    }
  }
});

import { allProducts, idProducts } from "../src/full.js";
test("complete guide, sources and original art for every version", () => {
  const versions = allProducts.flatMap((c) => c.versions);
  assert.equal(versions.length, 304);
  assert.equal(idProducts.flatMap((c) => c.versions).length, 21);
  assert.equal(new Set(versions.map((v) => v.origin)).size, 281);
  assert.equal(
    versions.reduce((n, v) => n + Object.keys(v.scenes).length, 0),
    529,
  );
  assert.equal(
    allProducts.filter((c) =>
      c.versions.some((v) => v.links.blogUrl || v.links.bili || v.links.video),
    ).length,
    20,
  );
  for (const c of allProducts) {
    assert.ok(c.risk && c.ref.startsWith("https://"));
    assert.ok(!c.guide || c.guide.length === 5);
    c.versions.forEach((v, i) => {
      assert.equal(i, v.idx);
      assert.ok(v.title && v.form && v.origin.startsWith("https://"));
      assert.ok(
        c.bank ||
          v.origin.startsWith("https://cardwiki.net/wp-content/uploads/"),
      );
      assert.equal(
        picture(
          cards.find((t) => t.id === c.id),
          i,
        ),
        "./id-art/" + v.image,
      );
      for (const u of Object.values(v.links).filter(Boolean)) {
        assert.equal(new URL(u).protocol, "https:");
        assert.doesNotMatch(u, /[?&](invite|ref|aff_id|code)=/i);
      }
    });
  }
});
