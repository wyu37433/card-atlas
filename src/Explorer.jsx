import { mediaLinks, source as author } from "./discovery";
import feedback from "./feedback.json";
function recentReports(c, v) {
  const now = Date.now();
  const logs = feedback.filter(
    (x) =>
      x.id === c.id &&
      x.version === v.title &&
      x.date &&
      Date.parse(x.date) <= now &&
      now - Date.parse(x.date) < 90 * 86400000,
  );
  const good = logs.filter((x) => x.success).length;
  return logs.length
    ? good +
        t(" 次成功，", " accepted, ") +
        (logs.length - good) +
        t(" 次失败 · 最近 ", " declined · latest ") +
        logs
          .map((x) => x.date)
          .sort()
          .at(-1)
    : t("暂无记录", "No reports");
}
import React, { useState } from "react";
import { version, picture, scenesList, accepts } from "./profile";
import { site } from "./config";
import {
  BookOpen,
  ShieldCheck,
  ChevronRight,
  IdCard,
  Smartphone,
  Coins,
  FileText,
  ArrowUpRight,
  Check,
  Minus,
} from "lucide-react";
const en = new URLSearchParams(location.search).get("lang") === "en";
const t = (a, b) => (en ? b : a),
  missing = t("待核实", "Unknown");
export const rating = {
  A: t("持牌发卡", "Licensed issuer"),
  B: t("平台持牌", "Licensed platform"),
  C: t("机构登记", "Registered"),
  D: t("风险警示", "Warning"),
  停: t("暂停服务", "Suspended"),
  "?": t("资料不足", "Unknown"),
};
const idNames = {
  idCard: t("大陆身份证", "Mainland ID"),
  passport: t("护照", "Passport"),
  address: t("海外地址证明", "Proof of address"),
  phone: t("海外手机号", "Overseas phone"),
  visa: t("海外签证", "Visa document"),
};
const money = {
  open: t("开卡费", "Issuance"),
  annual: t("年费 / 月费", "Recurring fees"),
  spend: t("消费手续费", "Card spend"),
  fx: t("跨境 / 外汇费", "FX / cross-border"),
  topup: t("充值费", "Top-up"),
};
const sign = {
  official: t("原站引官方", "Official per source"),
  owner: t("原站记录", "CardWiki"),
  ref: t("第三方", "Reference"),
};
const title = (c) => c.name.split("|")[en ? 1 : 0] || c.name;
export function Face({ c, index = 0 }) {
  const [fallback, set] = useState(false);
  return fallback ? (
    <span className="artMissing">{title(c)}</span>
  ) : (
    <img
      className="face"
      loading="lazy"
      width="856"
      height="540"
      src={picture(c, index)}
      alt={
        title(c) +
        " " +
        (c.ref
          ? t("原站卡面", "Reference image")
          : t("银行官网配图", "Bank image"))
      }
      onError={() => set(true)}
    />
  );
}
function Data({ x }) {
  return x?.[0] ? (
    <span>
      {x[0]} {sign[x[1]] && <small className="via">{sign[x[1]]}</small>}
    </span>
  ) : (
    <span className="empty">{missing}</span>
  );
}
function Link({ href, children }) {
  return href?.startsWith("https://") ? (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
      <ArrowUpRight size={13} />
    </a>
  ) : null;
}
function Group({ title, rows }) {
  return (
    <section>
      <h3>{title}</h3>
      <dl className="facts">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {Array.isArray(v) ? (
                <Data x={v} />
              ) : (
                v || <span className="empty">{missing}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function Grade({ c }) {
  return <span className={"grade g" + (c.grade || "")}>{c.grade || "?"}</span>;
}
export function Picker({ c, index, setIndex }) {
  const versions = c.profile?.versions;
  return versions?.length > 1 ? (
    <select
      className="pickVersion"
      aria-label={title(c) + t(" 卡种", " version")}
      value={index}
      onChange={(e) => setIndex(+e.target.value)}
    >
      {versions.map((v, i) => (
        <option value={i} key={i}>
          {v.title}
          {v.blocked ? t(" · 受限", " · restricted") : ""}
        </option>
      ))}
    </select>
  ) : null;
}
export function Quick({ c }) {
  const p = c.profile;
  if (!p)
    return (
      <details className="quick">
        <summary>{t("银行产品 · 速览", "Bank · Quick look")}</summary>
        <p>{c.eligibility[+en]}</p>
        <p>{c.notes[+en]}</p>
      </details>
    );
  return (
    <details className="quick">
      <summary>
        {p.versions.length > 1
          ? p.versions.length + t(" 个版本", " versions")
          : p.cat}{" "}
        · {t("速览", "Quick look")}
      </summary>
      <Group
        title={t("产品概览", "Overview")}
        rows={[
          [
            t("发卡地", "Issued in"),
            [
              ...new Set(p.versions.map((v) => v.country?.[0]).filter(Boolean)),
            ].join(" / "),
          ],
          [
            "BIN",
            p.versions
              .map((v) => v.prefix?.[0])
              .filter(Boolean)
              .join(" / "),
          ],
          [money.spend, p.fees?.spend],
          [t("返现", "Cashback"), p.cash],
          [t("支付场景", "Services"), c.services?.join(" · ")],
        ]}
      />
    </details>
  );
}
function VersionTable({ c, index, setIndex }) {
  return (
    <div className="overflow variants">
      <table>
        <thead>
          <tr>
            {[
              t("版本", "Version"),
              t("发卡地 / BIN", "Market / BIN"),
              money.open,
              money.spend,
              money.fx,
            ].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {c.profile.versions.map((v, i) => {
            const item = version(c, i);
            return (
              <tr key={i} className={index === i ? "selected" : ""}>
                <th>
                  <button
                    onClick={() => setIndex(i)}
                    aria-pressed={index === i}
                  >
                    {v.title}
                    {index === i ? (
                      <Check size={16} />
                    ) : (
                      <ChevronRight size={16} />
                    )}
                  </button>
                </th>
                <td>
                  {[v.country?.[0], v.prefix?.[0]]
                    .filter(Boolean)
                    .join(" · ") || missing}
                </td>
                {["open", "spend", "fx"].map((k) => (
                  <td key={k}>{item.fees?.[k]?.[0] || missing}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
export function Breakdown({ top, rows }) {
  return (
    <div className="overflow breakdown">
      <table>
        <thead>
          <tr>
            {top.map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function World({ w }) {
  if (!w) return null;
  return (
    <details className="world">
      <summary>{t("国际版 · 会员档位与费用", "Global plans and fees")}</summary>
      <small>
        {t(
          "原站国际版记录，各市场独立审批。不可用这些条件判断在中国大陆的申请资格。",
          "Global reference only. Local eligibility differs.",
        )}
      </small>
      <Group
        title={t("国际市场", "Global terms")}
        rows={[
          [
            t("托管方式", "Custody"),
            w.custody === "self"
              ? t("自托管", "Self-custody")
              : t("平台托管", "Custodial"),
          ],
          [money.open, w.openFee],
          [t("国际返现", "Rewards"), w.cbMin + "% – " + w.cbMax + "%"],
          [money.fx, w.fxMin + "% – " + w.fxMax + "%"],
          [t("列明的场景", "Reported uses"), w.payments.join(" · ")],
        ]}
      />
      <Breakdown top={w.tiers[0]} rows={w.tiers.slice(1)} />
    </details>
  );
}
function Scenes({ c, v }) {
  const [show, set] = useState(false),
    list = scenesList.filter((k) => v.scenes?.[k] || show);
  return (
    <>
      <h3>
        {t("支付场景", "Payment support")} ·{" "}
        {Object.keys(v.scenes || {}).length} / {scenesList.length}
      </h3>
      <div className="support">
        {list.map((k) => (
          <div key={k}>
            <b>{k}</b>
            <span className={accepts(v.scenes?.[k]) ? "yes" : ""}>
              <Data x={v.scenes?.[k]} />
            </span>
          </div>
        ))}
      </div>
      {list.length < scenesList.length || show ? (
        <button className="accent" onClick={() => set(!show)}>
          {show
            ? t("收起未核实项", "Hide unknown")
            : t("显示未核实场景", "Show unknown")}
        </button>
      ) : null}
      <small>
        {t(
          "场景由原站整理，绑卡成功与实际扣款结果可能不同。反馈请勿填写卡号或身份信息。",
          "Support is reported, not guaranteed. Do not share personal data.",
        )}
      </small>
      <small>
        {t("近 90 天本站审核反馈", "Approved in 90 days")} ·{" "}
        {recentReports(c, v)}
      </small>
      <Link
        href={
          site.repo +
          "/issues/new?title=" +
          encodeURIComponent("支付反馈 · " + c.name + " / " + v.title) +
          "&body=" +
          encodeURIComponent(
            "请填写支付平台、国家或地区、月份、结果和公开依据。请勿提供卡号、账单、姓名或证件。",
          )
        }
      >
        {t("反馈支付结果 · GitHub 公开提交", "Send public feedback on GitHub")}
      </Link>
    </>
  );
}
export function Profile({ c, index, setIndex }) {
  const p = c.profile,
    v = version(c, index);
  if (!p) return null;
  const a = p.review || {},
    links = v.links,
    blocked = ["closed", "conflict"].includes(c.status) || v.blocked;
  const level = Object.values(p.kyc || {}).some((z) => /^需要/.test(z[0]))
    ? 2
    : p.kyc?.passport || p.kyc?.idCard
      ? 1
      : 0;
  const net = p.net;
  return (
    <div className="profile">
      <small>
        {t("CardWiki 配图与记录", "CardWiki image and data")} {p.checked || "—"}{" "}
        {p.tested ? t(" · 原站实测", " · Tested by source") : ""}
      </small>
      {blocked && (
        <p className="warn">
          {t(
            "存在地区或服务限制。下列历史证件和支付信息不能作为申请依据。",
            "Restrictions apply. Historical records do not establish eligibility.",
          )}
        </p>
      )}
      {p.versions.length > 1 && (
        <>
          <h3>{t("选择卡种和地区", "Versions and markets")}</h3>
          <Picker {...{ c, index, setIndex }} />
          <VersionTable {...{ c, index, setIndex }} />
        </>
      )}
      <div className="sources">
        <Link href={links.source}>{t("产品说明", "Product")}</Link>
        <Link href={links.blogUrl}>{t("原站图文", "Source article")}</Link>
        <Link href={mediaLinks(links).video}>YouTube</Link>
        <Link href={mediaLinks(links).bili}>B 站教程</Link>
        <Link href={author.bili}>
          {t("原作者 B 站主页", "Bilibili profile")}
        </Link>
      </div>
      <Group
        title={
          t("开卡材料", "Requirements") +
          (level && !blocked
            ? level === 1
              ? t(" · 身份核验", " · ID")
              : t(" · 另需材料", " · Additional documents")
            : "")
        }
        rows={Object.entries(idNames).map(([k, label]) => [label, p.kyc?.[k]])}
      />
      <Group
        title={t("卡片信息", "Card information")}
        rows={[
          ["BIN", v.prefix],
          [t("开卡区 / 发卡地", "Issuing region"), v.country],
          [t("卡组织", "Network"), v.network],
          [t("卡片形态", "Format"), v.format],
          [t("充值方式", "Funding"), p.fund?.join(" / ")],
        ]}
      />
      <Group
        title={t("费用与返现", "Fees and rewards")}
        rows={[
          ...Object.entries(money).map(([k, label]) => [label, v.fees[k]]),
          [t("最低首充", "Minimum funding"), p.min],
          [t("返现", "Cashback"), v.cash],
        ]}
      />
      {p.tip && <p className="warn">{p.tip}</p>}
      {p.levels && (
        <>
          <h3>{t("返现分档", "Reward tiers")}</h3>
          <Breakdown
            top={["档位", "返现", "上限与超额", "条件"]}
            rows={p.levels}
          />
        </>
      )}
      {net && (
        <>
          <h3>{t("扣费后返现示例", "Net reward examples")}</h3>
          <p>{net.rule}</p>
          <small>
            {net.usdFee} · {net.cnyFee}
          </small>
          <Breakdown
            top={["月消费等值", "美元净额 / 比例", "人民币消费净额 / 比例"]}
            rows={net.spends.map((x, i) => [
              "$" + x,
              "$" + net.usd[i].join(" · "),
              "$" + net.cny[i].join(" · "),
            ])}
          />
        </>
      )}
      <World w={p.world} />
      <Scenes c={c} v={v} />
      <h3>
        <Grade c={c} /> {rating[c.grade]} ·{" "}
        {t("原站合规评级", "Source assessment")}
      </h3>
      <small>
        {a.checked}{" "}
        {t(
          "第三方评价，不代表监管认证或资金安全保证。",
          "Third-party opinion only.",
        )}
      </small>
      <p>
        {a.issuer || p.issuer || t("发卡方信息待核实。", "Issuer unknown.")}
      </p>
      {a.reg?.map((z, i) => (
        <p key={i}>{z}</p>
      ))}
      {a.risks?.map((z, i) => (
        <p key={i} className="warn">
          {z}
        </p>
      ))}
      <div className="sources">
        {a.sources?.map((z, i) =>
          z ? (
            <Link key={i} href={z}>
              {new URL(z).hostname}
            </Link>
          ) : null,
        )}
      </div>
      {p.updates && (
        <details>
          <summary>
            {t("资料变更记录", "Changes")} · {p.updates.length}
          </summary>
          {p.updates.map(([date, k], i) => (
            <p key={i}>
              {date} · {k}
            </p>
          ))}
        </details>
      )}
    </div>
  );
}
export function CrossRows({ chosen, indices, onlyDiff }) {
  const items = chosen.map((c) => version(c, indices[c.id] || 0));
  const rows = [
    [
      t("版本状态", "Version status"),
      (p, v) => (v.blocked ? t("受限", "Restricted") : v.title),
    ],
    [t("托管方式", "Custody"), (p) => p.world?.custody],
    ["BIN", (p, v) => v.prefix?.[0]],
    [t("发卡地", "Issuer market"), (p, v) => v.country?.[0]],
    [t("卡组织", "Network"), (p, v) => v.network?.[0]],
    [t("原站评级", "Source rating"), (p) => p.review?.grade],
    ...Object.entries(idNames).map(([k, s]) => [s, (p) => p.kyc?.[k]?.[0]]),
    ...Object.entries(money).map(([k, s]) => [s, (p, v) => v.fees[k]?.[0]]),
    [t("返现", "Rewards"), (p, v) => v.cash?.[0]],
    [t("最低首充", "Minimum"), (p) => p.min?.[0]],
    [t("充值方式", "Funding"), (p) => p.fund?.join(" / ")],
    ...scenesList.map((k) => [k, (p, v) => v.scenes?.[k]?.[0]]),
  ];
  return rows.map(([k, fn]) => {
    const values = chosen.map((c, i) => fn(c.profile || {}, items[i]) || "—");
    if (onlyDiff && new Set(values).size < 2) return null;
    return (
      <tr key={k}>
        <th>{k}</th>
        {values.map((s, i) => (
          <td key={i}>{s}</td>
        ))}
      </tr>
    );
  });
}
export function DirectoryTable({ results, open }) {
  return (
    <div className="overflow library">
      <table>
        <thead>
          <tr>
            {[
              "#",
              t("产品 / 版本", "Product"),
              t("评级", "Grade"),
              t("资格", "Eligibility"),
              t("返现", "Rewards"),
              money.open,
              money.fx,
              money.spend,
              money.annual,
              money.topup,
              "BIN",
              t("发卡地", "Country"),
              t("教程", "Guide"),
            ].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {results.flatMap((c, i) =>
            (c.profile?.versions || [{}]).map((_, j) => {
              const p = c.profile || {},
                v = version(c, j),
                limited =
                  v.blocked ||
                  ["closed", "conflict"].includes(c.status) ||
                  p.alert;
              return (
                <tr key={c.id + "-" + j}>
                  <td>{i + 1}</td>
                  <th>
                    <button onClick={() => open(c, j)}>
                      <Face c={c} index={j} />
                      <span>
                        {title(c)}
                        <small>{v.title || c.network}</small>
                      </span>
                    </button>
                  </th>
                  <td>
                    <Grade c={c} />
                  </td>
                  <td>
                    {limited
                      ? t("受限或停办", "Restricted")
                      : c.eligibility[+en].split(/[。]/)[0]}
                  </td>
                  <td>{v.cash?.[0] || missing}</td>
                  {["open", "fx", "spend", "annual", "topup"].map((k) => (
                    <td key={k}>
                      {v.fees[k]?.[0] ??
                        (!p.versions && typeof c[k] === "number"
                          ? c[k] + (k === "fx" ? "%" : "")
                          : missing)}
                    </td>
                  ))}
                  <td>{v.prefix?.[0] || "—"}</td>
                  <td>{v.country?.[0] || (!c.ref ? c.region : "—")}</td>
                  <td>
                    <Link href={mediaLinks(v.links).bili}>B 站教程 ↗</Link>
                    <Link href={mediaLinks(v.links).video}>YouTube ↗</Link>
                    <Link href={v.links?.blogUrl}>
                      {t("图文教程", "Article")} ↗
                    </Link>
                    <button onClick={() => open(c, j)}>
                      {v.links?.video || v.links?.blogUrl || v.links?.bili
                        ? t("图文 / 视频", "Tutorial")
                        : t("查看资料", "Details")}
                    </button>
                  </td>
                </tr>
              );
            }),
          )}
        </tbody>
      </table>
    </div>
  );
}
export const topics = [
  [
    Coins,
    "充值与成本",
    "Funding",
    "先查充值通道、币种与最低激活余额。部分卡涉及 USDT 等数字资产，余额可能出现波动或冻结。不要把保证金和首充计成开卡费。",
    "Check currencies, minimum funding and deposit terms. Digital assets can lose value or be frozen.",
  ],
  [
    FileText,
    "地址证明",
    "Address proof",
    "核对本人真实居住地是否开放，确认可接受的账单种类、日期、姓名与地址格式。证件签发地与常住地是不同条件。",
    "Check your actual residence, accepted bills, name, dates and address.",
  ],
  [
    Smartphone,
    "海外手机号",
    "Phone checks",
    "区分注册、身份核验和付款验证的号码要求。只用本人长期可控的号码，先确认漫游收信费用和换号流程。",
    "Verify phone requirements for signup and payment, roaming and recovery.",
  ],
  [
    ShieldCheck,
    "风险提示",
    "Risk",
    "核实发行人、冻结条款及退款路径。不要分享验证码、私钥和助记词。遇到地区限制或服务暂停，请停止申请。",
    "Verify issuer, freezes and refunds. Never disclose secrets. Respect market restrictions.",
  ],
  [
    IdCard,
    "开卡前五步",
    "Checklist",
    "先查所在地与申请资格，再选版本和发卡区，备好本人材料，核算费用与退款条件，最后到发行方官方渠道复核。",
    "Check eligibility, choose a version, verify documents, estimate fees and confirm terms with the issuer.",
  ],
  [
    BookOpen,
    "术语与评级",
    "Glossary",
    "KYC 是身份核验。BIN 为卡号开头的发卡识别码，常见为 6 至 8 位。3DS 是支付时的额外验证。A 至 D 表示原站对发卡机构、平台资质和监管事件的分类，不能代替最新监管查询。",
    "KYC verifies identity. BIN identifies an issuing range. 3DS is a payment verification step. Ratings come from the source directory.",
  ],
];
export function Topic({ topic }) {
  return (
    <>
      <p>{topics[topic][en ? 4 : 3]}</p>
      {topic === 5 && (
        <Group
          title={t("原站分级", "Source grades")}
          rows={Object.entries(rating)}
        />
      )}
    </>
  );
}
