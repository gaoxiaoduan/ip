import { ArrowUp, Monitor, Moon, Sun } from "lucide-react";
import { GITHUB_MARK_PATH } from "@/lib/icons";

const repository = "https://github.com/gaoxiaoduan/ip";

function GitHubMark() {
  return (
    <svg className="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
      <path d={GITHUB_MARK_PATH} />
    </svg>
  );
}

function ThemeToggle() {
  return (
    <button id="theme-toggle" className="theme-toggle" type="button">
      <span className="theme-system">
        <Monitor className="icon" aria-hidden="true" />
        <span className="visually-hidden">外观：跟随系统，点击切换为浅色</span>
      </span>
      <span className="theme-light">
        <Sun className="icon" aria-hidden="true" />
        <span className="visually-hidden">外观：浅色，点击切换为深色</span>
      </span>
      <span className="theme-dark">
        <Moon className="icon" aria-hidden="true" />
        <span className="visually-hidden">外观：深色，点击切换为跟随系统</span>
      </span>
    </button>
  );
}

export function SiteHeader() {
  return (
    <header className="masthead" id="top">
      <a className="wordmark" href="/" aria-label="IP 出口检测首页">
        IP 出口检测
      </a>
      <nav aria-label="站点导航">
        <a href="/#tools">网络工具</a>
        <a href="/methodology">检测方法</a>
        <ThemeToggle />
        <a
          href={repository}
          target="_blank"
          rel="noreferrer"
          aria-label="在 GitHub 查看项目（在新标签页打开）"
          title="GitHub"
        >
          <GitHubMark />
        </a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="colophon">
      <a href={repository} target="_blank" rel="noreferrer">
        <GitHubMark />
        <span>在 GitHub 查看源码与反馈问题</span>
      </a>
      <a href="/developers/">开发者</a>
      <a href="#top">
        回到顶部
        <ArrowUp className="icon" aria-hidden="true" />
      </a>
    </footer>
  );
}
