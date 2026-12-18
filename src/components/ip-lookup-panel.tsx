import { useState } from "react";

import { Search } from "lucide-react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useIpQuery } from "@/hooks/use-ip-query";
import { DNS_SOURCE } from "@/lib/dns-lookup";
import { IP_GEO_SOURCE } from "@/lib/ip-lookup";

export function IpLookupPanel() {
  const [input, setInput] = useState("");
  const { state, domain, submit, queryAddress, announcement } = useIpQuery();
  const invalid = state.status === "invalid" && input === state.input;
  const selectedIp = state.status === "success" ? state.info.ip : "ip" in state ? state.ip : null;
  const records = domain ? Object.values(domain.records) : [];
  const hasPartialFailure =
    records.some((record) => record.status === "error") &&
    records.some((record) => record.status === "success" && record.addresses.length > 0);

  return (
    <section className="section" id="ip-query" aria-label="IP 查询">
      <h2>查询 IP 或域名</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(input);
        }}
        noValidate
      >
        <Field className="query-bar" invalid={invalid}>
          <FieldLabel className="sr-only">IP、域名或网址</FieldLabel>
          <Search aria-hidden="true" size={19} />
          <Input
            name="target"
            className="h-12 flex-1 border-0 focus-visible:outline-none"
            type="text"
            value={input}
            onValueChange={setInput}
            placeholder="输入 IP、域名或网址"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={invalid}
            aria-describedby={invalid ? "ip-query-error ip-query-privacy" : "ip-query-privacy"}
          />
          <Button
            type="submit"
            data-agent-confirm="公开域名将发送给 Cloudflare DNS，公网地址将发送给 IPWhois。"
            className="min-h-12 rounded-none px-6 text-base sm:px-10"
          >
            查询
          </Button>
        </Field>
        <p className="mt-3 text-xs leading-5 text-body" id="ip-query-privacy">
          域名会提交给 Cloudflare DNS，目标 IP 会提交给 IPWhois。本站不保存查询历史，刷新后清空。
        </p>
      </form>
      {invalid ? (
        <p className="mt-4 text-sm text-error" id="ip-query-error" role="alert">
          请输入一个完整的 IPv4、IPv6、域名或 HTTP/HTTPS 网址。
        </p>
      ) : null}
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      <div className="query-results">
        {state.status === "internal" ? (
          <div className="border-t border-hairline pt-6">
            <h3 className="break-all text-xl font-medium">{state.hostname}</h3>
            <p className="mt-3 text-sm text-body">内部名称不支持公共 DNS 查询。此名称未提交给第三方。</p>
          </div>
        ) : null}
        {domain ? (
          <div className="mb-6 border-t border-hairline pt-6">
            <h3 className="break-all text-xl font-medium">{domain.hostname}</h3>
            <p className="mt-2 text-xs leading-5 text-mute">
              解析来源：
              <a
                className="underline underline-offset-4"
                href={DNS_SOURCE.url}
                target="_blank"
                rel="noreferrer"
              >
                {DNS_SOURCE.label}
              </a>
              。本轮查询时间：{domain.time}
            </p>
            {(
              [
                ["IPv4", domain.records.A],
                ["IPv6", domain.records.AAAA],
              ] as const
            ).map(([label, record]) => (
              <div className="mt-4" key={label} role="group" aria-label={`${label} 解析地址`}>
                <h4 className="text-xs text-mute">{label}</h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {record.status === "success"
                    ? record.addresses.map((ip) => (
                        <Button
                          variant={selectedIp === ip ? "default" : "outline"}
                          className="max-w-full text-left font-mono break-all"
                          type="button"
                          aria-pressed={selectedIp === ip}
                          onClick={() => void queryAddress(ip)}
                          key={ip}
                        >
                          {ip}
                        </Button>
                      ))
                    : null}
                  {record.status === "loading" ? (
                    <p className="text-sm text-body">正在解析 {label}…</p>
                  ) : null}
                  {record.status === "error" ? (
                    <p className="text-sm text-error" role="alert">
                      {record.message}
                    </p>
                  ) : null}
                  {record.status === "success" && record.addresses.length === 0 ? (
                    <p className="text-sm text-body">无 {label} 地址记录</p>
                  ) : null}
                </div>
              </div>
            ))}
            {hasPartialFailure ? (
              <p className="mt-4 text-sm text-body">本轮解析结果可能不完整，可重新解析。</p>
            ) : null}
            <Button
              variant="link"
              className="mt-4 min-h-11 text-sm underline underline-offset-4"
              type="button"
              onClick={() => submit(domain.hostname)}
            >
              重新解析
            </Button>
            <p className="mt-4 text-xs leading-5 text-mute">
              公共解析结果可能与本机 DNS 不同，也不代表浏览器最终连接地址；地址可能指向
              CDN，并非网站源服务器或经营者的位置。
            </p>
          </div>
        ) : null}
        {domain && selectedIp ? <p className="mb-2 text-xs text-mute">当前 IP</p> : null}
        {state.status === "loading" ? (
          <p className="break-all text-sm text-body">正在查询 {state.ip}…</p>
        ) : null}
        {state.status === "local" ? (
          <div className="border-t border-hairline pt-6">
            <h3 className="break-all font-mono text-2xl leading-9 font-medium">{state.ip}</h3>
            <p className="mt-3 text-sm leading-6 text-body">
              {state.addressType}，无公网归属地。此地址未提交给第三方查询服务。
            </p>
          </div>
        ) : null}
        {state.status === "error" ? (
          <div className="border-t border-hairline pt-6">
            <h3 className="break-all font-mono text-2xl leading-9 font-medium">{state.ip}</h3>
            <p className="mt-3 text-sm text-error" role="alert">
              {state.message}
            </p>
            <Button
              variant="link"
              className="mt-3 min-h-11 text-sm underline underline-offset-4"
              type="button"
              onClick={() => void queryAddress(state.ip)}
            >
              重试归属查询
            </Button>
          </div>
        ) : null}
        {state.status === "success" ? (
          <div className="border-t border-hairline pt-6">
            <h3 className="break-all font-mono text-2xl leading-9 font-medium">{state.info.ip}</h3>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {[
                ["国家/地区", state.info.country],
                ["省州", state.info.region],
                ["城市", state.info.city],
                ["运营商或组织", state.info.isp],
                ["ASN", state.info.network],
              ].map(([label, value]) => (
                <div className="min-w-0" key={label}>
                  <dt className="text-xs text-mute">{label}</dt>
                  <dd className="mt-1 break-words text-sm leading-6">{value || "未知"}</dd>
                </div>
              ))}
              <div>
                <dt className="text-xs text-mute">数据来源</dt>
                <dd className="mt-1 text-sm leading-6">
                  <a
                    className="underline underline-offset-4"
                    href={IP_GEO_SOURCE.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {IP_GEO_SOURCE.label}
                  </a>
                </dd>
              </div>
            </dl>
            <p className="mt-6 text-xs leading-5 text-mute">
              归属地来自 IP 地理数据库，不代表设备的精确物理位置。
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
