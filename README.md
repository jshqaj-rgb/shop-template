# shop-template

Vite + React + Tailwind 的商城前端模板，数据全部走 `shop-edge` 网关的远程 SDK。
复制这个目录就能开一个新站，改品牌名和商品展示即可。

## 3 步跑起来

```bash
cp .env.example .env.local   # 填 VITE_SITE_KEY / VITE_GATEWAY_URL
npm install
npm run dev                  # http://localhost:3001
```

`.env.local` 三个必填项：

| 变量 | 说明 |
|---|---|
| `VITE_SITE_KEY` | 后台「接入站点」新建站点时生成的 `sk_live_...`，只显示一次 |
| `VITE_GATEWAY_URL` | `https://shop-edge.jshqaj.workers.dev` |
| `VITE_STORE_NAME` | 店铺名，显示在导航栏和标题 |
| `VITE_META_PIXEL_ID` | 可选，填了才加载 Meta Pixel |

## 新建一个站

1. 打开后台 `/sites` → 新建站点，填名称、商户、域名（本地开发加 `http://localhost:3001`）。
2. 复制生成的 key 填进 `.env.local` 的 `VITE_SITE_KEY`。
3. 权限按需勾选：`products:read` 必选；要下单再勾 `orders:create`。

## 部署到 Cloudflare Pages

- 构建命令：`npm run build`
- 输出目录：`dist`
- `public/_redirects` 已带 `/* /index.html 200`（SPA 回退），不用额外配。

## 目录

```
src/
  lib/shop.ts        动态加载远程 SDK，create({ siteKey, apiBase })
  lib/attribution.ts fbclid / utm 落地参数，存 sessionStorage
  lib/pixel.ts       Meta Pixel（可选）
  lib/money.ts       人民币格式化
  store/cart.tsx     购物车（localStorage）
  components/        Layout、ProductCard
  pages/             Home / Catalog / ProductPage / Cart / Checkout / Success
  types/shop.d.ts    SDK 的类型声明（与网关契约一致）
```

## 自动更新怎么来的

页面不打包 SDK，运行时从网关加载 `/sdk/v1/shop-sdk.js`（缓存 5 分钟）。
改网关 SDK → `git push` → Workers Builds 自动部署 → 所有引用远程 JS 的站点几分钟内生效。
破坏性改动会开 `/sdk/v2/` 新路径，站点按需迁移。

## Meta 投流相关

- Pixel 自动上报：PageView、ViewContent、AddToCart、InitiateCheckout、Purchase。
- Purchase 用订单号做 `eventID`，可与 CAPI 去重。
- 落地参数（`fbclid`、`utm_*`）会存进 sessionStorage，下单时暂写进订单备注；
  等网关支持独立 `attribution` 字段后改一处即可。

## 常见错误

| 现象 | 原因 | 处理 |
|---|---|---|
| `域名未授权：http://localhost:3001` | 站点 origins 没加本地地址 | 后台站点页加 `http://localhost:3001`，等 60 秒 |
| `MISSING_SITE_KEY` | 没配 `VITE_SITE_KEY` | 填 `.env.local` 后重启 dev |
| 商品列表为空 | 商户下没有已发布商品，或权限没勾 `products:read` | 检查后台商品与站点权限 |
| 下单 403 | 站点没勾 `orders:create` | 后台编辑站点权限 |

## 已知限制

- 下单只创建订单，不扣库存、不收款；客服线下确认。
- 价格单位是元（整数），网关按商品库价格重算，前端改价无效。
