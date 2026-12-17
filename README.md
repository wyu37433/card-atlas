# CardAtlas · 卡片指南

一个可部署在任意子目录的中英文选卡工具，使用 React、Vite 和 Lucide。无需后端或 API 密钥。

[在线预览](https://guangtouqiang.lat/blog/cardatlas/) · [中国大陆产品](https://guangtouqiang.lat/blog/cardatlas/?region=CN) · [费用试算](https://guangtouqiang.lat/blog/cardatlas/?page=rank)

![桌面端实拍](docs/preview.webp)

## 本地启动

点击 GitHub 的 **Use this template** 创建自己的仓库。使用 Node.js 22.12+ 和 npm。

```sh
npm ci
npm run dev
```

浏览器访问 http://127.0.0.1:5196/ 。使用 `npm test` 运行数据和筛选测试，`npm run build` 生成静态文件，`npm run preview` 预览构建结果。部署时把 `dist/` 内全部文件放入站点目录，访问路径保留结尾的斜杠。若博客使用 Astro，可放入 `public/blog/cardatlas/`，在文章里链接 `/blog/cardatlas/`。

## 换成你自己的站点

* 在 [src/config.js](src/config.js) 换品牌名、博客地址、仓库地址与复核日期，同时更新 index.html 的标题和描述、public/mark.svg 与 public/hero.webp。仓库地址用于链接 GitHub Issues。
* 在 [src/cards.js](src/cards.js) 维护卡片。每条需要唯一 id，双语说明按中文和英文排列，sources 使用官方 HTTPS 地址。可选的 tutorial 指向自有图文或视频。新增卡面在 src/style.css 中用 id 设置渐变背景。
* open 为开卡费，monthly 为月费，fx 为外汇附加费百分数，2 表示 2%。未知值填 null，浮动或分档费用请在 notes 和 main.jsx 的 format 中说明。仅固定费率参与外汇排名，按用户输入的月消费额估算。新增跨币种收费时需统一币种再扩展开卡排序。
* uses 取 ai、daily、travel、wallet。services 和 documents 仅标记资料中可查到的线索。市场和卡组织选择在 src/main.jsx。购物场景是查阅分类，不代表商户认证或成功率。
* 示例深链有 `?scene=ai`、`?card=wise`、`?page=rank`、`?lang=en`。收藏和最多四张对比卡保存在 localStorage，同一浏览器内有效。

## 可选推广

默认 partners 为空，普通官方资料链接不带推广参数。仅在获得对应地区和渠道的推广许可后配置自己的公开链接，可以省略 code。下面是格式示例。

```js
partners: {
  wise: { url: "https://example.com/approved-link", code: "EXAMPLE" }
}
```

匹配的详情页会显示佣金提示和独立的推广按钮。点击派发浏览器事件 `atlas:referral`，其中 detail.id 是卡片 ID。默认不上传、不统计，不代表发生转化。有效转化和结算以合作方报表为准。禁止在前端写入私钥或访问令牌。

## 资料与边界

卡面是网页示意图，品牌和商标归各自权利人。公开费表可能变化，请核对具体地区和卡种。产品不办理开户，不收集证件或支付数据。所有示例均可替换，使用前请自行复核。仓库不含第三方网站的源码、卡库或推广码。
