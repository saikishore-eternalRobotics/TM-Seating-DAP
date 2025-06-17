import { useEffect } from "react";
import * as echarts from "echarts/core";

// Import required chart types and components
import { BarChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DatasetComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

// Register only used components
echarts.use([
  BarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DatasetComponent,
  CanvasRenderer,
]);


export default function ModelSummary({ model_summary_data }) {
  useEffect(() => {
    const chartDom = document.getElementById("main");
    const myChart = echarts.init(chartDom);
    console.log(model_summary_data);
    
    const datasetSource = [
      ["Model", "OK", "NG"],
      ...model_summary_data?.map((item) => [
        item?.model_type,
        item?.ok_inspections || 0,
        item?.ng_inspections || 0,
      ]),
    ];
    const option = {
      grid: {
        bottom: "6%",
      },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
      },
      legend: {
        top: 0,
      },
      dataset: {
        source: datasetSource,
      },
      xAxis: { type: "category" },
      yAxis: {},
      series: [
        {
          type: "bar",
          name: "OK",
          itemStyle: {
            color: "#395dab",
          },
          label: {
            show: true,
            position: "top",
            fontSize: 12,
            color: "#333",
          },
        },
        {
          type: "bar",
          name: "NG",
          itemStyle: {
            color: "#d3d6da",
          },
          label: {
            show: true,
            position: "top",
            fontSize: 12,
            color: "#333",
          },
        },
      ],
    };

    myChart.setOption(option);

    return () => {
      myChart.dispose();
    };
  }, [model_summary_data]);

  return <div id="main" style={{ width: "100%", height: "300px" }}></div>;
}
