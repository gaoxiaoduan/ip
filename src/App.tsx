import { lazy, Suspense, useLayoutEffect } from "react";
import { ArrowRight, ChevronDown, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExitSignal } from "@/components/exit-signal";
import { ExitDetail, ExitResult } from "@/components/exit-result";
import { IpLookupPanel } from "@/components/ip-lookup-panel";
import { NetworkToolDesk } from "@/components/network-tool-desk";
import { SiteHeader, SiteFooter } from "@/components/site-header";
import { useDetectionSession } from "@/hooks/use-detection-session";
import { DETECTION_PATHS } from "@/lib/endpoints";
import type { NetworkToolAdapterOverrides } from "@/lib/network-tool-session";
import { findToolPage } from "@/tool-pages";

const PingPage = lazy(() => import("@/components/ping-page"));

const GUIDE_LINKS = [
  {
    href: "/guides/ip-differences",
    title: "为什么不同网站会看到不同的出口 IP？",
  },
  {
    href: "/guides/ip-mismatch",
    title: "国内和海外看到的 IP 不一致，该怎么理解？",
  },
  {
    href: "/guides/traffic-split-observation",
    title: "三条检测路径，观察的是什么？",
  },
  {
    href: "/methodology",
    title: "检测方法与隐私边界",
  },
] as const;

interface AppProps {
  readonly networkAdapters?: NetworkToolAdapterOverrides;
}

function ExitReport() {
  const { comparisonContent, uniqueIps, detect, isDetecting, pathStates } = useDetectionSession();
  return (
    <section id="results" aria-label="检测结果">
      <div className="section-heading">
        <h1 aria-live="polite">
          {isDetecting
            ? "正在检测出口 IP"
            : uniqueIps
              ? `检测到 ${uniqueIps} 个出口 IP`
              : "未获取到出口 IP"}
        </h1>
        <Button
          size="lg"
          className="max-sm:min-h-9 max-sm:gap-1 max-sm:px-2 max-sm:text-[13px]"
          onClick={() => void detect()}
          disabled={isDetecting}
        >
          <RefreshCw
            aria-hidden="true"
            className={isDetecting ? "animate-spin motion-reduce:animate-none" : undefined}
          />
          重新检测
        </Button>
      </div>
      <div className="exit-plot">
        <ExitSignal states={pathStates} />
        <div className="exit-results">
          {DETECTION_PATHS.map((path) => (
            <ExitResult key={path.id} path={path} state={pathStates[path.id]} />
          ))}
        </div>
      </div>
      <details className="exit-details">
        <summary>
          <span>{comparisonContent.title}</span> · 查看检测详情 <ChevronDown aria-hidden="true" size={14} />
        </summary>
        <p>
          {comparisonContent.detail}{" "}
          线条表示检测请求，不代表实际网络路由。不可达也不证明该路径不存在公网出口。
        </p>
        <div className="detail-columns">
          {DETECTION_PATHS.map((path) => (
            <div key={path.id}>
              <h3>{path.label}</h3>
              <p>{path.description}</p>
              <ExitDetail state={pathStates[path.id]} />
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}

function Reading() {
  return (
    <section id="method" className="section reading">
      <div>
        <h2>检测说明</h2>
        {GUIDE_LINKS.map(({ href, title }) => (
          <a key={href} href={href}>
            {title}
            <ArrowRight aria-hidden="true" size={16} />
          </a>
        ))}
      </div>
      <div id="privacy">
        <h2>隐私边界</h2>
        <p>
          三条请求由浏览器直接发出。归属地来自各端点的 IP
          数据库，可能存在差异，不代表设备的精确位置。出口差异也无法单独证明代理是否生效。
        </p>
        <p>
          本站不需要账户，不保存个人检测历史。域名查询只向 Cloudflare DNS 提交主机名。所选公网 IP 与 WebRTC
          公网地址的归属由 IPWhois 查询。
        </p>
        <p>多地 Ping 由 Globalping 提供，目标和结果会公开，通常保留最多六个月。</p>
      </div>
    </section>
  );
}

export default function App({ networkAdapters }: AppProps = {}) {
  const page = findToolPage(window.location.pathname);
  useLayoutEffect(() => {
    // React replaces the prerendered anchor before the browser finishes navigation.
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView?.();
  }, []);
  return (
    <div className="site-report vbg-report" data-theme={document.documentElement.dataset.theme}>
      <SiteHeader />
      <main>
        {page?.view === "ping" ? (
          <Suspense fallback={<p role="status">正在加载多地 Ping…</p>}>
            <PingPage />
          </Suspense>
        ) : page ? (
          <NetworkToolDesk adapters={networkAdapters} view={page.view} />
        ) : (
          <>
            <ExitReport />
            <IpLookupPanel />
            <NetworkToolDesk adapters={networkAdapters} />
            <Reading />
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
