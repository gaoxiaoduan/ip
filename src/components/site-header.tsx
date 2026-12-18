import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const repository = "https://github.com/gaoxiaoduan/ip";

export function SiteHeader() {
  return (
    <header className="masthead" id="top">
      <a className="wordmark" href="/" aria-label="IP 出口检测首页">
        IP 出口检测
      </a>
      <nav aria-label="站点导航">
        <a href="/#tools">网络工具</a>
        <a href="/methodology">检测方法</a>
        <a
          href={repository}
          target="_blank"
          rel="noreferrer"
          aria-label="在 GitHub 查看项目（在新标签页打开）"
        >
          GitHub <ArrowUpRight aria-hidden="true" />
        </a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="colophon">
      <a href={repository} target="_blank" rel="noreferrer">
        在 GitHub 查看源码与反馈问题 <ArrowUpRight className="inline" size={15} aria-hidden="true" />
      </a>
      <a href="/developers/">开发者</a>
      <details className="appearance">
        <summary>外观</summary>
        <Button variant="outline" id="theme-toggle">
          <span className="theme-system">当前：跟随系统。点击切换为浅色</span>
          <span className="theme-light">当前：浅色。点击切换为深色</span>
          <span className="theme-dark">当前：深色。点击切换为跟随系统</span>
        </Button>
      </details>
      <a href="#top">回到顶部 ↑</a>
    </footer>
  );
}
