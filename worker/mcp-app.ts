export const MCP_APP_RESOURCE_URI = "ui://ip-exit-observer/observe.html";

export const MCP_APP_HTML = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'none'; connect-src 'self' https://ip.33338888.xyz; frame-ancestors https://chatgpt.com https://claude.ai; form-action 'none'; img-src 'self'; script-src https://esm.sh 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'"
    />
    <title>IP 出口检测</title>
    <style>
      :root { color-scheme: light dark; font: 14px/1.6 system-ui,sans-serif; background: Canvas; color: CanvasText; }
      :root[data-theme="dark"] { color-scheme: dark; }
      :root[data-theme="light"] { color-scheme: light; }
      body { padding: 20px; margin: 0; }
      header { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: 12px; }
      h1, p, dl, dd { margin: 0; }
      h1 { font-size: 19px; letter-spacing: -.03em; }
      dt, p, summary { opacity: .75; font-size: 13px; }
      button { background: CanvasText; color: Canvas; padding: 8px 14px; border: 0; border-radius: 6px; cursor: pointer; font: inherit; }
      button:disabled { opacity: .6; cursor: wait; }
      code { display: block; margin: 24px 0 12px; font: 500 clamp(19px,5vw,34px) ui-monospace,monospace; overflow-wrap: anywhere; }
      dl { display: grid; grid-template-columns: auto 1fr; column-gap: 24px; }
      dt,dd { border-top: 1px solid color-mix(in srgb,CanvasText 16%, transparent); padding: 10px 0; overflow-wrap: anywhere; }
      details { margin-top: 20px; }
      summary { cursor: pointer; }
      pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 12px; }
    </style>
  </head>
  <body>
    <main>
      <header>
        <h1>IP 出口检测</h1>
        <button id="refresh" type="button">重新读取</button>
      </header>
      <section aria-live="polite">
        <code id="address">等待检测结果…</code>
        <dl id="fields"></dl>
      </section>
      <p>仅反映本次 MCP 请求在 Cloudflare 的出口，归属地不代表精确位置。</p>
      <details><summary>查看原始数据</summary><pre id="result"></pre></details>
    </main>
    <script type="module">
      import { App } from "https://esm.sh/@modelcontextprotocol/ext-apps@1.7.5";

      const resultEl = document.getElementById("result");
      const refreshButton = document.getElementById("refresh");
      const app = new App({ name: "IP 出口检测", version: "0.1.0" });

      const readResult = (result) => {
        const structured = result?.structuredContent;
        if (structured && typeof structured === "object") {
          return structured;
        }

        const text = result?.content?.find((item) => item.type === "text")?.text;
        if (!text) {
          return { error: "未收到检测结果" };
        }

        try {
          return JSON.parse(text);
        } catch {
          return { result: text };
        }
      };

      const renderResult = (result) => {
        const data = readResult(result);
        const fields = document.getElementById("fields");
        fields.replaceChildren();
        document.getElementById("address").textContent = data?.ip || data?.error || "未获取到 IP";
        if (data?.ip) {
          for (const [label, value] of [
            ["出口归属地", [data.country, data.region, data.city].filter(Boolean).join(" · ")],
            ["网络", [data.network, data.organization].filter(Boolean).join(" · ")],
            ["边缘机房", data.colo],
          ]) {
            const term = document.createElement("dt");
            const detail = document.createElement("dd");
            term.textContent = label;
            detail.textContent = value || "未知";
            fields.append(term, detail);
          }
        }
        resultEl.textContent = JSON.stringify(data, null, 2);
      };

      app.ontoolresult = renderResult;
      app.onhostcontextchanged = (context) => {
        document.documentElement.dataset.theme = context.theme ?? "light";
      };

      refreshButton.addEventListener("click", async () => {
        refreshButton.disabled = true;
        try {
          renderResult(await app.callServerTool({ name: "observe_ip", arguments: {} }));
        } catch (error) {
          renderResult({ structuredContent: { error: error instanceof Error ? error.message : String(error) } });
        } finally {
          refreshButton.disabled = false;
        }
      });

      app.connect().catch((error) => {
        renderResult({ structuredContent: { error: error instanceof Error ? error.message : String(error) } });
      });
    </script>
  </body>
</html>`;
