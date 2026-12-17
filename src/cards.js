import { enrich } from "./profile.js";
const original = [
  {
    id: "bybit",
    name: "Bybit",
    region: "AP",
    network: "Visa / Mastercard",
    type: "crypto",
    open: 0,
    monthly: 0,
    fx: 2,
    uses: ["daily", "travel"],
    eligibility: [
      "亚太版仅限符合资格的账户，先在 App 确认所在地区和身份验证要求。",
      "Check APAC eligibility and identity requirements in the app.",
    ],
    notes: [
      "虚拟卡暂免开卡费，实体卡另计。非结算币消费按卡组织汇率加收 2%，若自动卖出数字资产，另有 0.9% 转换费。",
      "Virtual issuance is currently waived. Physical cards cost extra. Crypto conversion can add 0.9% on top of currency exchange.",
    ],
    sources: [
      "https://www.bybit.com/help-center/article/Fees-and-Spending-Limits-Bybit-Card",
    ],
  },
  {
    id: "wise",
    services: ["Apple Pay", "Google Pay"],
    name: "Wise",
    region: "UK",
    network: "Visa / Mastercard",
    type: "debit",
    open: 0,
    monthly: 0,
    fx: null,
    uses: ["ai", "daily", "travel", "wallet"],
    eligibility: [
      "英国个人账户，完成本人身份和居住地核验。在 Cards 中选择数字卡。",
      "Verified UK personal account. Choose a digital card under Cards.",
    ],
    notes: [
      "数字卡免费，实体卡另行收费。已有对应币种余额可直接扣款，否则按货币对实时计费。支持 Apple Pay 和 Google Pay。",
      "Physical cards cost extra. Spend from matching balances or check the live conversion quote. Apple Pay and Google Pay available.",
    ],
    sources: [
      "https://wise.com/gb/pricing/card-fees",
      "https://wise.com/gb/travel-money/british-pound-card",
    ],
  },
  {
    id: "revolut",
    name: "Revolut",
    region: "UK",
    network: "Visa / Mastercard",
    type: "debit",
    open: 0,
    monthly: 0,
    fx: null,
    uses: ["ai", "daily", "travel"],
    eligibility: [
      "英国 Standard 个人账户。订阅请核对可重复扣款的卡号。",
      "UK Standard personal account. Check that the card supports recurring payments.",
    ],
    notes: [
      "工作日每月前 £1,000 换汇免额外费用，超额部分收 1%。周末换汇另收 1%，时间以官方定义为准。",
      "£1,000 monthly weekday exchange allowance. A 1% fair usage fee applies above it. Weekend exchange adds 1%.",
    ],
    sources: [
      "https://www.revolut.com/legal/standard-fees/",
      "https://help.revolut.com/help/profile-and-plan/my-plan-benefits/revolut-plans1/standard-plan/",
    ],
  },
  {
    id: "poke",
    services: ["Alipay", "WeChat Pay", "PayPal"],
    documents: ["passport"],
    name: "PokePay",
    region: "CHECK",
    network: "Visa",
    type: "crypto",
    open: "5 USDT+",
    monthly: null,
    fx: null,
    uses: ["daily", "wallet"],
    eligibility: [
      "先在官方 App 核对开放地区和 KYC 证件清单。",
      "Check available regions and KYC documents in the official app.",
    ],
    notes: [
      "官网起价涵盖多种产品，具体卡种需另查。列有微信支付、支付宝和 PayPal。跨境交易费和换汇成本要分开核对。",
      "Advertised starting price across products. WeChat Pay, Alipay and PayPal are listed. Check FX separately from cross-border fees.",
    ],
    sources: [
      "https://www.pokepay.cc/hk/personal.html",
      "https://www.pokepay.cc/faq.html",
    ],
  },
  {
    id: "monzo",
    name: "Monzo",
    region: "UK",
    network: "Mastercard",
    type: "debit",
    open: 0,
    monthly: 0,
    fx: 0,
    uses: ["daily", "ai", "travel"],
    eligibility: [
      "英国个人账户。基础套餐可创建一张免费虚拟卡。",
      "UK personal account. One free virtual card on the basic plan.",
    ],
    notes: [
      "可绑定独立预算账户管理续费。外币刷卡采用 Mastercard 汇率，取现规则另计。",
      "Assign a Pot for subscriptions. Purchases use the Mastercard exchange rate. ATM limits are separate.",
    ],
    sources: [
      "https://monzo.com/help/monzo-extra/virtual-cards-what",
      "https://monzo.com/help/travelling/understanding-fees",
    ],
  },
  {
    id: "bitget",
    services: ["Apple Pay", "Google Pay"],
    documents: ["passport", "id"],
    name: "Bitget Wallet",
    region: "AP",
    network: "Visa",
    type: "crypto",
    open: null,
    monthly: 0,
    fx: 1.7,
    uses: ["daily", "travel", "wallet"],
    eligibility: [
      "仅限已开放的亚太市场，核对当地身份证件或护照要求。",
      "Eligible APAC markets only. Check local ID or passport requirements.",
    ],
    notes: [
      "非美元交易另收 1.7%，还可能产生 0.05% 至 0.2% 的资产转换费和网络费用。支持 Apple Pay、Google Pay。",
      "Non-USD payments add 1.7%. Allow for 0.05–0.2% asset conversion and possible gas fees. Supports Apple Pay and Google Pay.",
    ],
    sources: [
      "https://web3.bitget.com/es-ES/helpCenter/431",
      "https://web3.bitget.com/en-GB/blog/articles/bitget-wallet-card-asia-pacific",
    ],
  },
  {
    id: "ccb",
    name: "龙卡 e 付卡|CCB ePay",
    region: "CN",
    network: "UnionPay / Visa / Mastercard",
    type: "credit",
    open: null,
    monthly: "annual",
    fx: 0,
    uses: ["daily", "travel"],
    eligibility: [
      "建行网络信用卡，需通过银行授信审核。先确认当前可申请卡种。",
      "Digital credit card subject to CCB approval and availability.",
    ],
    notes: [
      "按产品页，外币交易折算人民币入账，免外汇兑换手续费。年费标价 580 元，有效期内减免，申请时复核优惠。",
      "Foreign purchases are billed in CNY with conversion fees waived. Check the advertised waiver of the CNY 580 annual fee.",
    ],
    sources: ["https://creditcard.ccb.com/creditCard/20151221_1450666261.html"],
  },
  {
    id: "boc",
    documents: ["id"],
    name: "长城跨境通|BOC Global",
    region: "CN",
    network: "Visa / Mastercard",
    type: "physical",
    open: null,
    monthly: null,
    fx: 0,
    uses: ["daily", "travel"],
    eligibility: [
      "本人携有效身份证件向中国银行境内网点咨询。此项为实体借记卡。",
      "Physical debit card. Bring valid ID to a Bank of China branch in mainland China.",
    ],
    notes: [
      "支持多币种余额扣账。产品页列明免货币转换手续费，仍需核对汇率和境外 ATM 费用。",
      "Multi-currency balances. Conversion fee waived per product page. Check the exchange rate and overseas ATM costs separately.",
    ],
    sources: [
      "https://www.bankofchina.com/bcservice/bc2/201704/t20170426_9329829.html",
    ],
  },
  {
    id: "icbc",
    name: "工银无界|ICBC Digital",
    region: "CN",
    network: "UnionPay",
    type: "credit",
    open: null,
    monthly: "annual",
    fx: null,
    uses: ["daily"],
    eligibility: [
      "工行无界白金数字信用卡，需银行审核，主卡申请。",
      "ICBC digital platinum credit card. Primary applicant subject to approval.",
    ],
    notes: [
      "适合核对银联线上受理场景。官方列明消费满 5 笔或 5,000 元的当年年费减免条件。",
      "Check UnionPay acceptance. Annual fee waiver listed for 5 payments or CNY 5,000 spent in the year.",
    ],
    sources: [
      "https://www.icbc.com.cn/ICBC/%E7%89%A1%E4%B8%B9%E5%8D%A1/%E5%8D%A1%E7%89%87%E4%B8%96%E7%95%8C/%E6%95%B0%E5%AD%97%E5%8D%A1%E7%B3%BB%E5%88%97/%E5%B7%A5%E9%93%B6%E6%97%A0%E7%95%8C%E7%99%BD%E9%87%91%E6%95%B0%E5%AD%97%E5%8D%A1/%E5%B7%A5%E9%93%B6%E6%97%A0%E7%95%8C%E7%99%BD%E9%87%91%E6%95%B0%E5%AD%97%E5%8D%A1.htm",
    ],
  },
  {
    id: "starling",
    name: "Starling",
    region: "UK",
    network: "Mastercard",
    type: "debit",
    open: 0,
    monthly: 0,
    fx: 0,
    uses: ["ai", "daily", "travel"],
    eligibility: [
      "英国个人或联名活期账户，在 Space 中创建。",
      "Use a Space in a UK personal or joint current account.",
    ],
    notes: [
      "虚拟卡直接从对应分区扣款。银行不对 Mastercard 消费汇率额外加价。",
      "The card draws on its Space. No bank markup on Mastercard purchase rates.",
    ],
    sources: [
      "https://www.starlingbank.com/features/virtual-cards/",
      "https://www.starlingbank.com/resources/tools/currency-calculator/",
    ],
  },
  {
    id: "crypto",
    name: "Crypto.com",
    region: "EU",
    network: "Visa",
    type: "crypto",
    open: null,
    monthly: null,
    fx: null,
    uses: ["daily", "travel"],
    eligibility: [
      "欧洲住址对应的 Basic 预付卡，需核对居住地和卡等级。",
      "Basic prepaid card for European residential addresses. Check your market and tier.",
    ],
    notes: [
      "非欧元消费按商户区域区分。欧盟及英国境内 0.2%，其余地区 2%。另有休眠等费用。",
      "Non-EUR purchases cost 0.2% in the EU and UK or 2% elsewhere. Inactivity and other fees can apply.",
    ],
    sources: [
      "https://help.crypto.com/en/articles/5977463-crypto-com-prepaid-visa-card-fees-and-limits-europe-for-users-with-a-residential-address-in-europe",
      "https://help.crypto.com/en/articles/5199888-virtual-card",
    ],
  },
  {
    id: "coinbase",
    name: "Coinbase",
    region: "US",
    network: "Visa",
    type: "crypto",
    open: 0,
    monthly: null,
    fx: null,
    uses: ["daily"],
    eligibility: [
      "美国居民（夏威夷除外），需通过 Coinbase 身份审核。",
      "US residents except Hawaii. Coinbase verification required.",
    ],
    notes: [
      "申请免费，通过后可用虚拟卡。使用数字资产消费时留意卖出价差和税务影响。",
      "No application fee. Virtual access after approval. Check conversion spread and tax implications before spending crypto.",
    ],
    sources: [
      "https://help.coinbase.com/en/coinbase/trading-and-funding/coinbase-card/cb-card-apply",
      "https://help.coinbase.com/en/coinbase/trading-and-funding/coinbase-card/use-cb-card",
    ],
  },
];

import directory from "./directory.json" with { type: "json" };
const ids = new Set(directory.map((item) => item.id));
const fallback = {
  passport: [
    "第三方记录需要护照，居住地与证件要求须另核对。",
    "Passport reported. Verify residency separately.",
  ],
  closed: [
    "第三方列为大陆受限或暂停办理，未确认恢复，请勿据此提交资料。",
    "Reported restricted or suspended. No confirmed reopening.",
  ],
  unknown: [
    "暂未查到大陆居民可申请的可靠证据。",
    "Mainland resident eligibility is unconfirmed.",
  ],
};
const explanations = {
  mp: [
    "云影与无界开卡费不同。卡组织汇率不含另计的交易费。实体卡寄送与大陆线下消费另有限制。",
    "Issuance varies by tier. Transaction fees may apply separately. Delivery and in-person use are restricted.",
  ],
  musewallet: [
    "不同卡种分开核算。订阅卡 35 USDT 中含预存余额 25 USDT。",
    "Different tiers have different costs. The 35 USDT subscription tier includes 25 USDT in balance.",
  ],
  roogoo: [
    "参考价按非首卡列示，首张虚拟卡或减免，保证金及月费按卡种另计。",
    "Reference prices exclude first-card discounts, deposits and monthly fees.",
  ],
  gate: [
    "星号是保证金参考值，非开卡费。不同卡种非美元交易有不同费率。",
    "The asterisk identifies a deposit, not an issuance fee. FX pricing depends on the tier.",
  ],
  payfun: [
    "流光与黑曜有不同版本。斜杠前后分别为虚拟和实体卡参考价，活动减免需单独确认。",
    "Prices separated by a slash indicate virtual and physical tiers. Confirm promotional waivers.",
  ],
  "wirex-one": [
    "参考资料列首充约 $50，充值和发卡费需分别核算。",
    "Reported initial funding of $50. Confirm issuance charges separately.",
  ],
  cashi: [
    "参考资料列首充约 $5。充值余额与开卡费不同。",
    "Reported initial funding of $5. Confirm issuance charges separately.",
  ],
};
const docNames = {
  地址证明: "address proof",
  境外号码: "overseas phone",
  签证: "visa",
};
function entry(item) {
  const existing = original.find((c) => c.id === item.id);
  const { status, id, requirements = [] } = item;
  const docs =
    status === "passport"
      ? ["passport"]
      : ["lead", "conflict", "plus"].includes(status)
        ? ["id"]
        : [];
  const eligibility = item.detail || fallback[status];
  const notes = explanations[id] || [
    "费用仅供查阅，空缺项不能按零计算。请核实对应市场、身份要求、费用和当前服务状态。",
    "Check current terms, fees, availability and market. Unknown fees do not mean free.",
  ];
  const c = {
    region: "CHECK",
    type: "unverified",
    uses: [],
    monthly: null,
    fx: null,
    open: null,
    ...item,
    ...existing,
  };
  c.documents = [...new Set([...docs, ...(existing?.documents || [])])];
  c.services = [
    ...new Set([...(item.services || []), ...(existing?.services || [])]),
  ];
  c.uses = [...new Set([...(item.uses || []), ...(existing?.uses || [])])];
  c.eligibility = eligibility.map(
    (s, i) =>
      s +
      (requirements.length
        ? i
          ? " Also check " +
            requirements.map((x) => docNames[x]).join(", ") +
            "."
          : " 另核对" + requirements.join("、") + "。"
        : "") +
      (existing ? " " + existing.eligibility[i] : ""),
  );
  c.notes = existing?.notes || notes;
  c.reference = "https://cardwiki.net/card/" + item.ref + "/";
  c.sources = [
    ...new Set([
      ...(item.sources || []),
      ...(existing?.sources || []),
      c.reference,
    ]),
  ];
  return c;
}
const priority = [
  "mp",
  "boc",
  "ccb",
  "icbc",
  "payfun",
  "poke",
  "musewallet",
  "bybit",
  "roogoo",
  "gate",
  "infini",
  "bitget",
  "wise",
  "monzo",
  "revolut",
  "starling",
];
const position = (c) =>
  priority.includes(c.id) ? priority.indexOf(c.id) : priority.length;
export const cards = [
  ...directory.map(entry).map(enrich),
  ...original.filter((c) => !ids.has(c.id)),
].sort((a, b) => position(a) - position(b));
