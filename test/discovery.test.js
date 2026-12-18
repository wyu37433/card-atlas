import test from "node:test";
import assert from "node:assert/strict";
import { cards } from "../src/cards.js";
import { allProducts } from "../src/full.js";
import {
  makeIndex,
  markets,
  docs,
  mediaLinks,
  indexFor,
} from "../src/discovery.js";
import { initial, match } from "../src/model.js";
const find = (materials, service = "") =>
  cards.filter((c) =>
    match(c, { ...initial, market: "cn", materials, service }, []),
  );
test("multiple credentials use OR and additional requirements use AND", () => {
  assert.equal(find("idCard").length, 7);
  assert.equal(find("idCard,passport").length, 9);
  assert.equal(find(docs.join(",")).length, 29);
  assert.equal(find("idCard", "ChatGPT").length, 7);
  assert.ok(!find("idCard").some((x) => x.id === "poke"));
  assert.ok(find("idCard,visa").some((x) => x.id === "poke"));
  assert.ok(!find("passport,address").some((x) => x.id === "jupiter"));
  assert.ok(find("passport,address,phone").some((x) => x.id === "jupiter"));
  assert.equal(
    indexFor(
      cards.find((x) => x.id === "bybit"),
      { materials: "idCard", service: "ChatGPT" },
    ),
    0,
  );
});
test("all markets map to valid products", () => {
  assert.equal(Object.keys(markets).length, 57);
  for (const m of Object.values(markets))
    assert(
      m.cards.length &&
        m.cards.every((ref) => cards.some((c) => c.ref === ref)),
    );
});
test("tutorial index classifies video hosts, keeps version overrides and avoids duplicates", () => {
  const index = makeIndex(allProducts);
  assert.deepEqual(
    ["bili", "video", "blogUrl"].map((k) => index.filter((t) => t[k]).length),
    [4, 18, 19],
  );
  assert.equal(index.find((x) => x.id === "bybit" && x.bili).idx, 2);
  assert.equal(index.find((x) => x.id === "dogpay").video, undefined);
  for (const row of index) if (row.video) assert.match(row.video, /youtu/);
  for (const c of allProducts)
    for (const v of c.versions)
      for (const [k, url] of Object.entries(mediaLinks(v.links)))
        if (url) assert.equal(index.filter((r) => r[k] === url).length, 1);
});
