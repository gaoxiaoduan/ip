import type { PathState } from "@/hooks/use-detection-session";
import type { SuccessfulDetection } from "@/lib/detection";
import { DETECTION_PATHS } from "@/lib/endpoints";
import { CopyButton } from "@/components/copy-button";

const countryNames =
  typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["zh-CN"], { type: "region" }) : null;

const timeFormatter = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const displayCountry = (country: string, countryCode?: string) => {
  const code =
    countryCode?.trim().toUpperCase() ??
    (/^[A-Za-z]{2}$/.test(country) ? country.toUpperCase() : undefined);

  return (code && /^[A-Z]{2}$/.test(code) ? countryNames?.of(code) : undefined) ?? country;
};

const locationText = (result: SuccessfulDetection) => {
  const country = displayCountry(result.observation.country, result.observation.countryCode);
  const parts = [country, result.observation.region, result.observation.city].filter(
    (part, index, values): part is string => Boolean(part) && values.indexOf(part) === index,
  );

  return parts.join(" · ");
};

export function ExitResult({ path, state }: { path: (typeof DETECTION_PATHS)[number]; state: PathState }) {
  return (
    <article className="exit-row" aria-labelledby={path.id}>
      <h2 id={path.id}>{path.label}</h2>
      {state.status === "success" ? (
        <>
          <div className="exit-address">
            <code data-ipv6={state.observation.ip.includes(":")}>{state.observation.ip}</code>
            <CopyButton key={state.observation.ip} text={state.observation.ip} />
          </div>
          <div className="exit-meta">
            <span>{locationText(state)}</span>
            <span aria-hidden="true">·</span>
            <a href={state.endpoint.source.url} target="_blank" rel="noreferrer">
              {state.endpoint.source.label}
            </a>
          </div>
        </>
      ) : state.status === "unreachable" ? (
        <>
          <strong className="exit-pending">本次检测不可达</strong>
          <p>已尝试 {state.attempts.length} 个端点，均未返回有效结果。</p>
        </>
      ) : (
        <>
          <strong className="exit-pending">正在检测…</strong>
          <p>等待端点返回</p>
        </>
      )}
    </article>
  );
}

export function ExitDetail({ state }: { state: PathState }) {
  if (state.status !== "success") return null;
  return (
    <p>
      {[state.observation.network, state.observation.organization].filter(Boolean).join(" · ")}{" "}
      {state.latencyMs} ms ·{" "}
      <time dateTime={state.observedAt}>{timeFormatter.format(new Date(state.observedAt))}</time>
      {state.endpoint.redundancy === "compatible-fallback" &&
        " 本次使用同一服务的兼容接口，不构成独立冗余。"}
      {state.endpoint.redundancy === "independent-fallback" &&
        " 主检测端点未返回有效结果，已使用独立备用检测端点。"}
    </p>
  );
}
