import { useEffect } from "react";
import * as echarts from "echarts/core";

import { BarChart, LineChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  AxisPointerComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  BarChart,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  AxisPointerComponent,
  CanvasRenderer,
]);


export default function DefectSummary({defects_data}) {
  const calculateMargin = (data) => {
    const maxLabelLength = Math.max(
      ...data.map((value) => value.toString().length)
    );
    const approxCharWidth = 8;
    return maxLabelLength * approxCharWidth + 50;
  };

  useEffect(() => {
    var chartDom = document.getElementById("main1");
    var myChart = echarts.init(chartDom);

    // Sort data in descending order for Pareto
    const sortedEntries = Object.entries(defects_data).sort(
      (a, b) => b[1] - a[1]
    );
    const xAxisData = sortedEntries.map(([key]) => {
      if(key === "marking_ng_count") return "Marking";
      else if(key === "arrangement_ng_count") return "Arrangement";
      else if(key === "plates_count_ng_count") return "Plates Count";
      return key;
    });
    const yAxisData = sortedEntries.map(([, value]) => value);

    const total = yAxisData.reduce((acc, val) => acc + val, 0);

    // Cumulative percentages
    const cumulativePercentages = [];
    let sum = 0;
    for (let i = 0; i < yAxisData.length; i++) {
      sum += yAxisData[i];
      cumulativePercentages.push(((sum / total) * 100).toFixed(1));
    }

    const leftMargin = calculateMargin(yAxisData);
    const rightMargin = calculateMargin(cumulativePercentages);

    const option = {
      grid: {
        left: `${leftMargin}px`,
        right: `${rightMargin}px`,
        bottom: "7%",
        top: "8%",
      },
      xAxis: {
        data: xAxisData,
        axisTick: { show: false },
        axisLine: { show: true, lineStyle: { color: "#e5e7eb" } },
        axisLabel: {
          fontFamily: "Inter",
          fontSize: 12,
          color: "#707784",
          align: "center",
        },
      },
      yAxis: [
        {
          type: "value",
          axisLine: { show: true, lineStyle: { color: "#e5e7eb" } },
          axisLabel: {
            fontFamily: "Inter",
            fontSize: 14,
            color: "#707784",
            formatter: (value) => value.toLocaleString(),
          },
          splitLine: { lineStyle: { type: "dashed" } },
        },
        {
          type: "value",
          axisLine: { show: true, lineStyle: { color: "#e5e7eb" } },
          axisLabel: {
            show: true,
            formatter: "{value} %",
            fontFamily: "Inter",
            fontSize: 14,
            color: "#707784",
          },
          splitLine: { show: false },
          position: "right",
          min: 0,
          max: 100,
        },
      ],
      series: [
        {
          name: "Defects",
          type: "bar",
          data: yAxisData,
          barWidth: "42px",
          itemStyle: {
            color: "#395dab",
            borderRadius: [5, 5, 0, 0],
          },
          label: {
            show: true,
            position: "top",
            fontFamily: "Inter",
            fontSize: 14,
            color: "#707784",
            formatter: (params) => {
              const count = params.value.toLocaleString();
              return count;
            },
          },
        },
        {
          name: "Cumulative %",
          type: "line",
          data: cumulativePercentages,
          yAxisIndex: 1,
          symbol: "circle",
          symbolSize: 8,
          itemStyle: { color: "#f6c863" },
          label: {
            show: true,
            position: "top",
            fontFamily: "Inter",
            fontSize: 14,
            color: "#f6c863",
            formatter: (params) => `${params.value}%`,
          },
        },
      ],
    };

    myChart.setOption(option);

    return () => {
      myChart.dispose();
    };
  }, [defects_data]);

  return <div id="main1" style={{ width: "100%", height: "300px" }}></div>;
}
