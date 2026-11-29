import ChartPrimitive from "react-apexcharts";
import useIsDark from "@/hooks/useIsDark";

const COLORS = {
    light: {
        primary: "oklch(0.5858 0.222 17.6)",
        accent: "oklch(0.645 0.2154 16.4)",
        amber: "oklch(0.7686 0.1647 70.1)",
        green: "oklch(0.6271 0.1699 149.2)",
        red: "oklch(0.5771 0.2152 27.3)",
        blue: "oklch(0.2101 0.0318 264.7)",
        violet: "oklch(0.551 0.0234 264.4)",
        pending: "oklch(0.7686 0.1647 70.1)",
        foreground: "oklch(0.2101 0.0318 264.7)",
        muted: "oklch(0.551 0.0234 264.4)",
        border: "oklch(0.9276 0.0058 264.5)",
        grid: "oklch(0.9276 0.0058 264.5)",
        heatmapEmpty: "oklch(0.9846 0.0017 247.8)",
        palette: [
            "oklch(0.5858 0.222 17.6)",
            "oklch(0.2101 0.0318 264.7)",
            "oklch(0.6271 0.1699 149.2)",
            "oklch(0.7686 0.1647 70.1)",
            "oklch(0.5771 0.2152 27.3)",
        ],
    },
    dark: {
        primary: "oklch(0.5858 0.222 17.6)",
        accent: "oklch(0.7192 0.169 13.4)",
        amber: "oklch(0.8369 0.1644 84.4)",
        green: "oklch(0.7227 0.192 149.6)",
        red: "oklch(0.6368 0.2078 25.3)",
        blue: "oklch(0.9846 0.0017 247.8)",
        violet: "oklch(0.7137 0.0192 261.3)",
        pending: "oklch(0.8369 0.1644 84.4)",
        foreground: "oklch(0.9846 0.0017 247.8)",
        muted: "oklch(0.7137 0.0192 261.3)",
        border: "oklch(0.3072 0.0321 259.7)",
        grid: "oklch(0.3072 0.0321 259.7)",
        heatmapEmpty: "oklch(0.2101 0.0318 264.7)",
        palette: [
            "oklch(0.5858 0.222 17.6)",
            "oklch(0.9846 0.0017 247.8)",
            "oklch(0.7227 0.192 149.6)",
            "oklch(0.8369 0.1644 84.4)",
            "oklch(0.6368 0.2078 25.3)",
        ],
    },
};

function hasNoData(series) {
    if (!Array.isArray(series) || series.length === 0) return true;

    const values = series.flatMap((entry) =>
        Array.isArray(entry.data)
            ? entry.data.map((point) =>
                  typeof point === "number"
                      ? point
                      : Number(point?.y ?? point?.value ?? 0),
              )
            : [Number(entry)],
    );

    return values.length === 0 || values.every((value) => !value);
}

export default function Chart({
    type,
    series,
    options = {},
    height,
    emptyMessage = "No data for this period",
    statusColors = false,
    categoryColors = {},
}) {
    const isDark = useIsDark();
    const palette = isDark ? COLORS.dark : COLORS.light;

    if (type !== "heatmap" && hasNoData(series)) {
        return (
            <div
                className="grid w-full place-items-center text-sm text-muted-foreground"
                style={{ height }}
                role="status"
            >
                {emptyMessage}
            </div>
        );
    }

    const colors =
        statusColors || Object.keys(categoryColors).length > 0
            ? (options.labels ?? []).map((label, index) => {
                  const category = label.toLowerCase().trim();
                  const categoryColor = categoryColors[category];
                  if (categoryColor && palette[categoryColor]) {
                      return palette[categoryColor];
                  }
                  if (statusColors) {
                      if (category === "processing") return palette.accent;
                      if (category === "pending") return palette.pending;
                      if (["failed", "failure"].includes(category)) return palette.red;
                      if (["cancel", "cancelled", "canceled"].includes(category)) {
                          return palette.blue;
                      }
                      if (["success", "succeeded", "completed", "paid"].includes(category)) {
                          return palette.green;
                      }
                  }
                  return palette.palette[index % palette.palette.length];
              })
            : palette.palette;

    const chartOptions = {
        ...options,
        chart: {
            ...options.chart,
            background: "transparent",
            fontFamily: "inherit",
            foreColor: palette.muted,
            height,
            toolbar: { ...options.chart?.toolbar, show: false },
        },
        colors: options.colors ?? colors,
        plotOptions:
            type === "heatmap"
                ? {
                      ...options.plotOptions,
                      heatmap: {
                          ...options.plotOptions?.heatmap,
                          colorScale: {
                              ...options.plotOptions?.heatmap?.colorScale,
                              ranges: [
                                  {
                                      from: 0,
                                      to: 0,
                                      color: palette.heatmapEmpty,
                                      name: "No orders",
                                  },
                                  {
                                      from: 1,
                                      to: Number.MAX_SAFE_INTEGER,
                                      color: palette.primary,
                                      name: "Orders",
                                  },
                              ],
                          },
                      },
                  }
                : options.plotOptions,
        grid: {
            ...options.grid,
            borderColor: palette.grid,
        },
        theme: {
            ...options.theme,
            mode: isDark ? "dark" : "light",
        },
    };

    return (
        <div className="min-w-0 w-full overflow-hidden">
            <ChartPrimitive
                type={type}
                height={height}
                series={series}
                options={chartOptions}
            />
        </div>
    );
}
