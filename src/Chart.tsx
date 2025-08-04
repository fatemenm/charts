import * as d3 from "d3";
import { useEffect, useRef } from "react";
import type { Chart, Chart as ChartType } from "./App";

const COLOR_PALETTE = ["#6882f5ff", "#239239", "#f94830"];
const MARGIN = {
  top: 20,
  right: 30,
  bottom: 30,
  left: 40,
};
function normalizeData(data: ChartType["data"]): [number, number[]][] {
  if (!data.length) return [];
  return Array.isArray(data[0]?.[1])
    ? (data as [number, number[]][])
    : data.map((d) => [d[0], [d[1]]] as [number, number[]]);
}
function renderAxes(
  g: d3.Selection<SVGGElement, unknown, null, undefined>,
  x: d3.ScaleLinear<number, number>,
  y: d3.ScaleLinear<number, number>,
  innerHeight: number
) {
  g.append("g")
    .attr("transform", `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x).ticks(10));

  g.append("g").call(d3.axisLeft(y).ticks(20));
}
function renderLines(
  normalizedData: [number, number[]][],
  g: d3.Selection<SVGGElement, unknown, null, undefined>,
  lineGenerator: d3.Line<[number, number | null]>,
  colorPalette: string[]
) {
  const seriesCount = normalizedData[0][1].length;
  for (let i = 0; i < seriesCount; i++) {
    g.append("path")
      .attr("fill", "none")
      .attr("stroke", colorPalette[i % colorPalette.length])
      .attr("stroke-width", 0.5)
      .attr("d", lineGenerator(normalizedData.map((d) => [d[0], d[1][i]])));
  }
}

export default function Chart({
  chart,
  width,
  height,
}: {
  chart: ChartType;
  width: number;
  height: number;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const normalizedData = normalizeData(chart.data);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const innerWidth = width - MARGIN.left - MARGIN.right;
    const innerHeight = height - MARGIN.top - MARGIN.bottom;

    const xExtent = d3.extent(normalizedData, (d) => d[0]);
    const yExtent = d3.extent(
      normalizedData
        .map((d) => d[1])
        .flat()
        .filter((v): v is number => v !== null)
    );

    const x = d3
      .scaleLinear()
      .domain(xExtent as [number, number])
      .range([0, innerWidth]);

    const y = d3
      .scaleLinear()
      .domain(yExtent as [number, number])
      .range([innerHeight, 0]);

    const lineGenerator = d3
      .line<[number, number | null]>()
      .defined((d) => d[1] !== null)
      .x((d) => x(d[0]))
      .y((d) => y(d[1]!));

    const g = svg
      .append("g")
      .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

    renderAxes(g, x, y, innerHeight);
    renderLines(normalizedData, g, lineGenerator, COLOR_PALETTE);
  }, [normalizedData, height, width]);

  return (
    <div>
      <h2>{chart.title}</h2>
      {normalizedData.length === 0 ? (
        <div>No data available for this chart</div>
      ) : (
        <svg ref={svgRef} width={width} height={height}></svg>
      )}
    </div>
  );
}
