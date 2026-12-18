import { useMemo, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { feature } from "topojson-client";
import atlas from "world-atlas/land-110m.json";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PingMap } from "@/components/ping-map";
import { carrierFor } from "@/lib/ping-probes";
import { pingTime, type PingResultRow, type PingSummary } from "@/lib/ping-results";
import type { PingProbe } from "@/lib/globalping";

type Position = [number, number];
type Location = PingProbe["location"];
const topology = atlas as unknown as Parameters<typeof feature>[0];
const land = feature(topology, topology.objects.land!);
const grid = geoGraticule10();
const initialCenter: Position = [113, 29];
const coordinates = ({ longitude, latitude }: Location): Position | null =>
  longitude == null || latitude == null ? null : [longitude, latitude];
const probeKey = (node: Location) => [node.country, node.city, node.asn].join("/");
const clampLatitude = (lat: number) => Math.max(-90, Math.min(90, lat));

function Globe({
  nodes,
  selected,
  center,
  zoom,
  onSelect,
  onRotate,
}: {
  nodes: Location[];
  selected: number;
  center: Position;
  zoom: number;
  onSelect: (index: number) => void;
  onRotate: (value: Position) => void;
}) {
  const drag = useRef<{ x: number; y: number; origin: Position; pointer: number } | null>(null);
  const { projection, coastline, graticule } = useMemo(() => {
    const projection = geoOrthographic()
      .translate([250, 250])
      .scale(243 * zoom)
      .rotate([-center[0], -center[1]])
      .precision(0.45);
    const path = geoPath(projection);
    return { projection, coastline: path(land) ?? "", graticule: path(grid) ?? "" };
  }, [center, zoom]);

  const markers = nodes.flatMap((node, index) => {
    const point = coordinates(node);
    if (!point || geoDistance(point, center) > Math.PI / 2) return [];
    const projected = projection(point);
    if (!projected) return [];
    const [x, y] = projected;
    if (x < 0 || x > 500 || y < 0 || y > 500) return [];
    return [{ index, x, y, city: node.city }];
  });
  const active = markers.find((marker) => marker.index === selected);
  const offset = active && active.x > 250 ? -46 : 46;

  return (
    <svg
      className="globe"
      viewBox="0 0 500 500"
      role="img"
      tabIndex={0}
      aria-label="交互式探针地球，拖动或使用方向键旋转，按 Home 复位方向"
      onKeyDown={(event) => {
        const [lon, lat] = center;
        const step = 12 / zoom;
        const next: Record<string, Position> = {
          ArrowRight: [lon + step, lat],
          ArrowLeft: [lon - step, lat],
          ArrowUp: [lon, clampLatitude(lat + step)],
          ArrowDown: [lon, clampLatitude(lat - step)],
          Home: initialCenter,
        };
        const direction = next[event.key];
        if (direction) {
          event.preventDefault();
          onRotate(direction);
        }
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return;
        drag.current = { x: event.clientX, y: event.clientY, origin: center, pointer: event.pointerId };
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || start.pointer !== event.pointerId) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.hypot(dx, dy) < 4) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const sensitivity = 145 / event.currentTarget.getBoundingClientRect().width / zoom;
        onRotate([start.origin[0] - dx * sensitivity, clampLatitude(start.origin[1] + dy * sensitivity)]);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) drag.current = null;
      }}
    >
      <circle cx="250" cy="250" r={243 * zoom} className="ocean" />
      <path d={coastline} className="continents" />
      <path d={graticule} className="graticule" />
      {markers.map(({ x, y, index, city }) => (
        <g
          key={index}
          transform={`translate(${x},${y})`}
          className="probe-mark"
          onClick={() => onSelect(index)}
        >
          <title>{city}</title>
          <circle r="9" fill="transparent" />
          <circle r="4" fill="currentColor" />
        </g>
      ))}
      {active && (
        <g className="probe-label" transform={`translate(${active.x},${active.y})`} pointerEvents="none">
          <circle r="7" stroke="currentColor" fill="var(--vbg-surface-primary)" />
          <circle r="4" fill="currentColor" />
          <path d={`M${Math.sign(offset) * 7},0 H${offset}`} stroke="currentColor" />
          <text x={offset + Math.sign(offset) * 6} y="5" textAnchor={offset > 0 ? "start" : "end"}>
            {active.city}
          </text>
        </g>
      )}
    </svg>
  );
}

export function PingGlobe({
  rows,
  candidates,
  summary,
  measured,
}: {
  rows: PingResultRow[];
  candidates: PingProbe[];
  summary: PingSummary;
  measured: boolean;
}) {
  const [flat, setFlat] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState(initialCenter);
  const [selection, setSelection] = useState<string | null>(null);
  const list = useRef<HTMLTableSectionElement>(null);
  const nodes = measured ? rows.map((row) => row.probe) : candidates.map((item) => item.location);
  const selected = nodes.findIndex((node) => probeKey(node) === selection);
  const current = nodes[selected];
  const select = (index: number) => {
    setFlat(false);
    setSelection(probeKey(nodes[index]!));
    const position = coordinates(nodes[index]!);
    if (position) setCenter(position);
  };
  const title = !measured
    ? "本轮候选探针"
    : summary.nodes === 0
      ? "等待探针结果"
      : summary.responding === summary.nodes && summary.nodes > 0
        ? summary.nodes + " 个节点均有响应"
        : `${summary.responding} / ${summary.nodes} 个节点有响应`;

  return (
    <section className="ping-overview" aria-label="探针分布">
      <div>
        {flat ? (
          <PingMap rows={rows} />
        ) : (
          <Globe
            nodes={nodes}
            zoom={zoom}
            center={center}
            onRotate={setCenter}
            selected={selected}
            onSelect={(index) => {
              setSelection(probeKey(nodes[index]!));
              list.current?.children[index]?.scrollIntoView?.({ block: "nearest" });
            }}
          />
        )}
        <div className="globe-toolbar">
          <ToggleGroup
            aria-label="地图视图"
            value={[flat ? "flat" : "globe"]}
            onValueChange={(items) => setFlat(items[0] === "flat")}
          >
            <ToggleGroupItem value="flat">平面</ToggleGroupItem>
            <ToggleGroupItem value="globe">球面</ToggleGroupItem>
          </ToggleGroup>
          {!flat && (
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                aria-label="缩小地球"
                disabled={zoom <= 1}
                onClick={() => setZoom(Math.max(1, zoom / 1.6))}
              >
                <Minus />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="放大地球"
                disabled={zoom >= 4}
                onClick={() => setZoom(Math.min(4, zoom * 1.6))}
              >
                <Plus />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="重置地球"
                onClick={() => {
                  setCenter(initialCenter);
                  setZoom(1);
                  setSelection(null);
                }}
              >
                <RotateCcw />
              </Button>
            </div>
          )}
        </div>
      </div>
      <div className="probe-summary">
        <h2>{title}</h2>
        {nodes.length ? (
          <div className="probe-scroll">
            <table aria-label={title}>
              <thead>
                <tr>
                  <th scope="col">城市</th>
                  <th scope="col">运营商</th>
                  {measured ? (
                    <>
                      <th scope="col">平均延迟</th>
                      <th scope="col">丢包率</th>
                    </>
                  ) : (
                    <th scope="col">ASN</th>
                  )}
                </tr>
              </thead>
              <tbody ref={list}>
                {nodes.map((node, index) => {
                  const packets = rows[index]?.packets;
                  return (
                    <tr key={index} data-selected={index === selected} onClick={() => select(index)}>
                      <th scope="row">
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0 text-left text-sm"
                          aria-label={`定位 ${node.city} AS${node.asn}`}
                          aria-pressed={index === selected}
                          onClick={(event) => {
                            event.stopPropagation();
                            select(index);
                          }}
                        >
                          {node.city}
                        </Button>
                      </th>
                      <td>{carrierFor(node) ?? node.network}</td>
                      {measured ? (
                        <>
                          <td>{pingTime(packets?.rcv ? packets.avg : null)}</td>
                          <td>{packets ? packets.loss.toFixed(1) + "%" : "—"}</td>
                        </>
                      ) : (
                        <td>
                          <code>AS{node.asn}</code>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p>{measured ? "本轮没有可定位节点。" : "在线探针可用后，城市列表将在这里显示。"}</p>
        )}
        <p>
          {current && !coordinates(current)
            ? current.city + " 缺少坐标，仅在列表展示。"
            : measured
              ? "地图显示探针位置，选择城市可在球面定位。"
              : "选择城市查看探针位置。实际参与节点以测试返回为准。"}
        </p>
      </div>
    </section>
  );
}
