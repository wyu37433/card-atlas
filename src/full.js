import { cards } from "./cards.js";
import { version, picture } from "./profile.js";
import chosen from "./id-data.json" with { type: "json" };
import bankArt from "./bank-art.json" with { type: "json" };
const tips = {
  boc: [
    "境内网点",
    "确认长城跨境通借记卡仍接受新申请。",
    "按网点要求携带本人有效身份证件。",
    "核对 Visa 或 Mastercard 版本、等级及对应费用。",
    "确认可用币种、存款及境外取款规则。",
    "领卡后通过银行渠道设置密码及支付限额。",
  ],
  ccb: [
    "线上申请",
    "在建行信用卡渠道查找龙卡 e 付卡。",
    "核对银联、Visa 或 Mastercard 版本。",
    "通过银行申请页提交资料并等待授信审核。",
    "获批后按银行提示通过本人手机号验证。",
    "在手机银行或网银绑定，设置交易开关和单笔限额。",
  ],
  icbc: [
    "手机银行",
    "进入中国工商银行或工银 e 生活的数字卡专区。",
    "确认选择银联无界白金数字卡主卡。",
    "向银行提交申请材料，等待信用审核。",
    "获批后在银行客户端完成启用，产品无实体介质。",
    "核对线上支付设置和年度减免条件。",
  ],
  monzo: [
    "英国账户",
    "登录符合条件的 Monzo 个人账户。",
    "在账户中查看当前方案允许的虚拟卡数量。",
    "通过 Cards 中的虚拟卡入口创建，设置名称与颜色。",
    "选择主账户或符合条件的 Pot 作为支付来源。",
    "确认扣款余额，再添加到支持的钱包或商户。",
  ],
  starling: [
    "英国账户",
    "在 Starling 个人或联名账户中打开 Spaces。",
    "选择目标 Space，进入管理页。",
    "点选创建虚拟卡，设置名称、颜色与卡片选项。",
    "核对该 Space 的可用余额及支付设置。",
    "在应用内查看卡片，按需添加到手机钱包。",
  ],
  maya: [
    "注册准备",
    "先检查菲律宾居民资格与当地手机号码要求。",
    "在 Maya 官方应用中按要求提交护照和实名材料。",
    "通过核验后，进入 Cards，查看虚拟卡申请选项。",
    "核对钱包余额，原站列出 100 菲律宾比索消费解锁要求。",
    "确认卡片状态和比索结算规则后再绑定。",
  ],
  scb: [
    "客户资格",
    "原站举例为内地渣打优先理财客户，先核实资产门槛。",
    "向银行确认跨境开户服务和所在分行要求。",
    "原站提及护照、社保证明或房产文件，香港另列港澳通行证。",
    "按香港、新加坡或迪拜的具体要求向当地银行提交申请。",
    "银行审核后核对账户、币种及借记卡的适用范围。",
  ],
};
const labels = ["申请渠道", "账户条件", "申请材料", "核对费用", "启用与支付"];
const levels = {
  boc: "中国银行",
  ccb: "中国建设银行",
  icbc: "中国工商银行",
  monzo: "Monzo",
  starling: "Starling Bank",
};
function profile(c) {
  const p = c.profile || {},
    selected = chosen.find((x) => x.id === c.id),
    isBank = !c.ref;
  const inactive = c.status === "closed" || c.id === "starryblu",
    risk = p.alert || selected?.risk || c.eligibility[0];
  const versions = (p.versions || [{}]).map((_, idx) => {
    const x = version(c, idx),
      saved = selected?.versions.find((v) => v.idx === idx);
    const fx = c.fx === 0 ? ["免额外货币兑换手续费", "bank"] : null;
    const extraFees = {
      open: c.open === 0 ? ["免费虚拟卡", "bank"] : null,
      fx,
      annual:
        c.id === "ccb"
          ? ["580 元，有效期内减免", "bank"]
          : c.id === "icbc"
            ? ["年度消费 5 笔或 5,000 元可免当年年费", "bank"]
            : null,
    };
    const image = picture(c, idx).split("/").pop();
    const links = { ...x.links, ...saved?.links };
    if (isBank)
      links.source =
        c.id === "icbc"
          ? "https://wap.icbc.com.cn/page/721853587217858565.html"
          : c.sources[0];
    const title =
      saved?.title ||
      x.title ||
      (c.type === "physical"
        ? "实体借记卡"
        : c.type === "credit"
          ? "数字信用卡"
          : "虚拟借记卡");
    return {
      ...saved,
      idx,
      title,
      image,
      origin: x.origin || bankArt[c.id],
      prefix: x.prefix || [""],
      country:
        x.country ||
        (isBank ? [c.region === "CN" ? "中国大陆" : "英国", "bank"] : [""]),
      network: x.network?.[0] ? x.network : ["未提供"],
      form: x.format || title,
      fees: isBank ? extraFees : x.fees,
      links,
      issuer: saved?.issuer || x.issuerNote || p.issuer || levels[c.id],
      cash: x.cash || [""],
      scenes: x.scenes || {},
      min: x.min || p.min || [""],
      notes: saved?.notes || (x.notice ? [["版本须知", x.notice]] : []),
      blocked: !!x.blocked,
    };
  });
  const a = p.review;
  const fixed = tips[c.id];
  const status = inactive
    ? "受限或暂停"
    : selected
      ? "身份证专题"
      : isBank
        ? "银行产品"
        : c.status === "passport"
          ? "护照记录"
          : "大陆资格待核实";
  return {
    ...selected,
    offer: selected?.offer || p.offer,
    id: c.id,
    ref: c.reference || versions[0].links.source,
    name: selected?.name || c.name.split("|")[0],
    risk,
    policy:
      selected?.policy ||
      versions[0].links.source ||
      versions[0].links.website ||
      c.reference,
    restricted: selected?.restricted || inactive || !!p.alert,
    date: p.latest || p.checked || "2026-12-18",
    kyc: p.kyc || {},
    kycText: selected?.kycText || risk,
    fund: p.fund || [],
    versions,
    notes:
      selected?.notes ||
      p.notes ||
      (isBank ? [c.notes[0]] : p.tip ? [p.tip] : []),
    changes: selected?.changes || p.updates || [],
    review:
      selected?.review ||
      (a
        ? {
            grade: a.grade || "?",
            checkedAt: a.checked,
            issuer: a.issuer,
            major: a.major,
            reg: a.register,
            negative: a.risks || [],
            sources: a.sources || [],
          }
        : null),
    shared:
      versions.length > 1 &&
      new Set(versions.map((v) => v.image)).size < versions.length,
    level: p.level || 0,
    identity: !!selected,
    bank: isBank,
    inactive,
    status,
    world: p.world,
    levels: p.levels,
    net: p.net,
    guide: fixed?.slice(1).map((s, i) => [i ? labels[i] : fixed[0], s]),
    hasSteps: !!c.ref && !inactive && c.status !== "unknown",
  };
}
export const allProducts = cards.map(profile);
export const idProducts = chosen.map((x) => {
  const c = allProducts.find((c) => c.id === x.id);
  return {
    ...c,
    open: x.open,
    spend: x.spend,
    versions: c.versions.filter((v) => !v.blocked),
  };
});
