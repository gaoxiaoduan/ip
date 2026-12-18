import { GITHUB_MARK_PATH } from "./lib/icons";

const strokeIcon = (body: string) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icons = {
  arrowLeft: strokeIcon('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
  arrowRight: strokeIcon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  arrowUp: strokeIcon('<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>'),
  arrowUpRight: strokeIcon('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'),
  github: `<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="${GITHUB_MARK_PATH}"/></svg>`,
  monitor: strokeIcon('<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>'),
  moon: strokeIcon(
    '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  ),
  sun: strokeIcon(
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  ),
} as const;

export const themeToggle = `<button id="theme-toggle" class="theme-toggle" type="button">
      <span class="theme-system">${icons.monitor}<span class="visually-hidden">外观：跟随系统，点击切换为浅色</span></span>
      <span class="theme-light">${icons.sun}<span class="visually-hidden">外观：浅色，点击切换为深色</span></span>
      <span class="theme-dark">${icons.moon}<span class="visually-hidden">外观：深色，点击切换为跟随系统</span></span>
    </button>`;

export const siteHeader = `<header class="masthead" id="top">
    <a class="wordmark" href="/" aria-label="IP 出口检测首页">IP 出口检测</a>
    <nav aria-label="站点导航">
      <a href="/#tools">网络工具</a>
      <a href="/methodology">检测方法</a>
      ${themeToggle}
      <a href="https://github.com/gaoxiaoduan/ip" target="_blank" rel="noreferrer" aria-label="在 GitHub 查看项目（在新标签页打开）" title="GitHub">${icons.github}</a>
    </nav>
  </header>`;

export const siteFooter = `<footer class="colophon">
    <a href="https://github.com/gaoxiaoduan/ip" target="_blank" rel="noreferrer">${icons.github}<span>在 GitHub 查看源码与反馈问题</span></a>
    <a href="/developers/">开发者</a>
    <a href="#top">回到顶部${icons.arrowUp}</a>
  </footer>`;
