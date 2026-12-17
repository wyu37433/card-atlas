export const initial = {
  q: "",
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
    (!f.scope ||
      (f.scope === "directory"
        ? !!c.ref
        : f.scope === "identity"
          ? ["lead", "plus", "conflict"].includes(c.status)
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
    (!f.network || c.network.includes(f.network)) &&
    (!f.document || c.documents?.includes(f.document)) &&
    (!f.service || c.services?.includes(f.service)) &&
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
    typeof c[key] === "number"
      ? c[key]
      : key === "open" &&
          /^(?:[$])?[0-9.]+(?: USDT)?[+]?$/u.test(String(c[key]))
        ? parseFloat(String(c[key]).replace("$", ""))
        : Infinity;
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
