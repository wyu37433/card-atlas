# CardAtlas · 卡片指南

一个可部署在任意子目录的中英文选卡工具，使用 React、Vite 和 Lucide。无需后端或 API 密钥。

[在线预览](https://guangtouqiang.lat/blog/cardatlas/) · [中国大陆产品](https://guangtouqiang.lat/blog/cardatlas/?region=CN) · [费用试算](https://guangtouqiang.lat/blog/cardatlas/?page=rank)

![桌面端实拍](docs/preview.webp)

## 数据范围

2026-12-18 整理了 [CardWiki](https://cardwiki.net/) 公开目录中的 270 个产品、301 个卡种，另保留 5 个独立产品。产品和子卡分别计数。参考目录的名称、分类和部分费用线索整理在 [directory.json](src/directory.json)，由 cards.js 按 id 合并独立维护的条目。子卡数组依次为名称、第三方是否标为大陆受限、可选的参考价格。更新后请同步调整测试中的快照数量。

[大陆身份证线索](https://guangtouqiang.lat/blog/cardatlas/?scope=identity) 包含 1 项待确认、6 项与官方限制冲突。证件签发地、国籍和常住地分别核对。其余产品可使用 `?scope=directory` 查看。原目录的可用性记录只作线索，产品收录不代表仍在发卡、可在特定地区使用或接受推广。标为待核实的内容不得视作已通过官方验证。费率试算仅使用单独维护的固定费率。

## 卡面、表格和子卡

- [表格和卡片视图](https://guangtouqiang.lat/blog/cardatlas/) 共用同一组筛选条件。按 BIN、地区或卡名搜索，可按评级、时间、开卡费、标称返现等排序。桌面最多并排对比 4 个产品。通过列头下拉框切换子卡，进入详情可复制指定版本的链接。
- [国际版](https://guangtouqiang.lat/blog/cardatlas/?scope=global) 为目录中 43 个产品的附加资料。打开详情，展开国际版分档查看不同市场的费用。卡种、费用、等级、支付场景等参考字段保存在 [profiles.json](src/profiles.json)。来源标记沿用参考资料的分类，未独立验证每项实测或评级。英文界面保留部分中文资料原文。
- [新手指南](https://guangtouqiang.lat/blog/cardatlas/?page=guide) 使用自行编写的说明。外部教程归原作者所有，跳转后可能出现第三方推广信息。
- 在 [public/faces](public/faces) 中按固定文件名更换卡面。主版本为 `id.webp`，从第二个版本起为 `id-1.webp`、`id-2.webp`。例如 [无界卡](https://guangtouqiang.lat/blog/cardatlas/?card=mp&version=1) 对应 mp-1.webp。建议输出 856 × 540 像素、圆角透明背景的 WebP。所有配图仅用于识别产品，采用生成图、旧素材与程序绘制的样张，无法代表实际发卡设计。不要提交含账户信息的照片。
- 反馈入口会前往 GitHub Issues 供用户自行提交。维护者核对后在 [feedback.json](src/feedback.json) 添加匿名数据，例如 `{"id":"mp","version":"云影卡","date":"2026-12-01","success":true}`。当前数组为空，仅统计近 90 天内的记录。请勿录入任何个人资料。新增条目后同步更新测试快照。

## 本地启动

点击 GitHub 的 **Use this template** 创建自己的仓库。使用 Node.js 22.12+ 和 npm。

```sh
npm ci
npm run dev
```

浏览器访问 http://127.0.0.1:5196/ 。使用 `npm test` 运行数据和筛选测试，`npm run build` 生成静态文件，`npm run preview` 预览构建结果。部署时把 `dist/` 内全部文件放入站点目录，访问路径保留结尾的斜杠。若博客使用 Astro，可放入 `public/blog/cardatlas/`，在文章里链接 `/blog/cardatlas/`。

## 换成你自己的站点

* 在 [src/config.js](src/config.js) 换品牌名、博客地址、仓库地址与复核日期，同时更新 index.html 的标题和描述、public/mark.svg 与 public/hero.webp。仓库地址用于链接 GitHub Issues。
* 在 [src/cards.js](src/cards.js) 维护卡片。每条需要唯一 id，双语说明按中文和英文排列，sources 使用官方 HTTPS 地址。可选的 tutorial 指向自有图文或视频。新卡面放在 public/faces 目录，详见下文。
* open 为开卡费，monthly 为月费，fx 为外汇附加费百分数，2 表示 2%。未知值填 null，浮动或分档费用请在 notes 和 main.jsx 的 format 中说明。仅固定费率参与外汇排名，按用户输入的月消费额估算。新增跨币种收费时需统一币种再扩展开卡排序。
* uses 取 ai、daily、travel、wallet。services 和 documents 仅标记资料中可查到的线索。市场和卡组织选择在 src/main.jsx。购物场景是查阅分类，不代表商户认证或成功率。
* 示例深链有 `?scene=ai`、`?card=wise`、`?page=rank`、`?lang=en`。收藏和最多四张对比卡保存在 localStorage，同一浏览器内有效。

## 可选推广

默认 partners 为空，普通官方资料链接不带推广参数。仅在获得对应地区和渠道的推广许可后配置自己的公开链接，可以省略 code。下面是格式示例。

```js
partners: {
  example: { url: "https://example.com/approved-link", code: "EXAMPLE" }
}
```

受限或暂停的产品及受限版本不显示推广入口。参考条目另需自行完成投放范围核验后显式设置 approved 为 true。此开关不提供地区隔离。匹配的详情页会显示佣金提示和独立的推广按钮。点击派发浏览器事件 `atlas:referral`，其中 detail.id 是卡片 ID。默认不上传、不统计，不代表发生转化。有效转化和结算以合作方报表为准。禁止在前端写入私钥或访问令牌。

## 资料与边界

卡面是网页示意图，品牌和商标归各自权利人。公开费表可能变化，请核对具体地区和卡种。产品不办理开户，不收集证件或支付数据。所有示例均可替换，使用前请自行复核。仓库未收录第三方网页源码或推广码。
