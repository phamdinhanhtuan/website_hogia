"use client";

import { Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { WEEKLY_FLOW } from "@/lib/mock-data";

const flowConfig = {
  nhap: { label: "Nhập kho (kg)", color: "var(--chart-1)" },
  xuat: { label: "Xuất sản xuất (kg)", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** Biểu đồ cột kiểu "Revenue Updates" của template, đổi sang khối lượng nhập/xuất vật lý theo tuần. */
export function FlowChart() {
  return (
    <ChartContainer config={flowConfig} className="aspect-auto h-[280px] w-full">
      <BarChart data={WEEKLY_FLOW} barGap={4} margin={{ left: -8, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => v.toLocaleString("vi-VN")} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" formatter={(value, name) => (
          <span className="flex w-full justify-between gap-4">
            <span className="text-muted-foreground">{flowConfig[name as keyof typeof flowConfig]?.label}</span>
            <span className="font-medium tabular-nums">{Number(value).toLocaleString("vi-VN")} kg</span>
          </span>
        )} />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="nhap" fill="var(--color-nhap)" radius={[6, 6, 6, 6]} maxBarSize={14} />
        <Bar dataKey="xuat" fill="var(--color-xuat)" radius={[6, 6, 6, 6]} maxBarSize={14} />
      </BarChart>
    </ChartContainer>
  );
}

export type DonutSlice = { key: string; label: string; kg: number; color: string };

export function StatusDonut({ data, totalLabel }: { data: DonutSlice[]; totalLabel: string }) {
  const config = Object.fromEntries(data.map((d) => [d.key, { label: d.label, color: d.color }])) satisfies ChartConfig;
  const total = data.reduce((s, d) => s + d.kg, 0);
  return (
    <ChartContainer config={config} className="mx-auto aspect-square h-[210px]">
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="key" formatter={(value, _n, item) => (
          <span className="flex w-full justify-between gap-4">
            <span className="text-muted-foreground">{(item.payload as DonutSlice).label}</span>
            <span className="font-medium tabular-nums">{Number(value).toLocaleString("vi-VN")} kg</span>
          </span>
        )} />} />
        <Pie data={data} dataKey="kg" nameKey="key" innerRadius={64} outerRadius={92} strokeWidth={3} paddingAngle={2} cornerRadius={4}>
          {data.map((d) => (
            <Cell key={d.key} fill={d.color} />
          ))}
          <Label
            content={({ viewBox }) => {
              if (!viewBox || !("cx" in viewBox)) return null;
              return (
                <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                  <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) - 6} className="fill-foreground text-xl font-semibold">
                    {total.toLocaleString("vi-VN")}
                  </tspan>
                  <tspan x={viewBox.cx} y={(viewBox.cy ?? 0) + 16} className="fill-muted-foreground text-xs">
                    {totalLabel}
                  </tspan>
                </text>
              );
            }}
          />
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}
