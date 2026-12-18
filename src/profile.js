import profiles from "./profiles.json" with { type: "json" };
export const scenesList = [
  "ChatGPT",
  "Claude",
  "美区 Apple ID",
  "新加坡区 Apple ID",
  "Apple Pay",
  "Google Pay",
  "支付宝",
  "微信支付",
  "OnlyFans",
  "Netflix",
  "Spotify",
  "Telegram 会员",
];
export const alias = { 支付宝: "Alipay", 微信支付: "WeChat Pay" };
export function picture(c, i = 0) {
  return (
    "./id-art/" + (c.profile?.versions[i]?.image || "bank-" + c.id + ".webp")
  );
}
export function version(c, i = 0) {
  const p = c.profile || {};
  const v = p.versions?.[i] || {};
  return {
    ...v,
    network: v.network || [c.network],
    format: /卡/.test(v.format) ? v.format : c.form,
    fees: { ...p.fees, ...v.fees },
    cash: v.cash || p.cash,
    links: { ...p.links, ...v.links },
  };
}
export const accepts = (v) =>
  !!v &&
  !/不支持|失败|不能|不可用|暂停|无法|不行/.test(v[0]) &&
  /支持|能用|适用|可绑/.test(v[0]);
export function enrich(c) {
  const p = profiles[c.id];
  if (!p) return c;
  c.profile = p;
  const versions = p.versions;
  const services = versions.flatMap((v) =>
    Object.entries(v.scenes || {})
      .filter(([k, x]) => accepts(x) && !v.blocked)
      .map(([k]) => alias[k] || k),
  );
  if (!["conflict", "closed"].includes(c.status))
    c.services = [...new Set([...c.services, ...services])];
  c.lookup = versions
    .flatMap((v) => [v.prefix?.[0], v.country?.[0], v.group, v.network?.[0]])
    .filter(Boolean)
    .join(" ");
  c.grade = p.review?.grade || "?";
  const m = (p.cash?.[0] || "")
    .split(/[（(]/)[0]
    .match(/\d+(?:\.\d+)?(?=\s*%)/g);
  c.rebate = m
    ? Math.max(...m.map(Number))
    : /^无|^0 美元/.test(p.cash?.[0])
      ? 0
      : null;
  c.latest = p.latest || "";
  return c;
}
