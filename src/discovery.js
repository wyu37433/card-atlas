import markets from "./markets.json" with { type: "json" };
export { markets };
export const docs = ["idCard", "passport", "address", "phone", "visa"];
export const shortcuts = [
  "cn",
  "us",
  "gb",
  "eu",
  "tw",
  "hk",
  "sg",
  "jp",
  "kr",
  "ca",
  "au",
  "ae",
];
export const source = {
  bili: "https://space.bilibili.com/628224548",
  youtube: "https://www.youtube.com/channel/UC79rFrCiGszvqz_LNbfr7Bw",
  blog: "https://rinfinity.net/",
  guides: "https://rinfinity.net/tutorials/",
  basics: "https://www.youtube.com/watch?v=jJ_KkxbaJT0",
  address: "https://rinfinity.net/quppy-overseas-address-proof/",
  phone: "https://rinfinity.net/philippines-dito-esim-application-guide/",
};
export const otherTutorials = [
  {
    id: "bitget",
    title: "Bitget Wallet · 国际版",
    video: "https://www.youtube.com/watch?v=cyehvq0k8eg",
    blogUrl: "https://rinfinity.net/video-cyehvq0k8eg/",
  },
];
export function mediaLinks(links = {}) {
  const { video, bili, blogUrl } = links;
  return video && /^(https:\/\/)(www\.)?bilibili\.com\//.test(video)
    ? { blogUrl, bili: video, video: undefined }
    : { video, bili, blogUrl };
}
export function makeIndex(products) {
  const seen = new Set();
  const list = [];
  for (const c of products) {
    const entries = [
      ...c.versions.map((v) => ({ idx: v.idx, ...mediaLinks(v.links) })),
      ...otherTutorials.filter((x) => x.id === c.id),
    ];
    for (const v of entries) {
      const row = { id: c.id, title: v.title || c.name, idx: v.idx ?? 0 };
      for (const key of ["bili", "video", "blogUrl"]) {
        if (v[key] && !seen.has(v[key])) {
          row[key] = v[key];
          seen.add(v[key]);
        }
      }
      if (row.bili || row.video || row.blogUrl) {
        if (v.idx && !v.title) row.title += " · " + c.versions[v.idx].title;
        list.push(row);
      }
    }
  }
  return list;
}
export function validMaterials(value) {
  return docs.filter((k) => value?.split(",").includes(k)).join(",");
}
export function fitsMaterials(c, value) {
  if (!value) return true;
  const wanted = value.split(",");
  const kyc = c.profile?.kyc;
  if (!kyc || !markets.cn.cards.includes(c.ref)) return false;
  const ids = docs.slice(0, 2).filter((k) => wanted.includes(k));
  const known = (k) => kyc[k]?.[1] !== "todo" && kyc[k]?.[0];
  const idPass = (ids.length ? ids : docs.slice(0, 2)).some(
    (k) => known(k) && !known(k).includes("不"),
  );
  return (
    idPass &&
    docs
      .slice(2)
      .every(
        (k) => !known(k) || /不需要|部分/.test(known(k)) || wanted.includes(k),
      )
  );
}
export function supports(v, service) {
  const name =
    { Alipay: "支付宝", "WeChat Pay": "微信支付" }[service] || service;
  const [text, origin] = v.scenes?.[name] || [];
  return (
    !v.blocked &&
    text &&
    origin !== "todo" &&
    !/不支持|不可用|预计|失败|无法|暂停/.test(text)
  );
}
export function indexFor(c, f) {
  if (!f.service || !c.profile) return -1;
  return c.profile.versions.findIndex(
    (v, i) =>
      supports(v, f.service) &&
      !(
        c.id === "bybit" &&
        i === 1 &&
        f.materials?.includes("idCard") &&
        !f.materials?.includes("passport")
      ),
  );
}
