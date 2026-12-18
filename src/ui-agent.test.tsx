import { createAgent } from "@ui-sdk/react/agent";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { IpLookupPanel } from "@/components/ip-lookup-panel";

it("通过 ui-sdk 访问命名查询控件并在本地识别内网地址", async () => {
  let approved = false;
  const agent = createAgent({ allow: (step) => !step.confirm || approved });
  render(<IpLookupPanel />);
  const controls = agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== "more" && entry.component !== "closed");
  for (const entry of controls) expect(entry.label).toBeTruthy();
  expect(controls.map((item) => item.label)).toEqual(expect.arrayContaining(["IP、域名或网址", "查询"]));
  const edit = await agent.act({
    steps: [{ ref: "IP、域名或网址", action: "setValue", args: ["192.168.0.1"] }],
  });
  expect(edit.ok, edit.error?.message).toBe(true);
  const query = { steps: [{ ref: "查询", action: "press" }] };
  expect((await agent.act(query)).ok).toBe(false);
  approved = true;
  const result = await agent.act(query);
  expect(result.ok, result.error?.message).toBe(true);
  expect(screen.getByRole("textbox")).toHaveValue("192.168.0.1");
  expect(await screen.findByText(/^内网地址，无公网归属地/)).toBeVisible();
});
