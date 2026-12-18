import React, { useState, useRef, useEffect } from "react";
import {
  IdCard,
  BookUser,
  Wallet,
  TriangleAlert,
  Stamp,
  Check,
  Search,
  ChevronDown,
  ChevronRight,
  MapPin,
  Smartphone,
  Play,
  Globe,
  BookOpen,
  MonitorPlay,
} from "lucide-react";
import {
  docs,
  markets,
  shortcuts,
  source,
  makeIndex,
  mediaLinks,
} from "./discovery";
import { allProducts } from "./full";
import { cards } from "./cards";
import { Engraving, TileIcon } from "./LandingArt";
import { sortBy, toggle, initial, match } from "./model";
import { scenesList, alias } from "./profile";
import { Face } from "./Explorer";
const en = new URLSearchParams(location.search).get("lang") === "en";
const t = (a, b) => (en ? b : a);
const materials = [
  "中国身份证",
  "护照",
  "海外地址证明",
  "海外手机号",
  "海外签证",
];
const eng = [
  "Chinese ID",
  "Passport",
  "Address proof",
  "Mobile number",
  "Visa",
];
export function summary(keys) {
  const values = docs.map((d, i) =>
    keys.includes(d) ? t(materials[i].replace(/中国|海外/, ""), eng[i]) : "",
  );
  if (!keys.length) return t("选择证件", "Choose documents");
  return [
    values.slice(0, 2).filter(Boolean).join(" / ") || t("证件不限", "Any ID"),
    ...values.slice(2).filter(Boolean),
  ].join(" + ");
}
function useDrop() {
  const [opened, set] = useState(false),
    ref = useRef(null);
  useEffect(() => {
    if (!opened) return;
    function away(e) {
      if (!ref.current?.contains(e.target)) set(false);
    }
    function key(e) {
      if (e.key === "Escape") {
        set(false);
        ref.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
      document.removeEventListener("keydown", key);
    };
  }, [opened]);
  return { ref, opened, set };
}
export function Region({ market, choose }) {
  const { ref, opened, set } = useDrop();
  const [all, expand] = useState(false);
  const [query, search] = useState("");
  const code = market || "cn";
  const flag = (x) =>
    String.fromCodePoint(...[...x].map((a) => a.charCodeAt(0) + 127365));
  const label = (x) => (en ? markets[x].en : markets[x].name);
  const regions = (all || query ? Object.keys(markets) : shortcuts).filter(
    (x) =>
      [x, markets[x].en, markets[x].name]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div ref={ref} className="at-market">
      <button
        aria-expanded={opened}
        onClick={() => {
          search("");
          expand(false);
          set(!opened);
        }}
      >
        <span>
          {flag(code)} {label(code)}
          <span className="at-lang"> · {t("简中", "EN")}</span>
        </span>
        <ChevronDown />
      </button>
      {opened && (
        <div className="at-menu">
          <b>
            <Globe />
            {t("国家 / 地区与语言", "Market & language")}
          </b>
          <div className="at-choices">
            {["zh", "en"].map((l, i) => (
              <button
                key={l}
                aria-pressed={!!i === en}
                onClick={() => {
                  const u = new URL(location.href);
                  u.searchParams.set("lang", l);
                  location.assign(u);
                }}
              >
                {i ? "English" : "简体中文"}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            aria-label={t("搜索国家或地区", "Search regions")}
            placeholder={t("搜索国家或地区", "Search regions")}
            onChange={(e) => search(e.target.value)}
          />
          <div className="at-countries">
            {!regions.length && (
              <span>{t("没有匹配的地区", "No matches")}</span>
            )}
            {regions.map((x) => (
              <button
                key={x}
                data-region={x}
                aria-pressed={x === code}
                onClick={() => {
                  choose(x);
                  set(false);
                  expand(false);
                }}
              >
                {flag(x)} {label(x)}
              </button>
            ))}
          </div>
          <button
            hidden={!!query}
            className="at-expand"
            onClick={() => expand(!all)}
          >
            {all
              ? t("仅看常用地区", "Popular markets")
              : t("展开全部 57 个国家 / 地区", "Show all 57 markets")}
          </button>
        </div>
      )}
    </div>
  );
}
export function Risk({ more }) {
  const { ref, opened, set } = useDrop();
  return (
    <div ref={ref} className="at-risk">
      <button
        className="at-warning"
        aria-expanded={opened}
        onClick={() => set(!opened)}
      >
        <TriangleAlert />
        {t("风险提示", "Risks")}
      </button>
      {opened && (
        <div
          className="at-menu"
          role="region"
          aria-label={t("风险提示", "Risks")}
        >
          <b>{t("申请前先核对", "Before you apply")}</b>
          <p>
            {t(
              "接受中国身份证，不代表向大陆居民开放。请核实发卡方、居住地要求和资金保障，留意冻结、拒付及停服风险。",
              "ID checks and residency are separate. Verify the issuer and check for risks of account freezes, declined payments or closure.",
            )}
          </p>
          <button
            onClick={() => {
              set(false);
              more();
            }}
          >
            {t("查看完整提示", "More information")}
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}

const payName = (k) =>
  t(
    k,
    alias[k] ||
      {
        "美区 Apple ID": "US Apple ID",
        "新加坡区 Apple ID": "SG Apple ID",
        "Telegram 会员": "Telegram Premium",
      }[k] ||
      k,
  );
const payOptions = ["", ...scenesList].map((k) => ({
  value: alias[k] || k,
  name: k ? payName(k) : t("什么都行", "Any service"),
}));

function Choice({ label, value, icon: Icon, cls, children }) {
  const { ref, opened, set } = useDrop();
  const id = React.useId();
  const close = () => {
    set(false);
    ref.current.querySelector("button").focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!opened) return;
    const menu = ref.current.querySelector(".at-menu");
    const bottom = menu.getBoundingClientRect().bottom;
    if (bottom > innerHeight - 12)
      window.scrollBy({ top: bottom - innerHeight + 12, behavior: "instant" });
  }, [opened]);
  return (
    <div ref={ref} className={"at-choice " + cls}>
      <button
        type="button"
        className="at-summary"
        aria-expanded={opened}
        aria-controls={opened ? id : undefined}
        onKeyDown={(e) => {
          if (e.key !== "ArrowDown") return;
          e.preventDefault();
          set(true);
          requestAnimationFrame(() => {
            const menu = ref.current?.querySelector(".at-menu");
            (
              menu?.querySelector("input:checked, [aria-pressed=true]") ||
              menu?.querySelector("input, button")
            )?.focus();
          });
        }}
        onClick={() => set(!opened)}
      >
        <Icon />
        <span>
          <small>{label}</small>
          <strong title={value}>{value}</strong>
        </span>
        <ChevronDown />
      </button>
      {opened && (
        <div
          id={id}
          onKeyDown={(e) => {
            if (
              !["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(
                e.key,
              )
            )
              return;
            const nodes = [
              ...e.currentTarget.querySelectorAll("button:enabled, input"),
            ];
            const start = nodes.indexOf(e.target);
            const columns = cls === "at-pay" ? 2 : 1;
            const step = {
              ArrowLeft: -1,
              ArrowRight: 1,
              ArrowDown: start === 0 ? 1 : columns,
              ArrowUp: start === 1 ? -1 : -columns,
            }[e.key];
            e.preventDefault();
            nodes[
              Math.max(0, Math.min(nodes.length - 1, start + step))
            ]?.focus();
          }}
          className={"at-menu " + (cls === "at-id" ? "at-docs" : "at-services")}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}

export function Finder({ f, submit }) {
  const abroad = f.market && f.market !== "cn";
  const [picked, pick] = useState(
    f.materials ? f.materials.split(",") : ["idCard"],
  );
  const [pay, select] = useState(f.service);
  useEffect(() => {
    pick(f.materials ? f.materials.split(",") : ["idCard"]);
    select(f.service);
  }, [f.materials, f.service, f.market]);
  const keys = abroad ? "" : docs.filter((k) => picked.includes(k)).join(",");
  const filter = {
    ...initial,
    market: f.market || "cn",
    materials: keys,
    service: pay,
  };
  const count = cards.filter((c) => match(c, filter, [])).length;
  const valid = abroad || picked.some((k) => docs.slice(0, 2).includes(k));
  return (
    <section className="at-hero">
      <Engraving />
      <div className="wrap">
        <h1>
          {abroad
            ? (en ? markets[f.market].en : markets[f.market].name) +
              t(" · 虚拟卡指南", " · Card guide")
            : t("大陆身份能开哪些虚拟卡？", "Which card fits your needs?")}
          <span>
            {t(
              "门槛、费用、能付什么，一页看清",
              "Compare fees and payment options",
            )}
          </span>
        </h1>
        <p>
          {t(
            "按证件和支付场景筛选，查看开卡费用、卡段和申请教程。",
            "Choose a payment service to explore card fees, BINs and guides.",
          )}
        </p>
        <form
          className="at-finder"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) submit(keys, pay);
          }}
        >
          {!abroad && (
            <Choice
              label={t("我有", "I have")}
              value={summary(picked)}
              icon={IdCard}
              cls="at-id"
            >
              {(close) => (
                <>
                  {docs.map((k, i) => {
                    const Icon = [IdCard, BookUser, MapPin, Smartphone, Stamp][
                      i
                    ];
                    return (
                      <React.Fragment key={k}>
                        {i === 0 && (
                          <small>
                            {t(
                              "证件（可选一项或两项）",
                              "Documents · choose either or both",
                            )}
                          </small>
                        )}
                        {i === 2 && (
                          <small>
                            {t("我还有（没有就不勾）", "Additional documents")}
                          </small>
                        )}
                        <label>
                          <input
                            type="checkbox"
                            checked={picked.includes(k)}
                            onChange={() => pick(toggle(picked, k))}
                          />
                          <Icon />
                          {t(materials[i], eng[i])}
                          <Check />
                        </label>
                      </React.Fragment>
                    );
                  })}
                  <button type="button" disabled={!valid} onClick={close}>
                    {valid
                      ? t(
                          "选好了 · 匹配 " + count + " 张",
                          "Done · " + count + " matches",
                        )
                      : t("请选择身份证或护照", "Select an ID or passport")}
                  </button>
                </>
              )}
            </Choice>
          )}
          <Choice
            label={t("想付", "For")}
            value={payOptions.find((x) => x.value === pay)?.name || pay}
            icon={Wallet}
            cls="at-pay"
          >
            {(close) => (
              <>
                <small>{t("选择支付场景", "Payment service")}</small>
                {payOptions.map(({ value, name }) => (
                  <button
                    key={value}
                    type="button"
                    data-pay={value}
                    aria-pressed={value === pay}
                    onClick={() => {
                      select(value);
                      close();
                    }}
                  >
                    {name}
                    {value === pay && <Check />}
                  </button>
                ))}
              </>
            )}
          </Choice>
          <button type="submit" disabled={!valid}>
            <Search />
            {t("找卡", "Find")}
          </button>
        </form>
        <div className="at-match" aria-live="polite">
          {!valid ? (
            t("请至少选择一种身份证件", "Choose an ID or passport")
          ) : count ? (
            <>
              <strong>
                {t("匹配 ", "")} {count}
                {t(" 张卡", " matches")}
              </strong>
              <span>
                {t(
                  "申请前请核对居住地要求",
                  "Check residency rules before applying",
                )}
              </span>
            </>
          ) : (
            t(
              "暂无匹配，试试其他支付场景",
              "No matches. Try another payment service.",
            )
          )}
        </div>
      </div>
    </section>
  );
}
function Out({ url, children, cls = "" }) {
  return url ? (
    <a className={cls} href={url} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : null;
}
export function Channels() {
  return (
    <div className="at-channels">
      <span>{t("教程作者", "Creator")} · 星环无限 Rinfinity</span>
      <Out url={source.bili}>B 站主页 ↗</Out>
      <Out url={source.youtube}>YouTube ↗</Out>
      <Out url={source.blog}>{t("作者博客", "Blog")} ↗</Out>
      <Out url={source.guides}>{t("图文开卡教程库", "Tutorials")} ↗</Out>
    </div>
  );
}
export function Basics({ home = false }) {
  return (
    <div className="at-band">
      <div className="wrap">
        <div>
          <div className="at-basics-title">
            <b>{t("新手先看这 3 条", "Start with these guides")}</b>
            {home && (
              <a
                href={
                  "?page=guide&media=bili" +
                  (en ? "&lang=en" : "") +
                  "#tutorials"
                }
              >
                <MonitorPlay /> B 站教程
              </a>
            )}
          </div>
          <p>
            {t(
              "了解充值和开户所需材料，第三方教程可能含推广信息。",
              "External guides may contain promotions. Check local restrictions.",
            )}
          </p>
        </div>
        {[
          [
            "basics",
            "USDT 新手入门",
            "YouTube · 新手视频",
            "USDT basics",
            "Video · YouTube",
          ],
          [
            "address",
            "要海外地址证明？",
            "Quppy · PDF 导出指南",
            "Proof of address",
            "Quppy guide",
          ],
          [
            "phone",
            "要海外手机号？",
            "DITO eSIM · 使用指南",
            "Overseas number",
            "DITO eSIM guide",
          ],
        ].map(([key, a, b, c, d]) => (
          <Out key={key} url={source[key]}>
            <TileIcon kind={key} />
            <span>
              <b>{t(a, c)}</b>
              <small>{t(b, d)}</small>
            </span>
            <ChevronRight />
          </Out>
        ))}
      </div>
    </div>
  );
}
const index = makeIndex(
  [...allProducts].sort((a, b) => (a.identity ? 0 : 1) - (b.identity ? 0 : 1)),
);
export function TutorialLinks({ links }) {
  const { bili, video, blogUrl } = mediaLinks(links);
  return (
    <div className="at-links">
      <Out cls="at-bili" url={bili}>
        <MonitorPlay />B 站教程
      </Out>
      <Out url={video}>
        <Play />
        YouTube
      </Out>
      <Out url={blogUrl}>
        <BookOpen />
        {t("图文教程", "Article")}
      </Out>
    </div>
  );
}
export function TutorialIndex() {
  const [tab, set] = useState(() => {
    const key = new URLSearchParams(location.search).get("media");
    return ["video", "bili", "blogUrl"].includes(key) ? key : "all";
  });
  function select(key) {
    const url = new URL(location.href);
    if (key === "all") url.searchParams.delete("media");
    else url.searchParams.set("media", key);
    history.replaceState({}, "", url);
    set(key);
  }
  const data = index.filter((x) => tab === "all" || x[tab]);
  return (
    <section className="at-index">
      <Channels />
      <div className="at-choices">
        {Object.entries({
          all: t("全部", "All"),
          bili: "B 站",
          video: "YouTube",
          blogUrl: t("图文", "Articles"),
        }).map(([k, label]) => (
          <button key={k} aria-pressed={tab === k} onClick={() => select(k)}>
            {label} {index.filter((x) => k === "all" || x[k]).length}
          </button>
        ))}
      </div>
      {data.map((row) => (
        <div className="at-tutorial" key={row.title}>
          <a
            href={
              "?page=guide&media=" +
              tab +
              "&card=" +
              row.id +
              "&version=" +
              row.idx
            }
          >
            {row.title}
            <ChevronRight />
          </a>
          <TutorialLinks links={row} />
        </div>
      ))}
    </section>
  );
}
const featured = cards.filter((c) => c.profile?.tested && c.profile.rank <= 18);
export function Showcase({ open, quick }) {
  const [sort, set] = useState("rank");
  return (
    <section className="at-featured">
      <div className="row">
        <h2>
          {t("原站站长实测", "Tested by CardWiki")}{" "}
          <span>
            {featured.length} {t("张", "cards")}
          </span>
        </h2>
        <a href="#ranking">{t("全部卡片排行 ↓", "View rankings ↓")}</a>
      </div>
      <div className="at-choices">
        {Object.entries({
          rank: t("站长推荐", "Source rank"),
          latest: t("最新上新", "Newest"),
          rebate: t("返现最高", "Cashback"),
          open: t("开卡最便宜", "Opening fee"),
        }).map(([key, label]) => (
          <button
            key={key}
            aria-pressed={sort === key}
            onClick={() => set(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="at-deck">
        {[...featured].sort(sortBy(sort)).map((c) => (
          <div key={c.id}>
            <button className="at-open" onClick={() => open(c, 0)}>
              <Face c={c} />
              <b>{c.name.split("|")[0]}</b>
              <span>
                {t("开卡费", "Opening fee")}{" "}
                <strong>
                  {c.open === 0
                    ? t("免费", "Free")
                    : (c.open ?? t("待核实", "Check terms"))}
                </strong>
              </span>
              <span>
                {t("证件记录", "Documents")}{" "}
                <strong>
                  {c.id === "wovia"
                    ? t("邮箱注册", "Email")
                    : c.profile.kyc.idCard?.[0].startsWith("可用")
                      ? t("身份证", "ID")
                      : t("护照", "Passport")}
                </strong>
              </span>
            </button>
            <div className="row">
              <small>
                {c.status === "conflict"
                  ? t("地区受限", "Restricted")
                  : c.profile.versions.length + t(" 个版本", " versions")}
              </small>
              <button onClick={() => quick(c)}>
                {t("速览", "Preview")}
                <ChevronRight />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
