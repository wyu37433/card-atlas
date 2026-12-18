import { markets, fitsMaterials, indexFor } from "./discovery.js";
export const initial = {
  q: "",
  market: "",
  materials: "",
  custody: "",
  shape: "",
  family: "",
  grade: "",
  tested: false,
  scope: "",
  region: "",
  network: "",
  type: "",
  document: "",
  service: "",
  free: false,
  onlySaved: false,
  scene: "all",
  sort: "default",
};
export const match = (c, f, saved) => {
  const words = [
    c.name,
    c.lookup,
    c.network,
    ...(c.variants || []).map((v) => v[0]),
    c.status === "conflict" ? "受限" : "",
    c.id,
    c.region,
    { CN: "中国大陆", UK: "英国", EU: "欧洲", AP: "亚太", US: "美国" }[
      c.region
    ] || "",
    ...(c.services || []),
    c.documents?.includes("id") ? "身份证" : "",
    c.documents?.includes("passport") ? "护照" : "",
    ...c.eligibility,
    ...c.notes,
    c.uses.includes("ai") ? "AI ChatGPT Claude" : "",
    c.network.includes("UnionPay") ? "银联" : "",
    c.network.includes("Mastercard") ? "万事达" : "",
  ]
    .join(" ")
    .toLowerCase();
  return (
    (!f.market || markets[f.market]?.cards.includes(c.ref)) &&
    fitsMaterials(c, f.materials) &&
    (!f.custody || c.profile?.world?.custody === f.custody) &&
    (!f.tested || (c.profile?.tested && c.profile.rank <= 18)) &&
    (!f.grade || (c.grade || "?") === f.grade) &&
    (!f.family ||
      (f.family === "crypto"
        ? c.profile?.cat === "U卡"
        : c.profile?.cat !== "U卡")) &&
    (!f.shape ||
      (
        c.form ||
        { physical: "实体卡", credit: "虚拟卡", debit: "虚拟卡" }[c.type] ||
        ""
      ).includes(f.shape)) &&
    (!f.scope ||
      (f.scope === "global"
        ? !!c.profile?.world
        : f.scope === "directory"
          ? !!c.ref
          : f.scope === "identity"
            ? c.id === "wovia" ||
              ["lead", "plus", "conflict"].includes(c.status)
            : f.scope === "restricted"
              ? ["closed", "conflict"].includes(c.status)
              : f.scope === "domestic"
                ? c.region === "CN"
                : f.scope === "unknown"
                  ? ["unknown", "other"].includes(c.status)
                  : f.scope === c.status)) &&
    (!f.free || c.open === 0) &&
    (!f.onlySaved || saved.includes(c.id)) &&
    (!f.region || c.region === f.region) &&
    (!f.network ||
      c.network.includes(f.network) ||
      c.profile?.versions.some((v) => v.network?.[0].includes(f.network))) &&
    (!f.document ||
      (f.market === "cn"
        ? /^(可用|免实名)/.test(
            c.profile?.kyc?.[f.document === "id" ? "idCard" : "passport"]?.[0],
          )
        : c.documents?.includes(f.document))) &&
    (!f.service ||
      (f.materials || f.market === "cn"
        ? indexFor(c, f) >= 0
        : c.services?.includes(f.service))) &&
    (!f.type || f.type === c.type) &&
    (f.scene === "all" || c.uses.includes(f.scene)) &&
    f.q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((w) => words.includes(w))
  );
};
export function sortBy(key) {
  const n = (c) =>
    key === "open" && /^首卡免费|^免费/.test(c.open)
      ? 0
      : typeof c[key] === "number"
        ? c[key]
        : key === "open" &&
            /^(?:[$])?[0-9.]+(?: USDT)?[+]?$/u.test(String(c[key]))
          ? parseFloat(String(c[key]).replace("$", ""))
          : Infinity;
  if (key === "grade")
    return (a, b) =>
      "ABCD停?".indexOf(a.grade || "?") - "ABCD停?".indexOf(b.grade || "?");
  if (key === "latest")
    return (a, b) => (b.latest || "").localeCompare(a.latest || "");
  if (key === "rebate") return (a, b) => (b.rebate ?? -1) - (a.rebate ?? -1);
  if (key === "rank")
    return (a, b) => (a.profile?.rank ?? 999) - (b.profile?.rank ?? 999);
  return (a, b) =>
    key === "name"
      ? a.name.localeCompare(b.name)
      : key === "default"
        ? 0
        : n(a) - n(b);
}
export const cost = (spend, rate) => (Number(spend) * rate) / 100;
export const toggle = (a, v) =>
  a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
