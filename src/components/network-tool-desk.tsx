import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useNetworkTools } from "@/hooks/use-network-tools";
import {
  CONNECTIVITY_TARGETS,
  SPEED_PROFILES,
  WEBRTC_SERVERS,
  getBandwidthEquivalent,
  type SpeedProfileId,
  type ToolObservationStatus,
} from "@/lib/network-tools";
import type {
  ConnectivityToolState,
  NetworkToolAdapterOverrides,
  NetworkToolSessionStatus,
  SpeedToolState,
  WebRtcToolState,
} from "@/lib/network-tool-session";
import { TOOL_PAGES } from "@/tool-pages";
import "./network-tools.css";

export type NetworkToolView = "all" | "connectivity" | "webrtc" | "speed";

interface NetworkToolDeskProps {
  readonly adapters?: NetworkToolAdapterOverrides;
  readonly view?: NetworkToolView;
}

const STATUS_LABELS: Record<NetworkToolSessionStatus, string> = {
  idle: "等待",
  running: "检测中",
  complete: "已完成",
  stopped: "已停止",
  undetermined: "暂时无法判断",
};

const OBSERVATION_LABELS: Record<ToolObservationStatus, string> = {
  observed: "已加载",
  unobserved: "未加载",
  undetermined: "暂时无法判断",
};

function Connectivity({ state }: { state: ConnectivityToolState }) {
  const observations = new Map(state.observations.map((item) => [item.target.id, item]));
  const successful = state.observations.filter((item) => item.status === "observed");
  return (
    <>
      <div className="tool-pair">
        {(["domestic", "international"] as const).map((group) => (
          <table key={group} className="load-times">
            <caption className="sr-only">{group === "domestic" ? "国内" : "海外"}网站资源请求</caption>
            <thead>
              <tr>
                <th scope="col">{group === "domestic" ? "国内" : "海外"}网站</th>
                <th scope="col">请求状态</th>
                <th scope="col">耗时</th>
              </tr>
            </thead>
            <tbody>
              {CONNECTIVITY_TARGETS.filter((item) => item.group === group).map((target) => {
                const result = observations.get(target.id);
                return (
                  <tr key={target.id}>
                    <th scope="row">{target.label}</th>
                    <td>
                      <span>
                        {result
                          ? OBSERVATION_LABELS[result.status]
                          : state.status === "running"
                            ? "检测中"
                            : "—"}
                      </span>
                      {result?.reason === "load-error" && <small>资源未加载</small>}
                      {result?.reason === "timeout" && <small>请求超时</small>}
                      {result?.reason === "cancelled" && <small>已停止</small>}
                    </td>
                    <td>{result?.latencyMs == null ? "—" : result.latencyMs + " ms"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))}
      </div>
      <p className="tool-note" aria-live="polite">
        {state.status === "idle"
          ? TOOL_PAGES.connectivity.note
          : `已检查 ${observations.size} / ${CONNECTIVITY_TARGETS.length} 个网站，${successful.length} 个资源请求成功。`}
      </p>
    </>
  );
}

function WebRtc({ state }: { state: WebRtcToolState }) {
  return (
    <>
      <div className="rtc-list">
        {WEBRTC_SERVERS.map((server, index) => {
          const result = state.servers.find((item) => item.server.id === server.id);
          const placeholder = state.status === "running" ? "检测中…" : "—";
          return (
            <article key={server.id}>
              <header>
                <span>WebRTC 连接</span> <span>#{index + 1}</span>
                <code>{server.host}</code>
              </header>
              <div className="rtc-ip">
                {result?.ip ? (
                  <>
                    <code>{result.ip}</code>
                    <CopyButton text={result.ip} label={"复制 IP " + result.ip} />
                  </>
                ) : result ? (
                  "未获取公网 IP"
                ) : (
                  placeholder
                )}
              </div>
              <dl>
                <div>
                  <dt>NAT 类型</dt>
                  <dd>{result?.natType || placeholder}</dd>
                </div>
                <div>
                  <dt>运营商</dt>
                  <dd>{result?.isp || placeholder}</dd>
                </div>
                <div>
                  <dt>地区</dt>
                  <dd>{[result?.country, result?.city].filter(Boolean).join(" · ") || placeholder}</dd>
                </div>
              </dl>
              <details>
                <summary>SDP 日志 ({result?.logs.length ?? 0})</summary>
                <pre>{result?.logs.join("\n") || "本轮没有诊断日志。"}</pre>
              </details>
            </article>
          );
        })}
      </div>
      <p className="tool-note">
        浏览器直连四个 STUN 服务，并向 IPWhois 查询公网地址归属。NAT
        类型仅供参考，日志可能包含网络地址，请谨慎分享。
      </p>
    </>
  );
}

function Waveform({
  label,
  icon,
  samples,
  value,
  maximum,
}: {
  label: string;
  icon: "download" | "upload";
  samples: readonly number[];
  value: number | null;
  maximum: number;
}) {
  const points = samples.map((n, i) =>
    [samples.length === 1 ? 0 : (300 * i) / (samples.length - 1), 68 - (64 * n) / maximum].join(","),
  );
  return (
    <figure>
      <figcaption>
        {icon === "download" ? <ArrowDown aria-hidden="true" /> : <ArrowUp aria-hidden="true" />}
        {label}
      </figcaption>
      <strong>{value?.toFixed(2) ?? "—"}</strong>
      <div className="h-20">
        <svg
          className="h-full w-full"
          role="img"
          aria-label={label + "波形图"}
          viewBox="0 0 300 72"
          preserveAspectRatio="none"
        >
          <path d="M0,68H300" stroke="var(--vbg-border-default)" vectorEffect="non-scaling-stroke" />
          <polyline
            points={points.join(" ")}
            stroke="currentColor"
            fill="none"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
          {samples.length === 1 && (
            <circle cx="2" cy={68 - (64 * samples[0]!) / maximum} r="2" fill="currentColor" />
          )}
        </svg>
      </div>
    </figure>
  );
}

function Speed({ state, onSelect }: { state: SpeedToolState; onSelect: (id: SpeedProfileId) => void }) {
  const { result, downloadSamples, uploadSamples, profile, phase, status } = state;
  const running = status === "running";
  const maximum = Math.max(1, ...downloadSamples, ...uploadSamples);
  const message =
    status === "stopped"
      ? "本轮已停止"
      : status === "undetermined"
        ? "本轮暂时无法判断"
        : running
          ? phase === "download"
            ? "正在测量下载速率…"
            : phase === "upload"
              ? "正在测量上传速率…"
              : "正在测量空闲延迟与抖动…"
          : result?.status === "complete"
            ? "本轮测量完成 · 你的网速" + getBandwidthEquivalent(result.downloadMbps)
            : "尚未开始测速";
  return (
    <>
      <div className="speed-controls">
        <ToggleGroup
          aria-label="测速档位"
          value={[profile]}
          onValueChange={(values) => {
            const id = values[0];
            if (id === "precision" || id === "low") onSelect(id);
          }}
        >
          {Object.values(SPEED_PROFILES).map((item) => (
            <ToggleGroupItem key={item.id} value={item.id} disabled={running}>
              {item.label} · {(item.downloadBytes + item.uploadBytes) / 1_000_000} MB
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p aria-live="polite">{message}</p>
      </div>
      {running && <progress aria-label="测速进度" value={state.progress} max={1} />}
      <div className="tool-pair">
        <Waveform
          label="下载 / Mbps"
          icon="download"
          samples={downloadSamples}
          maximum={maximum}
          value={
            phase === "download"
              ? state.currentMbps
              : (result?.downloadMbps ?? downloadSamples.at(-1) ?? null)
          }
        />
        <Waveform
          label="上传 / Mbps"
          icon="upload"
          samples={uploadSamples}
          maximum={maximum}
          value={
            phase === "upload" ? state.currentMbps : (result?.uploadMbps ?? uploadSamples.at(-1) ?? null)
          }
        />
      </div>
      <dl className="speed-stats">
        <div>
          <dt>空闲延迟</dt>
          <dd>{result?.latencyMs == null ? "—" : result.latencyMs + " ms"}</dd>
        </div>
        <div>
          <dt>抖动</dt>
          <dd>{result?.jitterMs == null ? "—" : result.jitterMs + " ms"}</dd>
        </div>
        <div>
          <dt>耗时</dt>
          <dd>{result?.durationMs == null ? "—" : (result.durationMs / 1000).toFixed(1) + " s"}</dd>
        </div>
      </dl>
      <p className="tool-note">
        波形按采样顺序显示，两图共用零基线和同一速率刻度。本轮结果仅保留在当前页面。
      </p>
    </>
  );
}

export function NetworkToolDesk({ adapters, view = "all" }: NetworkToolDeskProps) {
  const session = useNetworkTools(adapters);
  const { connectivity, webrtc, speed } = session;
  const home = view === "all";
  const tools = [
    {
      page: TOOL_PAGES.connectivity,
      status: connectivity.status,
      action: "检查",
      start: session.startConnectivity,
      stop: session.stopConnectivity,
      description: TOOL_PAGES.connectivity.description,
      body: <Connectivity state={connectivity} />,
    },
    {
      page: TOOL_PAGES.webrtc,
      status: webrtc.status,
      action: "测试",
      start: session.startWebrtc,
      stop: session.stopWebrtc,
      description: "比较浏览器通过 WebRTC 暴露的公网地址、NAT 类型和网络归属。",
      body: <WebRtc state={webrtc} />,
    },
    {
      page: TOOL_PAGES.speed,
      status: speed.status,
      action: "测速",
      start: () => session.startSpeed(speed.profile),
      stop: session.stopSpeed,
      description: "通过 Cloudflare 测量上下行速率和延迟。将消耗" + SPEED_PROFILES[speed.profile].warning,
      body: <Speed state={speed} onSelect={session.selectSpeedProfile} />,
    },
  ];
  return (
    <section id="tools" className={home ? "section" : "tool-page"} aria-label="网络工具">
      {home ? (
        <>
          <div className="section-heading">
            <h2>网络工具台</h2>
            <Button
              variant="outline"
              data-agent-confirm="访问八个网站并查询 WebRTC 公网地址。"
              disabled={connectivity.status === "running" || webrtc.status === "running"}
              onClick={() => void session.startAll()}
            >
              开始全部检测
            </Button>
          </div>
          <p className="tool-note">全部检测包含连通性和 WebRTC。多地 Ping 和测速需要单独启动。</p>
          <div className="tool-strip section-heading">
            <div>
              <h3>多地 Ping</h3>
              <p>从各地探针测量同一目标的延迟与丢包率，在地球上查看结果。</p>
            </div>
            <a className={buttonVariants({ variant: "outline" })} href={TOOL_PAGES.ping.path}>
              打开工具 <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </>
      ) : (
        <a className="tool-back" href="/#tools">
          <ArrowLeft aria-hidden="true" />
          返回网络工具台
        </a>
      )}
      {tools
        .filter((tool) => home || tool.page.view === view)
        .map(({ page, status, action, start, stop, description, body }) => {
          const running = status === "running";
          return (
            <section
              key={page.view}
              id={page.view + "-tool"}
              className="tool-section"
              aria-labelledby={page.view + "-title"}
            >
              <div className="section-heading">
                {home ? (
                  <h3 id={page.view + "-title"}>
                    <a href={page.path}>
                      {page.title} <ArrowRight size={17} aria-hidden="true" />
                    </a>
                  </h3>
                ) : (
                  <h1 id={page.view + "-title"}>{page.title}</h1>
                )}
                <Button
                  variant={home || running ? "outline" : "default"}
                  data-agent-confirm={running ? undefined : description}
                  onClick={() => {
                    if (running) stop();
                    else void start();
                  }}
                >
                  {running
                    ? action === "测速"
                      ? "停止测速"
                      : "停止"
                    : (status === "idle" ? "开始" : "重新") + action}
                </Button>
              </div>
              <p className="tool-intro">
                <span aria-label={"工具状态：" + STATUS_LABELS[status]}>{STATUS_LABELS[status]}</span>
                {description}
              </p>
              {body}
            </section>
          );
        })}
    </section>
  );
}
