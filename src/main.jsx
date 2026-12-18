import Identity from "./Identity";

import {
  Face,
  DirectoryTable,
  Quick,
  Picker,
  Grade,
  Profile,
  CrossRows,
  topics,
  Topic,
  rating,
} from "./Explorer";
import { version } from "./profile";
import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Globe,
  Scale,
  ChevronDown,
  Search,
  Layers,
  Bot,
  ShoppingCart,
  Plane,
  Wallet,
  SlidersHorizontal,
  Bookmark,
  Plus,
  ArrowRight,
  Check,
  X,
  ArrowUpRight,
  RotateCcw,
  Link,
  ArrowLeft,
  Info,
  Github,
  Copy,
  ChevronRight,
} from "lucide-react";
import { cards } from "./cards";
import { site } from "./config";
import { initial, match, sortBy, cost, toggle } from "./model";
import "./style.css";
import {
  Region,
  Risk,
  Finder,
  Basics,
  Channels,
  TutorialIndex,
  Showcase,
  summary,
} from "./Discover";
import { source, markets, validMaterials, indexFor } from "./discovery";
import { Play } from "lucide-react";
import "./discover.css";
import "./landing.css";

const params = new URLSearchParams(location.search);
const en = params.get("lang") === "en";
const pilotMode =
  !en &&
  (params.get("scope") === "identity" ||
    (params.get("quick") !== "1" &&
      cards.some((c) => c.id === params.get("card"))));
const t = (a, b) => (en ? b : a);
const lang = +en;
document.documentElement.lang = en ? "en" : "zh-CN";
const name = (c) =>
  c.name.includes("|")
    ? c.name.split("|")[lang]
    : c.name +
      (en || /card|卡$/i.test(c.name) || c.id === "bitget" ? "" : " 卡");
const regions = {
  CN: t("中国大陆", "Mainland China"),
  UK: t("英国", "UK"),
  EU: t("欧洲", "Europe"),
  US: t("美国", "US"),
  AP: t("亚太部分地区", "Selected APAC"),
  CHECK: t("地区待核实", "Check region"),
};
const badges = {
  lead: t("身份证线索 · 待确认", "ID reported · verify"),
  plus: t("身份证 + 其他材料", "ID + documents"),
  conflict: t("官方条款限制", "Terms restrict access"),
  closed: t("受限或停办", "Restricted / paused"),
  passport: t("护照线索", "Passport reported"),
  unknown: t("大陆资格未核实", "Mainland unverified"),
  other: t("认证要求待核", "Verify ID rules"),
};
const scopes = {
  identity: t("大陆身份证线索", "Mainland ID leads"),
  domestic: t("境内银行", "Local banks"),
  passport: t("护照线索", "Passport leads"),
  restricted: t("受限或停办", "Restrictions"),
  unknown: t("待核实", "Unverified"),
  global: t("国际版", "Global"),
  directory: t("原站收录", "Reference index"),
};
const types = {
  unverified: t("类别待核", "Unverified type"),
  credit: t("数字信用卡", "Digital credit"),
  debit: t("虚拟借记卡", "Virtual debit"),
  crypto: t("数字资产卡", "Crypto card"),
  physical: t("实体借记卡", "Physical debit"),
};
const scenes = {
  all: t("全部卡片", "All cards"),
  ai: t("AI 订阅", "AI subscriptions"),
  daily: t("日常消费", "Everyday"),
  travel: t("海外旅行", "Travel"),
  wallet: t("数字钱包", "Wallets"),
};
const icons = {
  all: Layers,
  ai: Bot,
  daily: ShoppingCart,
  travel: Plane,
  wallet: Wallet,
};
const fees = {
  open: t("开卡费", "Issuance"),
  monthly: t("月费", "Monthly"),
  fx: t("外汇费", "FX fee"),
};
const unknown = t("待核实", "Unverified");
function format(c, k) {
  const v = c[k];
  if (!en && v === "需首充") return "需首充";
  if (en && typeof v === "string" && v !== "annual")
    return (
      { 需首充: "Fund first", 需保证金: "Deposit", 首卡免费: "First free" }[
        v
      ] || v
    );
  if (
    k === "fx" &&
    v == null &&
    c.indicative &&
    !["wise", "crypto", "revolut"].includes(c.id)
  )
    return c.indicative;
  if (v === "annual") return t("按年计", "Annual");
  if (k === "fx")
    return v != null
      ? v + "%"
      : {
          wise: t("实时计费", "Variable"),
          revolut: t("分档计费", "Tiered"),
          crypto: "0.2–2%",
        }[c.id] || unknown;
  if (v === 0) return t("免费", "Free");
  return v ?? unknown;
}
const text = (c, key) => c[key][lang];
const find = (id) => cards.find((c) => c.id === id);
const controls = {
  shape: [
    t("卡片形态", "Format"),
    { 虚拟卡: t("虚拟卡", "Virtual"), 实体卡: t("实体卡", "Physical") },
  ],
  family: [
    t("产品分类", "Family"),
    { crypto: t("U 卡", "Crypto"), bank: t("银行 / 钱包卡", "Bank / wallet") },
  ],
  custody: [
    t("托管方式", "Custody"),
    {
      self: t("自托管", "Self custody"),
      custodial: t("平台托管", "Custodial"),
    },
  ],
  grade: [
    t("原站评级", "Rating"),
    Object.fromEntries(
      Object.entries(rating).map(([k, v]) => [k, k + " · " + v]),
    ),
  ],
  region: [t("发卡地区", "Market"), regions],
  network: [
    t("卡组织", "Network"),
    { Visa: "Visa", Mastercard: "Mastercard", UnionPay: t("银联", "UnionPay") },
  ],
  type: [t("卡类型", "Card type"), types],
  document: [
    t("证件线索", "Document"),
    { id: t("身份证", "ID card"), passport: t("护照", "Passport") },
  ],
  service: [
    t("支付平台", "Wallet"),
    {
      "Apple Pay": "Apple Pay",
      "Google Pay": "Google Pay",
      Alipay: t("支付宝", "Alipay"),
      "WeChat Pay": t("微信支付", "WeChat Pay"),
      PayPal: "PayPal",
      ChatGPT: "ChatGPT",
      Claude: "Claude",
      OnlyFans: "OnlyFans",
      Netflix: "Netflix",
      Spotify: "Spotify",
      "美区 Apple ID": "Apple ID US",
      "新加坡区 Apple ID": "Apple ID SG",
      "Telegram 会员": "Telegram Premium",
    },
  ],
};
const nav = {
  home: t("卡库", "Cards"),
  rank: t("费用排行", "FX ranking"),
  guide: t("新手指南", "Guide"),
};
function read() {
  const p = new URLSearchParams(location.search),
    f = { ...initial };
  for (let [k, v] of p)
    if (Object.hasOwn(initial, k)) {
      if (k === "materials") f[k] = validMaterials(v);
      else if (k === "market" && Object.hasOwn(markets, v)) f[k] = v;
      else if (typeof f[k] === "boolean") f[k] = v === "1";
      else if (
        k === "q" ||
        Object.hasOwn(
          {
            scope: scopes,
            scene: scenes,
            sort: {
              rank: 1,
              latest: 1,
              grade: 1,
              rebate: 1,
              default: 1,
              name: 1,
              open: 1,
              fx: 1,
            },
          }[k] ||
            controls[k]?.[1] ||
            {},
          v,
        )
      )
        f[k] = v;
    }
  return {
    f,
    page: Object.hasOwn(nav, p.get("page")) ? p.get("page") : "home",
    detail: find(p.get("card")),
  };
}
function useSavedList(key) {
  const [list, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("atlas:" + key) || "[]")
        .filter(find)
        .slice(0, key === "compare" ? 4 : cards.length);
    } catch {
      return [];
    }
  });
  return [
    list,
    (l) => {
      set(l);
      try {
        localStorage.setItem("atlas:" + key, JSON.stringify(l));
      } catch {}
    },
  ];
}
function Select({ value, onChange, options, label, placeholder }) {
  return (
    <label className="select">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {Object.entries(options).map(([v, k]) => (
          <option key={v} value={v}>
            {k}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}
function Metrics({ c }) {
  return (
    <div className="metrics">
      {Object.keys(fees).map((k) => (
        <div key={k}>
          {fees[k]}
          <b>{format(c, k)}</b>
        </div>
      ))}
    </div>
  );
}
const cardLabel = t("查看详情", "Details");
function CompareButton({ c, ctx }) {
  const active = ctx.compare.includes(c.id);
  return (
    <button
      className={active ? "accent" : ""}
      onClick={() => ctx.add(c.id)}
      aria-pressed={active}
    >
      {active ? <Check /> : <Plus />}
      {active ? t("已加入对比", "Added") : t("加入对比", "Compare")}
    </button>
  );
}
function Tile({ c, ctx }) {
  const marked = ctx.saved.includes(c.id);
  return (
    <article>
      <div className="row start">
        <button className="identity" onClick={() => ctx.open(c)}>
          <Face c={c} />
          <span>
            <b>{name(c)}</b>
            <small>
              {c.network || unknown}{" "}
              {c.grade && c.grade !== "?" && <Grade c={c} />}
            </small>
            <small className={"badge " + c.status}>
              {badges[c.status] || regions[c.region]}
            </small>
          </span>
        </button>
        <button
          className={"save " + (marked ? "accent" : "")}
          aria-pressed={marked}
          aria-label={t("收藏 ", "Save ") + name(c)}
          onClick={() => ctx.setSaved(toggle(ctx.saved, c.id))}
        >
          <Bookmark fill={marked ? "currentColor" : "none"} />
        </button>
      </div>
      <Metrics c={c} />
      <Quick c={c} />
      <div className="row actions">
        <CompareButton c={c} ctx={ctx} />
        <button className="accent" onClick={() => ctx.open(c)}>
          {cardLabel}
          <ArrowRight />
        </button>
      </div>
    </article>
  );
}
function Modal({ title, close, children, wide }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={wide ? "wide" : ""}
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="pad">
        <div className="row">
          <h2>{title}</h2>
          <button aria-label={t("关闭", "Close")} onClick={close}>
            <X />
          </button>
        </div>
        {children}
        <output className="copyStatus" />
      </div>
    </dialog>
  );
}
function Spend({ amount, setAmount }) {
  return (
    <div className="row spend">
      <label>
        {t("每月外币消费（折合美元）", "Monthly foreign spend (USD)")}
        <input
          type="number"
          min="0"
          max="1000000"
          value={amount}
          onChange={(e) =>
            setAmount(
              e.target.value === ""
                ? ""
                : Math.max(0, Math.min(1000000, +e.target.value)),
            )
          }
        />
      </label>
      <div className="row">
        {[20, 500, 2000].map((n) => (
          <button
            key={n}
            className={+amount === n ? "solid" : ""}
            onClick={() => setAmount(n)}
          >
            ${n}
          </button>
        ))}
      </div>
    </div>
  );
}
const disclosure = t(
  "仅估算外汇附加费。假定每笔都需要换汇，不含汇差、开卡、入金、资产转换或其他费用。",
  "FX surcharge only. Assumes every purchase needs conversion. Excludes spreads, issuance, loading, asset conversion and other costs.",
);
const aiNote = t(
  "订阅候选，未逐卡实测。付款前请确认服务可用地区、发卡地和自动续费条件。",
  "Candidates only, not tested. Verify service location, issuing country and recurring billing.",
);
const risk = t(
  "配图来自 CardWiki 与银行官网。资料来自公开说明，实际资格、费率和商户受理情况以发卡方及商户为准。",
  "Images from CardWiki and banks. Verify eligibility, fees and merchant acceptance with providers.",
);
function Out({ href, children }) {
  return (
    <a target="_blank" rel="noopener noreferrer" href={href}>
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}
function Detail({ c, ctx }) {
  const [fee, set] = useState(c.fx ?? "");
  const index = ctx.indices[c.id] || 0,
    setIndex = (i) => {
      ctx.pick(c.id, i);
      set(c.fx ?? "");
    },
    selected = version(c, index);
  const partner =
    !["conflict", "closed"].includes(c.status) &&
    !selected.blocked &&
    (!c.ref || site.partners[c.id]?.approved === true) &&
    site.partners[c.id];
  return (
    <Modal title={name(c)} close={ctx.close}>
      <div className="identity intro">
        <Face key={index} c={c} index={index} />
        <span>
          <b>
            {selected.title && selected.title !== "标准"
              ? selected.title
              : regions[c.region]}
          </b>
          {selected.format || types[c.type]} ·{" "}
          {selected.network?.[0] || unknown}
        </span>
      </div>
      {
        <a className="solid" href={"?card=" + c.id + "&version=" + index}>
          {t("查看卡面及完整版本详情", "Full details · 中文")} <ArrowRight />
        </a>
      }
      {!c.ref && <Metrics c={c} />}
      <h3>
        {t("申请条件", "Eligibility")}{" "}
        {c.ref && (
          <span className={"badge " + c.status}> · {badges[c.status]}</span>
        )}
      </h3>
      <p>{text(c, "eligibility")}</p>
      <Profile {...{ c, index, setIndex }} />
      <h3>{t("费用与使用", "Costs and use")}</h3>
      <p>{text(c, "notes")}</p>
      {c.uses.includes("ai") && <p>{aiNote}</p>}
      {
        <details className="steps">
          <summary>{t("申请前核对清单", "Application checklist")}</summary>
          <ol>
            <li>{text(c, "eligibility")}</li>
            <li>
              {c.type === "physical"
                ? t(
                    "请在网点确认可办理的卡组织、币种和取现限额。",
                    "Confirm network, currencies and ATM limits at a branch.",
                  )
                : t(
                    "在官方渠道核对卡种、费用与身份材料，再由本人完成验证。",
                    "Check card tier, fees and ID requirements, then complete verification through the provider.",
                  )}
            </li>
            <li>
              {t(
                "核对交易限额、账单地址和安全验证方式。开启交易提醒，先测试一笔小额付款。",
                "Confirm limits, billing address and security settings. Enable alerts and test a small payment.",
              )}
            </li>
          </ol>
          {c.tutorial && (
            <Out href={c.tutorial}>
              {t("查看图文或视频教程", "View tutorial")}
            </Out>
          )}
        </details>
      }
      <section className="calc">
        <h3>{t("外汇费试算", "FX calculator")}</h3>
        <Spend {...ctx} />
        <div className="row">
          <label>
            {t("费率 (%)", "Rate (%)")}
            <input
              aria-label={t("费率", "Rate")}
              type="number"
              step=".01"
              min="0"
              max="100"
              placeholder={t("输入费率", "Rate")}
              value={fee}
              onChange={(e) =>
                set(
                  e.target.value === ""
                    ? ""
                    : Math.min(100, Math.max(0, +e.target.value)),
                )
              }
            />
          </label>
          <b>
            {t("每月约 ", "Est. monthly ")}
            {fee === "" || ctx.amount === ""
              ? "—"
              : "$" + cost(ctx.amount, fee).toFixed(2)}
          </b>
        </div>
        <small>{disclosure}</small>
      </section>
      <div className="sources">
        {c.sources.map((s, i) => (
          <Out key={s} href={s}>
            {s === c.reference
              ? t("CardWiki 资料", "CardWiki source")
              : i
                ? t("补充资料", "More info")
                : t("查看官方说明", "Official terms")}
          </Out>
        ))}
      </div>
      {partner && (
        <section className="calc">
          <p>
            {t(
              "推广链接 · 通过此入口申请，本站可能获得佣金。",
              "Sponsored · We may earn a commission.",
            )}
          </p>
          <div className="row">
            {partner.code && (
              <button onClick={() => ctx.copy(partner.code)}>
                {partner.code}
                <Copy />
              </button>
            )}
            <a
              className="solid"
              target="_blank"
              rel="noopener sponsored noreferrer"
              href={partner.url}
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("atlas:referral", { detail: { id: c.id } }),
                )
              }
            >
              {t("前往合作方", "Visit partner")}
              <ArrowUpRight />
            </a>
          </div>
        </section>
      )}
      <small>
        {site.checked} · {risk}
      </small>
      <div className="row actions">
        <CompareButton ctx={ctx} c={c} />
        <button onClick={() => ctx.copy(location.href)}>
          <Link />
          {t("复制链接", "Copy link")}
        </button>
      </div>
    </Modal>
  );
}
function Compare({ ctx }) {
  const chosen = ctx.compare.map(find);
  const [onlyDiff, toggleDiff] = useState(false);
  return (
    <Modal
      wide
      title={t("卡片对比", "Compare cards") + " " + chosen.length + "/4"}
      close={ctx.close}
    >
      <div className="row chooser">
        <Select
          label={t("添加卡片", "Add a card")}
          placeholder={
            chosen.length < 4
              ? t("＋ 选择卡片", "＋ Add a card")
              : t("最多四张", "Limit reached")
          }
          options={
            chosen.length === 4
              ? {}
              : Object.fromEntries(
                  cards
                    .filter((c) => !chosen.includes(c))
                    .map((c) => [c.id, name(c)]),
                )
          }
          value=""
          onChange={ctx.add}
        />
        {chosen.length > 0 && (
          <button onClick={() => ctx.setCompare([])}>
            {t("清空", "Clear")}
          </button>
        )}
      </div>
      {chosen.length === 0 ? (
        <p>
          {t(
            "选择两到四张卡，并排查看申请条件和费用。",
            "Pick two to four cards to see costs and eligibility side by side.",
          )}
        </p>
      ) : (
        <>
          <Spend {...ctx} />
          <label className="difference">
            <input
              type="checkbox"
              checked={onlyDiff}
              onChange={(e) => toggleDiff(e.target.checked)}
            />
            {t("仅显示不同项", "Differences only")}
          </label>
          <div className="overflow compareTable">
            <table>
              <thead>
                <tr>
                  <th>{t("卡片", "Card")}</th>
                  {chosen.map((c) => (
                    <th key={c.id}>
                      <Face c={c} index={ctx.indices[c.id] || 0} />
                      <Picker
                        c={c}
                        index={ctx.indices[c.id] || 0}
                        setIndex={(i) => ctx.pick(c.id, i)}
                      />
                      <div className="row">
                        <button onClick={() => ctx.open(c)}>{name(c)}</button>
                        <button
                          aria-label={t("移除", "Remove") + name(c)}
                          onClick={() => ctx.add(c.id)}
                        >
                          <X />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  [controls.region[0], (c) => regions[c.region]],

                  [controls.type[0], (c) => types[c.type]],
                  ...Object.entries(fees).map(([k, v]) => [
                    t("产品 · ", "Product · ") + v,
                    (c) => format(c, k),
                  ]),
                  [
                    t("每月外汇费", "Est. monthly FX"),
                    (c) =>
                      c.fx == null || ctx.amount === ""
                        ? "—"
                        : "$" + cost(ctx.amount, c.fx).toFixed(2),
                  ],
                  [t("申请条件", "Eligibility"), (c) => text(c, "eligibility")],
                  [t("注意事项", "Notes"), (c) => text(c, "notes")],
                ]
                  .filter(
                    ([, fn]) => !onlyDiff || new Set(chosen.map(fn)).size > 1,
                  )
                  .map(([label, fn]) => (
                    <tr key={label}>
                      <th>{label}</th>
                      {chosen.map((c) => (
                        <td key={c.id}>{fn(c)}</td>
                      ))}
                    </tr>
                  ))}
                <CrossRows
                  chosen={chosen}
                  indices={ctx.indices}
                  onlyDiff={onlyDiff}
                />
              </tbody>
            </table>
          </div>
          <small>{disclosure}</small>
        </>
      )}
    </Modal>
  );
}
function Ranking({ ctx }) {
  const sorted = cards.filter((c) => c.fx != null).sort(sortBy("fx"));
  return (
    <section className="panel">
      <h1>{t("外汇费用排行", "FX fee ranking")}</h1>
      <p>{disclosure}</p>
      <Spend {...ctx} />
      <div className="overflow">
        <table>
          <thead>
            <tr>
              <th>{t("卡片", "Card")}</th>
              <th>{controls.region[0]}</th>
              <th>{fees.fx}</th>
              <th>{t("每月费用", "Per month")}</th>
              <th>{t("全年费用", "Per year")}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => (
              <tr key={c.id}>
                <td>
                  <button onClick={() => ctx.open(c)}>
                    <Face c={c} />
                    {name(c)}
                    <ChevronRight />
                  </button>
                </td>
                <td>{regions[c.region]}</td>
                <td>{format(c, "fx")}</td>
                {[1, 12].map((m) => (
                  <td key={m}>
                    {ctx.amount === ""
                      ? "—"
                      : "$" + (cost(ctx.amount, c.fx) * m).toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        {t(
          "以下产品按区间、实时汇率计费或资料不足，未参与固定费率排名。点开后可输入自己的费率。",
          "Variable or unverified fees are unranked. Open a card to enter your own rate.",
        )}
      </p>
      <div className="sources">
        {cards
          .filter((c) => c.fx == null && (!c.ref || c.region !== "CHECK"))
          .map((c) => (
            <button key={c.id} onClick={() => ctx.open(c)}>
              {name(c)}
              <ChevronRight />
            </button>
          ))}
      </div>
    </section>
  );
}
const lessons = [
  [
    "先看发卡地区，再看证件",
    "Start with residency",
    "进入「筛选」选择发卡地区。中国大陆产品可查看建行、工行和中行的条件。海外卡可能要求当地居住证明和税务信息，持护照不代表符合资格。只在机构官方渠道提交本人真实资料。",
    "Filter by market. Overseas accounts may require local residency and tax information. A passport alone may not qualify. Submit accurate information only through official channels.",
  ],
  [
    "订阅 ChatGPT 或 Claude 前核对什么？",
    "Before subscribing to AI services",
    "先核对服务在你所在地是否开放，再确认发卡地区受支持。检查是否允许线上交易、周期扣款和 3D 验证。ChatGPT 订阅与 API 充值规则不同，OpenAI 不接受预付卡购买 API 点数。",
    "Check service and issuer availability, online purchases, recurring charges and 3D Secure. OpenAI API credits do not accept prepaid cards. Subscription rules differ.",
  ],
  [
    "开卡免费，每月还要花多少？",
    "What does “free” include?",
    "把开卡费、固定费用、外汇费、充值和转换费分开。每月需要换汇 500 美元，外汇费率为 2%，单这一项每月就是 10 美元。打开卡片试算，也可以把候选项加入对比。",
    "Separate issuance, recurring, FX, funding and conversion fees. $500 converted monthly at 2% costs $10 in FX fees alone. Use the calculator or add cards to compare.",
  ],
  [
    "怎样核对钱包和商户？",
    "Wallets and merchants",
    "搜索 Apple Pay、Google Pay、支付宝或微信支付，查看公开资料提及的卡片。绑定成功与商户扣款是两次不同的验证。先确认账单地址，在服务可用地区小额测试，并保留订单。",
    "Search for a wallet and read the listed conditions. Linking a wallet and authorizing a payment are separate checks. Verify your billing address and retain receipts.",
  ],
  [
    "付款失败或遇到风险怎么办？",
    "Declines and safety",
    "先停下重复扣款，检查限额、余额和银行通知。发生异常先冻结卡片，再从官方 App 联系客服。不要转交验证码、卡号、安全码或助记词。数字资产还有价格、托管与地区限制风险。",
    "Stop retries. Check limits, balance and bank alerts. Freeze the card on suspicious activity and use official support. Never share security codes, card details or recovery phrases. Digital assets carry price, custody and regional risks.",
  ],
  [
    "资料、隐私与推广说明",
    "Sources, privacy and referrals",
    "卡面来自 CardWiki 及银行官网，同一产品可能共用配图。各卡资料链接在详情页，未核实项目不参与费用排名。收藏和对比保存在当前浏览器。推广入口会单独标注，佣金不影响费率排名。纠错请仅提交公开来源。",
    "Products can share images. Open details for official sources. Saved cards and comparisons stay in this browser. Sponsored links are marked and never influence fee ranking. Send only public information when reporting errors.",
  ],
];
function Guide() {
  return (
    <section className="panel">
      <h1>{nav.guide}</h1>
      <p>
        {t(
          "先看申请条件和卡片版本，再核对费用。原站实测与本站用户反馈分开记录。",
          "Check eligibility, version and costs. Source reports and community feedback are separate.",
        )}
      </p>
      <Basics />
      <h2 id="tutorials">{t("开卡图文与视频索引", "Tutorial index")}</h2>
      <TutorialIndex />
      {topics.map(([Icon, a, b], i) => (
        <details key={a}>
          <summary>{t(a, b)}</summary>
          <Topic topic={i} />
        </details>
      ))}
      {lessons.map(([a, b, c, d], i) => (
        <details key={a} open={i === 0}>
          <summary>{t(a, b)}</summary>
          <p>{t(c, d)}</p>
          {i === 1 && (
            <Out href="https://help.openai.com/en/articles/7232916-why-was-my-credit-card-declined">
              {t("OpenAI 付款帮助", "OpenAI billing help")}
            </Out>
          )}
        </details>
      ))}
    </section>
  );
}
function App() {
  const [{ f, page, detail }, set] = useState(read);
  const [limit, setLimit] = useState(24);
  const [table, setTable] = useState(params.get("view") === "table"),
    [topic, setTopic] = useState(null);
  const [indices, saveIndices] = useState(() => {
    try {
      const entries = Object.entries(
        JSON.parse(localStorage.getItem("atlas:versions") || "{}"),
      ).filter(
        ([id, i]) => Number.isInteger(i) && find(id)?.profile?.versions[i],
      );
      const v = Object.fromEntries(entries),
        n = Number(new URLSearchParams(location.search).get("version"));
      if (detail?.profile?.versions[n] && Number.isInteger(n)) v[detail.id] = n;
      return v;
    } catch {
      return {};
    }
  });
  function pick(id, i) {
    const next = { ...indices, [id]: i };
    saveIndices(next);
    try {
      localStorage.setItem("atlas:versions", JSON.stringify(next));
    } catch {}
    if (detail) {
      const u = new URL(location.href);
      u.searchParams.set("version", i);
      history.replaceState({}, "", u);
    }
  }
  useEffect(() => setLimit(24), [f]);
  const [filters, show] = useState(
      () =>
        Object.keys(controls).some(
          (k) => f[k] && !(f.materials && k === "service"),
        ) ||
        f.onlySaved ||
        f.free ||
        f.tested,
    ),
    [modal, pop] = useState(false),
    [amount, setAmount] = useState(500),
    [saved, setSaved] = useSavedList("saved"),
    [compare, setCompare] = useSavedList("compare"),
    [msg, tell] = useState("");
  const timer = useRef();
  function toast(s) {
    tell(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => tell(""), 2200);
  }
  function update(patch, push = false) {
    const newState = { page, f, detail, ...patch },
      p = new URLSearchParams();
    if (en) p.set("lang", "en");
    if (table) p.set("view", "table");
    if (
      newState.page === "guide" &&
      page === "guide" &&
      new URLSearchParams(location.search).has("media")
    )
      p.set("media", new URLSearchParams(location.search).get("media"));
    if (newState.detail && !en) p.set("quick", "1");
    if (newState.page !== "home") p.set("page", newState.page);
    for (let [k, v] of Object.entries(newState.f))
      if (v !== initial[k]) p.set(k, v === true ? "1" : v);
    if (newState.detail) {
      p.set("card", newState.detail.id);
      if (indices[newState.detail.id])
        p.set("version", indices[newState.detail.id]);
    }
    history[push ? "pushState" : "replaceState"](
      {},
      "",
      location.pathname + (p.size ? "?" + p : ""),
    );
    set(newState);
  }
  function change(p) {
    update({ f: { ...f, ...p } });
    if ("market" in p && f.market && f.market !== "cn" && !p.market) jump();
  }
  function visit(k) {
    pop(false);
    update({ page: k, detail: null }, true);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const back = () => {
      setTable(new URLSearchParams(location.search).get("view") === "table");
      const next = read(),
        ix = Number(new URLSearchParams(location.search).get("version"));
      if (next.detail?.profile?.versions[ix] && Number.isInteger(ix))
        saveIndices((old) => ({ ...old, [next.detail.id]: ix }));
      set(next);
      pop(false);
    };
    const key = (e) => {
      if (
        e.key === "/" &&
        !document.querySelector("dialog[open]") &&
        !["INPUT", "SELECT"].includes(e.target.tagName)
      ) {
        e.preventDefault();
        document.querySelector("#search")?.focus();
      }
    };
    addEventListener("popstate", back);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("popstate", back);
      removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    document.title =
      (detail
        ? name(detail)
        : page === "home"
          ? t("虚拟卡探索指南", "Explore virtual cards")
          : nav[page]) +
      " · " +
      site.brand;
  }, [detail, page]);
  function jump() {
    requestAnimationFrame(() =>
      document
        .getElementById("ranking")
        ?.scrollIntoView({ behavior: "smooth" }),
    );
  }
  function quick(c) {
    update({ detail: c }, true);
  }
  const ctx = {
    indices,
    pick,
    saved,
    setSaved,
    compare,
    setCompare,
    amount,
    setAmount,
    open: (c, j) => {
      if (!en) {
        const u = new URL(location.href);
        u.searchParams.delete("quick");
        u.searchParams.set("card", c.id);
        const i = indexFor(c, f);
        u.searchParams.set("version", j ?? (i >= 0 ? i : (indices[c.id] ?? 0)));
        location.assign(u);
        return;
      }
      if (Number.isInteger(j)) pick(c.id, j);

      pop(false);
      update({ detail: c }, true);
    },
    close: () => {
      pop(false);
      if (detail) update({ detail: null });
    },
    add: (id) => {
      if (compare.length >= 4 && !compare.includes(id)) {
        pop(true);
        return;
      }
      setCompare(toggle(compare, id));
    },
    copy: async (s) => {
      try {
        await navigator.clipboard.writeText(s);
        const el = document.querySelector("dialog .copyStatus");
        if (el) {
          el.innerText = t("已复制", "Copied");
          setTimeout(() => (el.innerText = ""), 1500);
        } else toast(t("已复制", "Copied"));
      } catch {
        prompt(t("请手动复制", "Copy manually"), s);
      }
    },
  };
  const results = cards
    .filter((c) => match(c, f, saved))
    .sort(
      f.market && f.sort === "default"
        ? (a, b) =>
            markets[f.market].cards.indexOf(a.ref) -
            markets[f.market].cards.indexOf(b.ref)
        : sortBy(f.sort),
    );
  const active = [
    ...Object.keys(controls),
    "tested",
    "free",
    "onlySaved",
  ].filter((k) => f[k]).length;
  const reset = () => change(initial);
  useEffect(() => {
    if (location.hash === "#tutorials" && page === "guide")
      document.getElementById("tutorials")?.scrollIntoView();
    else if (
      page === "home" &&
      (f.market || f.materials || table || f.q || f.scope || f.service) &&
      !detail
    )
      document.getElementById("ranking")?.scrollIntoView();
  }, [page]);
  return (
    <>
      <header>
        <div className="wrap row">
          <button
            className="logo"
            onClick={() => {
              update({ page: "home", detail: null, f: initial }, true);
              show(false);
            }}
          >
            <img src="./mark.svg" alt="" />
            <span>
              {site.brand}
              <small>{t("卡片指南", "Card guide")}</small>
            </span>
          </button>
          <nav>
            {Object.entries(nav)
              .filter(([k]) => k !== "rank")
              .map(([k, label]) => (
                <button
                  key={k}
                  aria-current={page === k ? "page" : undefined}
                  onClick={() => {
                    if (page === "home" && k === "home") jump();
                    else visit(k);
                  }}
                >
                  {label}
                </button>
              ))}
            <Risk more={() => setTopic(3)} />
          </nav>
          <Region
            market={f.market}
            choose={(market) => {
              show(false);
              update({ page: "home", f: { ...initial, market } }, true);
              jump();
            }}
          />
          <a
            className="at-video"
            target="_blank"
            rel="noopener noreferrer"
            href={source.youtube}
            title={t("前往原作者 YouTube 频道", "Rinfinity on YouTube")}
          >
            <Play />
            {t("开卡教程", "Videos")}
          </a>
        </div>
      </header>
      {page === "home" && (
        <>
          <Finder
            f={f}
            submit={(materials, service) => {
              show(false);
              update(
                {
                  f: {
                    ...initial,
                    market: f.market || "cn",
                    materials,
                    service,
                  },
                },
                true,
              );
              jump();
            }}
          />
          <Basics home />
        </>
      )}
      <main className="wrap">
        {page === "home" ? (
          <>
            {(!f.market || f.market === "cn") && (
              <Showcase open={ctx.open} quick={quick} />
            )}
            <section id="ranking">
              <div className="at-rankrow">
                <h2>{t("全部卡片排行", "Card rankings")}</h2>
                <div className="at-rank-tools">
                  <button onClick={() => visit("rank")}>{nav.rank}</button>
                  <button className="solid" onClick={() => pop(true)}>
                    <Scale />
                    {t("对比", "Compare")} ({compare.length})
                  </button>
                </div>
                <form
                  role="search"
                  className="at-search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    jump();
                  }}
                >
                  <Search />
                  <input
                    id="search"
                    type="search"
                    value={f.q}
                    onChange={(e) => change({ q: e.target.value })}
                    aria-label={t("搜索卡片", "Search cards")}
                    placeholder={t(
                      "搜索卡名、卡段或支付平台   /",
                      "Search cards or BIN   /",
                    )}
                  />
                </form>
              </div>
              <div className="at-rank-choices">
                <div className="at-choices">
                  <button
                    aria-pressed={
                      !f.market && !f.tested && !f.document && !f.scope
                    }
                    onClick={() => {
                      reset();
                      show(false);
                    }}
                  >
                    {t("全部", "All")} {cards.length}
                  </button>
                  <button
                    aria-pressed={
                      f.market === "cn" && !f.materials && !f.document
                    }
                    onClick={() => change({ ...initial, market: "cn" })}
                  >
                    {t("大陆资料", "Mainland")} {markets.cn.cards.length}
                  </button>
                  <button
                    aria-pressed={
                      f.materials === "idCard" || f.document === "id"
                    }
                    onClick={() =>
                      change({ ...initial, market: "cn", document: "id" })
                    }
                  >
                    {t("身份证记录", "ID records")}
                  </button>
                  <button
                    aria-pressed={f.tested}
                    onClick={() =>
                      change({ ...initial, tested: true, sort: "rank" })
                    }
                  >
                    {t("原站实测", "Tested")}
                  </button>
                </div>
                {["shape", "family"].map((k) => (
                  <div key={k} className="at-choices">
                    {Object.entries({
                      "":
                        k === "shape"
                          ? t("不限", "All formats")
                          : t("全部类型", "All types"),
                      ...controls[k][1],
                    }).map(([v, label]) => (
                      <button
                        key={v}
                        aria-pressed={f[k] === v}
                        onClick={() => change({ [k]: v })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ))}
                <button className="accent" onClick={() => setTopic(5)}>
                  {t("评级怎么算", "Ratings")} ›
                </button>
              </div>
              {(f.market || f.materials || f.service) && (
                <div className="at-current">
                  {f.market && (
                    <button
                      onClick={() => change({ market: "", materials: "" })}
                    >
                      {en ? markets[f.market].en : markets[f.market].name} <X />
                    </button>
                  )}
                  {f.materials && (
                    <button onClick={() => change({ materials: "" })}>
                      {summary(f.materials.split(","))} <X />
                    </button>
                  )}
                  {f.service && (
                    <button onClick={() => change({ service: "" })}>
                      {{ Alipay: "支付宝", "WeChat Pay": "微信支付" }[
                        f.service
                      ] || f.service}{" "}
                      <X />
                    </button>
                  )}
                  <button onClick={reset}>{t("清除条件", "Reset")}</button>
                  <small>
                    {t(
                      "按原站收录记录匹配，含有地区限制的历史资料。请查阅详情中的最新限制。",
                      "Reference data only. Check restrictions before applying.",
                    )}
                  </small>
                </div>
              )}
            </section>
            <section className="row tabs">
              <div className="scenes">
                {Object.entries(scenes).map(([k, label]) => {
                  const Icon = icons[k];
                  return (
                    <button
                      key={k}
                      className={f.scene === k ? "solid" : ""}
                      aria-pressed={f.scene === k}
                      onClick={() => change({ scene: k })}
                    >
                      <Icon />
                      {label}
                    </button>
                  );
                })}
              </div>
              <button
                className={active || filters ? "accent" : ""}
                onClick={() => show(!filters)}
                aria-expanded={filters}
              >
                <SlidersHorizontal />
                {t("筛选", "Filter")}
                {active || ""}
              </button>
            </section>
            <div className="scopebar">
              {[["", t("不限证件", "All")], ...Object.entries(scopes)].map(
                ([value, title]) => (
                  <button
                    key={value}
                    aria-pressed={
                      f.scope === value && !f.materials && !f.market
                    }
                    onClick={() =>
                      !en && value === "identity"
                        ? location.assign("?scope=identity")
                        : change({ ...initial, scope: value })
                    }
                  >
                    {title}
                    <span>
                      {
                        cards.filter((c) =>
                          match(c, { ...initial, scope: value }, []),
                        ).length
                      }
                    </span>
                  </button>
                ),
              )}
            </div>
            {f.scope === "global" && (
              <p className="hint">
                {t(
                  "仅表示收录了国际版。展开详情的国际版分档表查看独立费用和受理记录。",
                  "Open the international plans section of each record for separate market fees.",
                )}
              </p>
            )}
            {f.scope === "identity" && (
              <p className="hint">
                <Info />
                {t(
                  "原站身份证筛选共 8 项。6 项有官方限制，另有 1 项待确认及 1 项邮箱注册记录。均不代表仅凭身份证可以开卡。",
                  "8 listings: one unconfirmed, one email-only report and six restricted. None guarantee approval.",
                )}
              </p>
            )}
            {filters && (
              <section className="filter">
                {Object.entries(controls).map(([k, [label, options]]) => (
                  <Select
                    key={k}
                    label={label}
                    options={options}
                    placeholder={label}
                    value={f[k]}
                    onChange={(v) => change({ [k]: v })}
                  />
                ))}
                {[
                  ["tested", t("原站首页实测", "Featured tests")],
                  ["free", t("免开卡费", "Free issuance")],
                  ["onlySaved", t("只看收藏", "Saved only")],
                ].map(([k, v]) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={f[k]}
                      onChange={() => change({ [k]: !f[k] })}
                    />
                    {v}
                  </label>
                ))}
                <button onClick={reset}>
                  <RotateCcw />
                  {t("重置", "Reset")}
                </button>
              </section>
            )}
            {(f.service || f.document) && (
              <p className="hint" style={{ marginTop: 14 }}>
                <Info />
                {t(
                  "含第三方资料，未逐卡实测。证件要求因市场而异，还需确认实际居住地和账户资格。",
                  "Listed in public materials only. Verify your market, residence and account eligibility.",
                )}
              </p>
            )}
            <div className="row results">
              <h2 aria-live="polite">
                {f.onlySaved
                  ? t("我的收藏", "Saved")
                  : f.q
                    ? t("搜索结果", "Results")
                    : f.market || f.service || f.materials
                      ? t("匹配结果", "Matches")
                      : scopes[f.scope] || scenes[f.scene]}{" "}
                <span>{results.length}</span>
              </h2>
              <div className="switcher">
                <button
                  onClick={() => {
                    const url = new URL(location.href);
                    if (table) url.searchParams.delete("view");
                    else url.searchParams.set("view", "table");
                    history.replaceState({}, "", url);
                    setTable(!table);
                  }}
                  aria-pressed={table}
                >
                  {table ? t("卡片视图", "Cards") : t("版本对比表", "Table")}
                </button>
                <Select
                  label={t("排序", "Sort")}
                  options={{
                    default: t("默认排序", "Default"),
                    rank: t("原站排名", "Reference rank"),
                    latest: t("最近更新", "Latest"),
                    grade: t("合规评级", "Source grade"),
                    rebate: t("返现上限从高到低", "Highest reward rate"),
                    fx: t("外汇费从低到高", "Lowest FX fee"),
                    open: t("开卡费从低到高", "Lowest issuance"),
                    name: t("名称排序", "Name"),
                  }}
                  value={f.sort}
                  onChange={(v) => change({ sort: v })}
                />
              </div>
            </div>
            {(f.scene === "ai" || /claude|chatgpt/i.test(f.q)) && (
              <p className="hint">
                <Info />
                {aiNote}
              </p>
            )}
            {f.sort === "rebate" && (
              <p className="hint">
                {t(
                  "按公开档位的最高标称比例排序。另核对消费上限、会员门槛与奖励类型。",
                  "Headline reward rates, excluding caps and membership conditions.",
                )}
              </p>
            )}
            {table && results.length > 0 ? (
              <>
                <p className="table-note">
                  {results.length} {t("款产品", "products")} ·{" "}
                  {results.reduce((n, c) => n + (c.variants?.length || 1), 0)}{" "}
                  {t(
                    "个版本，点击卡名查看详情。横向滑动查看全部费用及卡段。",
                    "versions. Click a card for details. Scroll for more fields.",
                  )}
                </p>
                <DirectoryTable results={results} open={ctx.open} />
              </>
            ) : (
              <div className="grid">
                {results.slice(0, limit).map((c) => (
                  <Tile key={c.id} c={c} ctx={ctx} />
                ))}
              </div>
            )}
            {!table && results.length > limit && (
              <button
                className="solid more"
                onClick={() => setLimit(limit + 24)}
              >
                {t("加载更多", "Load more")} · {limit} / {results.length}
              </button>
            )}
            {!results.length && (
              <div className="panel">
                {["materials", "service", "shape", "family", "q"]
                  .filter(
                    (k) =>
                      f[k] &&
                      cards.some((c) => match(c, { ...f, [k]: "" }, saved)),
                  )
                  .map((k) => (
                    <button
                      key={k}
                      className="accent"
                      onClick={() => change({ [k]: "" })}
                    >
                      {t("移除", "Remove")}{" "}
                      {k === "materials"
                        ? summary(f.materials.split(","))
                        : f[k]}{" "}
                      ·{" "}
                      {
                        cards.filter((c) => match(c, { ...f, [k]: "" }, saved))
                          .length
                      }{" "}
                      {t("张", "cards")}
                    </button>
                  ))}
                <p>
                  {f.onlySaved && !saved.length
                    ? t(
                        "还没有收藏，点击卡片右上角的书签即可保存。",
                        "No saved cards. Bookmark a card first.",
                      )
                    : t(
                        "没有符合条件的卡片，请调整搜索或筛选条件。",
                        "No cards match your search or filters.",
                      )}
                </p>
                <button className="solid" onClick={reset}>
                  {t("清除所有条件", "Clear all")}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <button className="back" onClick={() => visit("home")}>
              <ArrowLeft />
              {t("返回卡库", "Back to cards")}
            </button>
            {page === "rank" ? <Ranking ctx={ctx} /> : <Guide />}
          </>
        )}
      </main>
      <footer className="wrap">
        <div className="row">
          <b>
            {site.brand} · {site.checked}
          </b>
          <div className="sources">
            <a href={site.blog}>{t("个人博客", "Blog")}</a>
            <a href="?page=guide#tutorials">{t("开卡教程索引", "Tutorials")}</a>
            <Out href={site.repo + "/issues/new"}>
              {t("反馈纠错", "Feedback")}
            </Out>
            <Out href={site.repo}>
              <Github />
              GitHub
            </Out>
          </div>
        </div>
        <Channels />
        <small>{risk}</small>
      </footer>
      {topic !== null && (
        <Modal title={topics[topic][en ? 2 : 1]} close={() => setTopic(null)}>
          <Topic topic={topic} />
          {topic === 3 && (
            <p>
              {t(
                "第三方教程可能含原作者推广信息。卡片余额存在冻结、拒付及停服风险。核实发卡方、所在地和居住地要求，勿向他人提供身份证照片、卡密或验证码。",
                "External tutorials may contain referrals. Check issuer rules and protect your account details.",
              )}
            </p>
          )}
          <button
            className="solid"
            onClick={() => {
              setTopic(null);
              visit("guide");
            }}
          >
            {t("完整新手指南", "Full guide")}
          </button>
        </Modal>
      )}
      {detail && <Detail c={detail} ctx={ctx} />}
      {compare.length > 0 && !modal && !detail && (
        <button className="at-floating" onClick={() => pop(true)}>
          <Scale />
          {t("对比", "Compare")} ({compare.length})
        </button>
      )}
      {modal && <Compare ctx={ctx} />}
      {msg && <output>{msg}</output>}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  pilotMode ? <Identity /> : <App />,
);
