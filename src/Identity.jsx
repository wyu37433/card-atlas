import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Check,
  Copy,
  ShieldCheck,
  Layers,
  FileText,
  CirclePlay,
  BookOpen,
  Info,
  Scale,
  CalendarDays,
  Menu,
  X,
} from "lucide-react";
import { allProducts, idProducts } from "./full.js";
import { World, Breakdown } from "./Explorer";
const identityMode =
  window.identityImages ||
  new URLSearchParams(location.search).get("scope") === "identity";
const data = identityMode ? idProducts : allProducts;
const backText = identityMode
  ? "身份证筛选"
  : new URLSearchParams(location.search).get("page") === "guide"
    ? "返回教程"
    : "返回卡库";

import "./identity.css";
import { Channels } from "./Discover";
import { mediaLinks, otherTutorials, source as authors } from "./discovery";
const media = (img) => window.identityImages?.[img] || "./id-art/" + img;
const blank = "未提供";
const src = {
  bank: "银行官网",
  owner: "原站记录",
  official: "原站引官方",
  ref: "第三方",
};
const fees = {
  open: "开卡费",
  annual: "年费 / 月费",
  spend: "消费手续费",
  fx: "跨境 / 外汇费",
  topup: "充值费",
};
const docs = {
  idCard: "大陆身份证",
  passport: "护照",
  address: "海外地址证明",
  phone: "海外手机号",
  visa: "海外签证",
};
const grade = {
  停: "已停止申请",
  A: "持牌发卡",
  B: "平台持牌",
  C: "机构登记",
  D: "风险警示",
  "?": "资料不足",
};
const services = [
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
const safeTitle = (s) =>
  s.replace(" Card - Limited", " Limited").replace(/ Card$/, "");
const feeLabel = (a) => a?.[0]?.split(/[（(；]/)[0] || blank;
const region = (x) => x[0] || "未列明";
const source = (x) => src[x?.[1]] || "";
const ok = (z) =>
  z &&
  !/不支持|不行|暂停|不能|失败|不可用/.test(z[0]) &&
  /可用|能用|适用|支持/.test(z[0]);
function Ext({ to, children, kind = "" }) {
  return to ? (
    <a href={to} target="_blank" rel="noreferrer" className={kind}>
      {children}
      <ArrowUpRight />
    </a>
  ) : null;
}
function Record({ x }) {
  return x?.[0] ? (
    <>
      {x[0]} {source(x) && <small className="e-tag">{source(x)}</small>}
    </>
  ) : (
    <span className="e-empty">{blank}</span>
  );
}
function Facts({ data }) {
  return (
    <dl>
      {data.map(([k, v], i) => (
        <div key={k + i}>
          <dt>{k}</dt>
          <dd>{Array.isArray(v) ? <Record x={v} /> : v || blank}</dd>
        </div>
      ))}
    </dl>
  );
}
function Picture({ v, c, zoom }) {
  return (
    <button className="e-picture" onClick={() => zoom(v)} title="放大查看原图">
      <img src={media(v.image)} alt={c.name + " " + v.title + " 产品图"} />
    </button>
  );
}
function Steps({ c, v }) {
  const checks = {
    mp: "身份证或护照加人脸核验，两款卡共用一次认证。",
    musewallet:
      v.idx === 1
        ? "Global Link 需要完成平台 L2 认证。"
        : "该版本记录为平台 L1 认证，可用身份证或护照。",
    bybit:
      v.idx === 1
        ? "格鲁吉亚版要求护照，不能仅凭身份证。"
        : "账户验证可用身份证或护照，另查申卡地区资格。",
    roogoo: "身份证或护照完成账户认证，多个卡种共用。",
    gate: "需完成 Gate 二级认证，单独审核发卡地区。",
    payfun: "身份证或护照认证，另需验证器和支付密码。",
    poke: "身份证或护照之外，另需提供境外签证。",
  };
  const merchants = Object.keys(v.scenes)
    .filter((k) => ok(v.scenes[k]))
    .slice(0, 3);
  const bind = [
    "绑定付款",
    merchants.length
      ? "原站列出 " + merchants.join("、") + "，实际受理情况以商户为准。"
      : "该版本未列出明确可用的支付场景。",
  ];
  const hasTutorial = !!(v.links.video || v.links.blogUrl || v.links.bili);
  const inactive = c.inactive || v.blocked;
  const fallback = inactive || (!c.hasSteps && !c.bank);
  const steps = fallback
    ? [
        [
          "发行状态",
          inactive
            ? "该版本存在地区限制或已暂停。历史教程不代表当前可以申请。"
            : "原站没有提供该卡的完整开卡流程。先核实发卡机构与当地服务范围。",
        ],
        [
          "核实证件",
          c.kyc.passport?.[0]
            ? "护照条件 · " + c.kyc.passport[0]
            : "证件签发地、常住地与地址证明须分别核实。",
        ],
        [
          "核对产品",
          c.name + " · " + v.form + " · " + (v.network[0] || "卡组织待核实"),
        ],
        [
          "确认费用",
          v.fees.open?.[0]
            ? "开卡费记录 · " + v.fees.open[0]
            : "未列出开卡费。核对激活金额、月费、外汇费和退款条款。",
        ],
        [
          "使用范围",
          merchants.length
            ? bind[1]
            : "没有支付测试记录。请通过发卡方确认钱包和商户支持。",
        ],
      ]
    : c.guide ||
      (c.id === "wovia"
        ? [
            ["注册账户", "原站记录使用邮箱注册，申请资格另核。"],
            ["准备余额", "原站列出的充值币种为 USDT。"],
            ["核对网络", "充值网络包括 BSC、ETH 和 TRON。"],
            ["选卡激活", v.title + "开卡 1 美元，激活时存入 10 美元。"],
            bind,
          ]
        : [
            ["注册账户", c.name + " App 注册前先核实常住地及服务范围。"],
            [
              "身份核验",
              checks[c.id] ||
                [
                  c.kyc.passport?.[0]
                    ? "护照 · " + c.kyc.passport[0]
                    : "核实认证证件",
                  ...["address", "visa", "phone"]
                    .filter((k) => c.kyc[k]?.[0]?.startsWith("需要"))
                    .map((k) => c.kyc[k][0]),
                ].join("。"),
            ],
            [
              "资金来源",
              c.id === "bybit"
                ? "消费直接扣资金账户余额，无独立卡余额。"
                : c.id === "gate"
                  ? "使用账户余额，多张卡共用 50 USDT 保证金。"
                  : c.fund.length
                    ? c.fund.join("、")
                    : "原站未单列入金网络，请核对币种与最低金额。",
            ],
            [
              "选择版本",
              safeTitle(v.title) +
                " · " +
                feeLabel(v.fees.open) +
                "。" +
                (v.min[0] &&
                v.min[0] !== "官方没公开" &&
                !["bybit", "gate"].includes(c.id)
                  ? v.min[0]
                  : ""),
            ],
            bind,
          ]);
  return (
    <section>
      <h2>
        {fallback
          ? inactive
            ? "申请限制与历史资料"
            : "申请前核对"
          : "开卡流程"}{" "}
        <em>
          {c.bank
            ? "银行产品说明"
            : hasTutorial
              ? inactive
                ? "历史教程见上方"
                : "图文或视频见上方"
              : fallback
                ? "原站未提供独立教程"
                : "根据原站资料整理 · 无单独视频"}
        </em>
      </h2>
      <div className="e-steps">
        {steps.map(([k, z], i) => (
          <div key={k}>
            <strong>
              <i>{i + 1}</i>
              {k}
            </strong>
            <p>{z}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
function CostChoices({ c, v, pick }) {
  const nums = c.versions.map((x) =>
    /免费|首卡 0/.test(x.fees.open?.[0])
      ? 0
      : parseFloat(x.fees.open?.[0]?.match(/[0-9]+(?:\.[0-9]+)?/)?.[0]) || 0,
  );
  return (
    <section>
      <h2>
        {c.versions.length} 个版本怎么选 <em>点选版本查看详细资料</em>
      </h2>
      <div className="e-versions">
        {c.versions.map((x, i) => (
          <button
            className={"e-option " + (x === v ? "active" : "")}
            key={x.idx}
            onClick={() => pick(x, true)}
          >
            <div className="e-line">
              <img src={media(x.image)} alt="" />
              <strong>
                {safeTitle(x.title)}
                {x.blocked ? " · 受限" : ""}
              </strong>
              {x === v ? <Check /> : <ChevronRight />}
            </div>
            {[
              ["发卡地", region(x.country)],
              ["卡段 BIN", x.prefix[0] || "未提供"],
              ["卡组织", x.network[0]],
              ["开卡费", x.fees.open?.[0]],
              ["消费手续费", x.fees.spend?.[0]],
              ["外汇费", x.fees.fx?.[0]],
            ].map(([k, z]) => (
              <div key={k} className="e-fact">
                <span>{k}</span>
                <b>{z || blank}</b>
              </div>
            ))}
            {nums.some(Boolean) && c.id !== "gate" && (
              <div className="e-meter">
                <div
                  style={{ width: (100 * nums[i]) / Math.max(...nums) + "%" }}
                />
              </div>
            )}
            <p>
              {Object.keys(x.scenes)
                .filter((k) => ok(x.scenes[k]))
                .slice(0, 4)
                .join(" · ")}
            </p>
            <span className="e-detail">
              {x === v ? "当前版本 ✓" : "查看详情 →"}
            </span>
          </button>
        ))}
      </div>
      <p className="e-muted">
        {c.id === "gate"
          ? "两款均有保证金要求，详见下方费用与申请须知。"
          : "横条按开卡栏首个列示金额比较，未扣除优惠、预存款或保证金。不同币种未换算。"}
      </p>
    </section>
  );
}
function Support({ c, v }) {
  const [all, show] = useState(false);
  if (!Object.keys(v.scenes).length)
    return (
      <section>
        <h2>支付场景</h2>
        <p className="e-muted">
          {c.bank
            ? "以银行和商户的实际受理范围为准。"
            : "该版本暂无可核实的逐项支付记录。缺少记录不代表支付失败。"}
        </p>
      </section>
    );
  const known = [...new Set([...services, ...Object.keys(v.scenes)])],
    more = known.filter((k) => !v.scenes[k]).length;
  return (
    <section>
      <h2>
        能付哪些场景 <em>{Object.keys(v.scenes).length} 条原站记录</em>
      </h2>
      <div className="e-table">
        <table>
          <thead>
            <tr>
              <th>商户 / 钱包</th>
              <th>原站标注</th>
              <th>依据</th>
            </tr>
          </thead>
          <tbody>
            {known
              .filter((k) => v.scenes[k] || all)
              .map((k) => (
                <tr key={k}>
                  <th>{k}</th>
                  <td
                    className={
                      !v.scenes[k] ? "" : ok(v.scenes[k]) ? "e-good" : "e-other"
                    }
                  >
                    {ok(v.scenes[k]) ? "✓ " : ""}
                    {v.scenes[k]?.[0] || "暂无资料"}
                  </td>
                  <td>{source(v.scenes[k]) || "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="e-ends">
        {more > 0 && (
          <button onClick={() => show(!all)}>
            {all ? "收起未核实项" : "再看 " + more + " 个未核实场景"}
          </button>
        )}
        <Ext to={c.ref}>查看原站近期反馈</Ext>
      </div>
      <p className="e-muted">
        能绑定不保证扣款成功。卡段、账户所在地区、账单信息与商户政策都可能影响结果。原站读者反馈不计入本站。
      </p>
    </section>
  );
}
function Detail({ c, v, pick, setZoom, back, move, copy, done }) {
  const review = c.review,
    links = { ...v.links, ...mediaLinks(v.links) };
  const idStatus =
    c.id === "wovia"
      ? "邮箱注册记录"
      : c.id === "bybit" && v.idx === 1
        ? "格鲁吉亚版需护照"
        : c.id === "poke"
          ? "身份证 + 海外签证"
          : v.blocked
            ? "历史或受限版本"
            : c.identity
              ? "原站列身份证可用"
              : c.status;
  const next = (data.indexOf(c) + 1) % data.length;
  return (
    <>
      <div className="e-hero">
        <div className="e-wrap">
          <div className="e-trail">
            <button onClick={back}>
              <ArrowLeft /> {backText}
            </button>
            <span>/</span>
            <b>{c.name}</b>
            <button className="e-next" onClick={() => move(data[next])}>
              下一张 · {data[next].name}
              <ArrowRight />
            </button>
          </div>
          <div className="e-feature">
            <div>
              <Picture c={c} v={v} zoom={setZoom} />
              <div className="e-credit">
                <Ext to={v.origin}>
                  {c.bank
                    ? "银行官网配图"
                    : c.shared
                      ? "CardWiki 产品共用图"
                      : "CardWiki 版本配图"}
                </Ext>
                {c.shared && <span>卡组织以表格为准</span>}
              </div>
            </div>
            <div className="e-copy">
              <h1>
                {c.name}{" "}
                {v.title === "标准" || v.title === c.name
                  ? ""
                  : safeTitle(v.title).replace(c.name + " ", "")}
              </h1>
              <div className="e-meta">
                {v.form}　·　{v.network[0] || "卡组织待核实"}{" "}
                <span>
                  ● {c.bank ? "收录日期" : "资料日期"} {c.date}
                </span>
              </div>
              <div className="e-badges">
                <span>{idStatus}</span>
                <span>{v.country[0] || "发卡地未列明"}</span>
                {v.prefix[0] && <span>BIN {v.prefix[0]}</span>}
                <span>开卡 {feeLabel(v.fees.open)}</span>
              </div>
              {c.versions.length > 1 && (
                <div className="e-tabs">
                  {c.versions.map((x) => (
                    <button
                      key={x.idx}
                      aria-pressed={v.idx === x.idx}
                      onClick={() => pick(x)}
                    >
                      {safeTitle(x.title)}
                      <small>{x.form}</small>
                    </button>
                  ))}
                </div>
              )}
              <div className="e-actions">
                {!links.source && (
                  <Ext to={links.website || c.ref} kind="e-primary">
                    <FileText />
                    {links.website ? "产品网站" : "原站资料"}
                  </Ext>
                )}
                <Ext to={links.source} kind="e-primary">
                  <FileText />
                  产品说明
                </Ext>
                <Ext to={links.blogUrl}>
                  <BookOpen />
                  图文教程
                </Ext>
                <Ext to={links.video}>
                  <CirclePlay />
                  YouTube
                </Ext>
                <Ext to={links.bili}>
                  <CirclePlay />B 站教程
                </Ext>
                {otherTutorials
                  .filter((t) => t.id === c.id)
                  .map((t) => (
                    <React.Fragment key={t.id}>
                      <Ext to={t.blogUrl}>国际版图文</Ext>
                      <Ext to={t.video}>国际版视频</Ext>
                    </React.Fragment>
                  ))}
                <Ext to={authors.bili}>原作者 B 站主页</Ext>
                {!window.identityImages && (
                  <a href={"?card=" + c.id + "&version=" + v.idx + "&quick=1"}>
                    <Scale />
                    费用试算与对比
                  </a>
                )}
                <button onClick={copy}>
                  {done ? <Check /> : <Copy />}
                  {done ? "已复制" : "复制链接"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="e-wrap e-body">
        <div className={"e-notice " + (c.restricted ? "stop" : "")}>
          <ShieldCheck />
          <div>
            <strong>
              {v.blocked
                ? "该版本受限"
                : c.restricted
                  ? "地区与服务限制"
                  : c.bank
                    ? "申请条件"
                    : "申请资格待核实"}
            </strong>
            <p>
              {v.blocked
                ? c.id === "musewallet"
                  ? "原站列出中国大陆消费限制。"
                  : "原站将此版本列为历史资料。"
                : ""}
              {c.risk}
            </p>
          </div>
          <Ext to={c.policy}>
            {c.identity && c.id !== "wovia" ? "核对条款" : "核对来源"}
          </Ext>
        </div>
        {["picnic", "zeal", "gnosis-pay"].includes(c.id) && (
          <div className="e-offer">
            <Info />
            <span>
              原站为 Picnic、Zeal 和 Gnosis Pay
              提供了内容相同的配图，实际卡面请向发行方核实。
            </span>
          </div>
        )}
        {c.offer && (
          <div className="e-offer">
            <b>原站活动记录</b>
            <span>
              {v.offer?.[0] && <strong>{v.offer[0]} · </strong>}
              {c.offer} 活动期限与资格请以官方页面为准。
            </span>
            <Ext to={c.ref}>原站详情</Ext>
          </div>
        )}
        <Steps c={c} v={v} />
        {c.versions.length > 1 && <CostChoices c={c} v={v} pick={pick} />}
        <div className="e-pair" id="fields">
          <section>
            <h2>
              开卡门槛{" "}
              <em>
                {c.id === "wovia"
                  ? "邮箱注册"
                  : c.level
                    ? "原站评级 · Lv." + c.level
                    : c.bank
                      ? "银行要求"
                      : "地区与材料"}
              </em>
            </h2>
            {c.level > 0 && (
              <div className="e-level">
                {["身份证或护照", "另需境外材料", "严格审核"].map((text, i) => (
                  <span
                    key={text}
                    className={i === c.level - 1 ? "selected" : ""}
                  >
                    <b>Lv.{i + 1}</b>
                    {text}
                  </span>
                ))}
              </div>
            )}
            {Object.keys(c.kyc).length > 0 && (
              <Facts
                data={Object.entries(docs).map(([k, s]) => [
                  s,
                  c.id === "bybit" && v.idx === 1 && k === "idCard"
                    ? ["该版本需护照", "owner"]
                    : c.kyc[k],
                ])}
              />
            )}
            {!Object.keys(c.kyc).length && !c.bank && (
              <p>原站未列出逐项证件要求。</p>
            )}
            {c.kycText !== c.risk && <p className="e-foot">{c.kycText}</p>}
            {c.kycText === c.risk && (
              <p className="e-foot">
                {c.bank
                  ? "以银行的账户条件与审核为准。"
                  : "持有某种证件并不代表常住地区符合发卡条件。"}
              </p>
            )}
          </section>
          <section>
            <h2>
              卡片信息 <em>{safeTitle(v.title)}</em>
            </h2>
            <Facts
              data={[
                ["卡段 BIN", v.prefix],
                ["发卡地", v.country],
                ["卡组织", v.network],
                ["形态", v.form],
                ["充值方式", c.fund.join("、") || "未单列"],
              ]}
            />
            {v.issuer && <p className="e-foot">{v.issuer}</p>}
            <details className="e-terms">
              <summary>卡段、发卡地和外汇费是什么意思？</summary>
              <p>
                卡段（BIN）是卡号开头用于识别发卡机构的数字。发卡地指卡片发行的地区，与持卡人居住地可能不同。外汇费通常在消费币种与结算币种不一致时产生，需与跨境费分别核对。
              </p>
            </details>
          </section>
        </div>
        <section>
          <h2>
            费用与返现 <em>{safeTitle(v.title)}</em>
          </h2>
          <Facts
            data={[
              ...Object.entries(fees).map(([k, s]) => [s, v.fees[k]]),
              ["最低首充 / 激活", v.min],
              ["返现", v.cash],
            ]}
          />
        </section>
        {c.levels && (
          <section>
            <h2>返现分档</h2>
            <Breakdown top={["档位", "返现", "限额", "条件"]} rows={c.levels} />
          </section>
        )}
        {c.net && (
          <section>
            <h2>扣费后返现示例</h2>
            <p>{c.net.rule}</p>
            <Breakdown
              top={["月消费", "美元净额 / 比例", "人民币消费净额 / 比例"]}
              rows={c.net.spends.map((n, i) => [
                "$" + n,
                c.net.usd[i].join(" · "),
                c.net.cny[i].join(" · "),
              ])}
            />
          </section>
        )}
        {c.world && (
          <section>
            <World w={c.world} />
          </section>
        )}
        {(c.notes.length > 0 || v.notes.length > 0) && (
          <section>
            <h2>申请前须知</h2>
            <div className="e-points">
              {v.notes.map(([k, z]) => (
                <p key={k}>
                  <strong>{k}</strong>
                  {z}
                </p>
              ))}
            </div>
            <ul>
              {c.notes.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
        )}
        <Support c={c} v={v} key={v.idx} />
        {review && (
          <section>
            <h2>
              合规与安全 <em>原站评价 · {review.checkedAt}</em>
            </h2>
            <div className="e-grade">
              <i>{review.grade}</i>
              <div>
                <b>{grade[review.grade]}</b>
                <p>评级为原站观点，不能作为官方许可、资金安全或准入证明。</p>
              </div>
            </div>
            <Facts
              data={[
                ["发卡机构", review.issuer],
                ["许可记录", review.major?.join(" / ")],
                ["登记记录", review.reg?.join(" / ")],
                [
                  "原站风险记录",
                  review.negative.length
                    ? c.id === "poke"
                      ? "原站引用了个人投诉，尚未独立证实。"
                      : review.negative.join(" / ")
                    : "未列出",
                ],
              ]}
            />
            <div className="e-sources">
              {review.sources.map((u, i) => (
                <Ext key={i} to={u}>
                  {new URL(u).hostname}
                </Ext>
              ))}
            </div>
          </section>
        )}
        {c.changes.length > 0 && (
          <section>
            <h2>核对历史</h2>
            <Facts data={c.changes} />
          </section>
        )}
        <section className="e-links">
          <h2>资料来源</h2>
          <Ext to={c.ref}>{c.bank ? "银行官网" : c.name + " · CardWiki"}</Ext>
          <Ext to={v.origin}>配图来源</Ext>
          {links.source !== c.ref && (
            <Ext to={links.source}>产品条款与说明</Ext>
          )}
          <p className="e-muted">
            未公开的费用不按零计算。原站记录仅代表对应版本和日期，申请条件和费率以发卡方最新公告为准。
          </p>
        </section>
        <div className="e-ends">
          <button onClick={back}>
            <ArrowLeft />
            {backText}
          </button>
          <button onClick={() => move(data[next])}>
            下一张 · {data[next].name}
            <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}
const state = () => {
  const q = new URLSearchParams(
      window.identityImages ? location.hash.slice(1) : location.search,
    ),
    c = data.find((x) => x.id === q.get("card")),
    v =
      c?.versions.find((x) => x.idx === Number(q.get("version"))) ||
      c?.versions[0];
  return { c, v };
};
export default function Identity() {
  const [{ c, v }, set] = useState(state),
    [zoom, setZoom] = useState(null),
    [done, copied] = useState(false),
    [table, view] = useState(false);
  function go(x, y = x?.versions[0], replace = false) {
    const url = new URL(location.href);
    if (identityMode) url.search = "?scope=identity";
    else {
      url.searchParams.set("full", "1");
    }
    if (x) {
      url.searchParams.set("card", x.id);
      url.searchParams.set("version", y.idx);
    }
    if (window.identityImages) {
      url.hash = url.search.slice(1);
      url.search = "";
    }
    history[replace ? "replaceState" : "pushState"]({}, "", url);
    set({ c: x, v: y });
    copied(false);
    setZoom(null);
    if (!replace) window.scrollTo(0, 0);
  }
  const back = () => {
    if (identityMode) {
      go(null);
      return;
    }
    const url = new URL(location.href);
    for (const key of ["card", "version", "full", "quick"])
      url.searchParams.delete(key);
    if (url.searchParams.get("page") === "guide") url.hash = "tutorials";
    location.assign(url);
  };
  useEffect(() => {
    const handle = () => {
      set(state());
      setZoom(null);
    };
    const key = (e) => {
      if (e.key === "Escape") {
        if (zoom) setZoom(null);
        else if (c) back();
      }
    };
    window.addEventListener("popstate", handle);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("popstate", handle);
      window.removeEventListener("keydown", key);
    };
  }, [c, zoom]);
  useEffect(() => {
    document.title =
      (c ? c.name + " " + v.title : "大陆身份证 · 8 个产品") + " | CardAtlas";
  }, [c, v]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      copied(true);
      setTimeout(() => copied(false), 1800);
    } catch {
      prompt("复制此链接", location.href);
    }
  };
  const pick = (y, top = false) => {
    go(c, y, true);
    if (top) window.scrollTo(0, 0);
  };
  return (
    <div className="e-root">
      <div className="e-header">
        <div className="e-wrap">
          <button onClick={back} className="e-logo">
            <Layers />
            CardAtlas
          </button>
          <button
            onClick={() =>
              identityMode ? back() : location.assign("?scope=identity")
            }
            className="e-here"
          >
            身份证专题
          </button>
          {!window.identityImages && <a href="?view=table">对比表</a>}
          {!window.identityImages && <a href="./">全部卡库</a>}
          <a href="?page=guide#tutorials">开卡教程</a>
          <Ext to="https://cardwiki.net/">资料来源</Ext>
        </div>
      </div>
      {c ? (
        <Detail {...{ c, v, pick, setZoom, back, move: go, copy, done }} />
      ) : (
        <>
          <div className="e-banner">
            <div className="e-wrap">
              <span>CardWiki　/　原站筛选结果</span>
              <h1>大陆身份证选卡指南</h1>
              <p>
                8 个产品　·　{data.reduce((n, x) => n + x.versions.length, 0)}{" "}
                个展示版本　·　资料快照 2026 年 12 月 18 日
              </p>
            </div>
          </div>
          <div className="e-wrap e-body">
            <div className="e-notice">
              <Info />
              <div>
                <strong>原站筛选记录不等于当前申请资格</strong>
                <p>
                  6 个平台对中国或中国大陆设有限制。MPChat
                  的居民资格待确认，WOVIA
                  记录的是邮箱注册。没有一项可以保证仅凭大陆身份证获批。
                </p>
              </div>
            </div>
            <div className="e-ends">
              <h2>
                原站收录 <em>按原站顺序</em>
              </h2>
              <button onClick={() => view(!table)}>
                <Scale />
                {table ? "切换卡片" : "对比表格"}
              </button>
            </div>
            {table ? (
              <section className="e-table">
                <table>
                  <thead>
                    <tr>
                      {[
                        "产品",
                        "版本",
                        "原站评级",
                        "地区核对",
                        "卡段",
                        "开卡费",
                        "消费手续费",
                        "外汇费",
                        "返现",
                      ].map((x) => (
                        <th key={x}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((x) =>
                      x.versions.map((y) => (
                        <tr key={x.id + y.idx}>
                          <th>
                            <button onClick={() => go(x, y)}>{x.name}</button>
                          </th>
                          <td>
                            <button onClick={() => go(x, y)}>
                              {safeTitle(y.title)}
                            </button>
                          </td>
                          <td>{x.review?.grade || "—"}</td>
                          <td>{x.restricted ? "受限" : "待核实"}</td>
                          <td>{y.prefix[0] || "—"}</td>
                          {[y.fees.open, y.fees.spend, y.fees.fx, y.cash].map(
                            (z, i) => (
                              <td key={i}>{z[0] || "—"}</td>
                            ),
                          )}
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
              </section>
            ) : (
              <div className="e-grid">
                {data.map((x, i) => (
                  <button className="e-card" key={x.id} onClick={() => go(x)}>
                    <img
                      src={media(x.versions[0].image)}
                      alt={x.name + " 原站卡面"}
                    />
                    <div className="e-line">
                      <strong>{x.name}</strong>
                      <span className={x.restricted ? "stop" : ""}>
                        {x.restricted ? "地区受限" : "资格待确认"}
                      </span>
                    </div>
                    <small>
                      {x.versions.length} 个版本 ·
                      {[
                        ...new Set(
                          x.versions.flatMap((z) => z.network[0].split(" 或 ")),
                        ),
                      ].join(" / ")}
                    </small>
                    <div className="e-cost">
                      <div>
                        开卡费<b>{x.open}</b>
                      </div>
                      <div>
                        消费手续费<b>{x.spend}</b>
                      </div>
                    </div>
                    <div className="e-line e-tail">
                      核对 {x.date}
                      <ArrowRight />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
      <div className="e-end">
        <Channels />
        卡面及参考数据来自 CardWiki
        与银行官网，教程归原作者。内容仅供核对，不代办开卡。优惠不代表目前有效。
      </div>
      {zoom && (
        <div
          className="e-light"
          role="dialog"
          aria-label="卡面原图"
          onClick={() => setZoom(null)}
        >
          <button aria-label="关闭原图">
            <X />
          </button>
          <img src={media(zoom.image)} alt={c.name + " 卡面"} />
        </div>
      )}
    </div>
  );
}
