# IP 出口检测

比较当前浏览器访问不同目的网络时，各检测端点实际观察到的公网出口与归属地。

页面会并行启动三类检测路径：

- 国内网站路径：主端点与兼容备用端点均来自 IPIP.net；兼容备用不构成独立冗余。
- 普通海外网站路径：优先使用同一 Cloudflare Worker 的 `/api/observe`，失败后使用独立第三方端点。
- 受限海外服务路径：使用可能受访问策略影响的海外第三方端点，并配置独立备用端点。

首页支持手动输入单个完整 IPv4、IPv6、公开域名或 HTTP/HTTPS 网址（含中文域名和带路径裸网址），查询国家/地区、省州/城市、运营商或组织、ASN 与数据来源。点击“查询”或按回车后才发送请求；网址只提取主机名，不访问网页或跟随跳转，端口、路径、参数和片段不会发送给查询服务。

域名由浏览器直接向 Cloudflare 公共 DNS 查询 A、AAAA，分别限时 6 秒；本轮有效地址去重后按 IPv4/IPv6 分组，默认查询首个 IPv4（没有则使用首个 IPv6）的归属，其他地址按点击选择查询。一类失败不阻塞另一类可用结果，支持重新解析和归属重试；新提交或切换地址会取消旧查询并隔离迟到响应。每次提交域名重新解析，成功归属信息仍复用页面内缓存。

内部名称（如 localhost、.local、.internal、home.arpa 和无点主机名）不提交公共 DNS。内网、回环及保留 IP 只在本地说明类型和“无公网归属地”。公共 DNS 回答可能与本机 DNS 不同，解析地址可能指向 CDN，不保证等于浏览器最终连接地址或网站源服务器，也不说明经营者的位置。

手动 IP 查询与 WebRTC 公网地址的归属查询复用已接入的 IPWhois，由浏览器直接向其提交目标 IP。三条出口检测路径仍采用各检测端点自身返回的归属地，不将出口结果另交地理数据库统一。归属信息不是精确物理位置。

输入和结果只保留在当前页面内，刷新或关闭后清空。项目不建立账户、不保存检测或查询历史，不生成查询分享链接，也不将目标 IP、域名或网址写入本站 URL、持久存储或匿名优化事件。域名交给 Cloudflare DNS，所选公网 IP 交给 IPWhois；第三方查询服务的留存规则以其自身政策为准。

## 界面

首页按成功返回的不同 IP 计数。每束线对应一条检测请求，查看检测详情可核对归属差异、端点耗时和备用规则。界面默认跟随系统黑白主题，也可以在页脚的「外观」里更改偏好。

React 页面使用 Tailwind CSS 4 和基于 UI SDK 的 shadcn 组件。静态说明页与开发者页共用排版和主题。Geist 与 Geist Mono 由本站提供。

## 多地 Ping

独立页面 `/ping` 使用浏览器匿名直连 Globalping 正式 API。默认覆盖大陆三网更多在线城市，同一运营商每城选 1 个节点，按三网轮流选取，整轮最多 50 个节点；港澳台和海外按需勾选，合计最多 3 个并计入整轮上限。每节点 5 包，仅提供单次测试和手动重测。页面显示预计节点额度消耗，额度不足时不创建测量；在线节点不足时显示实际参与数量，不保证每省每网覆盖。域名由各探针分别解析，IPv6 为实验能力。

**Globalping 测量目标和结果公开**，知道任务 ID 即可读取，数据可能被发现或发布，通常保留最多六个月。本站只保留当前页面数据，不将目标或结果写入 URL、持久存储、服务器历史或匿名优化事件。离开页面只停止本站等待，不会删除或撤销第三方测量。匿名免费额度按公网出口共享，不提供付费或令牌模式。

默认球面展示本轮候选探针。拖动或用方向键旋转，选择城市可以定位探针。测试后只标记带坐标的参与节点。切换「平面」可以查看中国地区汇总，切换视图不会创建测量。

地图使用随站点交付的 Natural Earth 公共领域数据，来源与处理见 [地图数据来源](./docs/third-party-data.md)。Ping 无响应不等于网站无法访问；短时采样不能判断长期网络质量。

## 代码职责

- `src/lib/globalping.ts` 负责 Globalping 传输与协议校验；`ping-results.ts` 集中本轮完成进度、无法判断和包加权统计，页面与地图消费同一份结果。
- `src/lib/ping-probes.ts` 同时产生选取位置和覆盖依据；提交前重新读取在线探针，并按本次选取数量检查额度。
- `src/tool-pages.ts` 定义独立工具页面的身份与入口，供浏览器挂载、导航和公开正文复用。`src/public-content.ts` 维护正文与页面更新时间，并生成站点地图。
- `scripts/public-pages.ts` 负责开发预览与生产预渲染；生产脚本和 CSS 来自 Vite manifest，构建产物由 `pnpm run check:public-build` 独立核验。

## 本地开发

需要 Node.js 20.19+ 或 22.12+，以及 pnpm 10。

```bash
pnpm install
pnpm run dev
```

常用检查：

```bash
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
```

`pnpm test` 会分别在 jsdom 中运行 React 测试，并通过 Cloudflare 官方测试池在 workerd 中运行 Worker 测试。

## Cloudflare Worker

Vite 开发服务器通过 Cloudflare Vite 插件同时运行 React SPA 与 Worker。Worker 配置位于 `cloudflare.config.ts`，`/api/*` 优先交给 Worker，其他导航请求使用 SPA 回退。

修改 Worker 配置后重新生成类型：

```bash
pnpm run cf-typegen
```

部署（`cf` 会先生成 Build Output）：

```bash
pnpm run deploy
```

生产自定义域名按 ADR 配置为 `ip.33338888.xyz`。部署命令会修改 Cloudflare 上的 Worker，因此请在已经登录正确账户并确认目标 Zone 后执行。

## 术语与边界

领域术语以 [`CONTEXT.md`](./CONTEXT.md) 为准，架构决策见 [`docs/adr/0001-react-spa-on-cloudflare-workers.md`](./docs/adr/0001-react-spa-on-cloudflare-workers.md)，视觉令牌见 [`DESIGN.md`](./DESIGN.md)。
