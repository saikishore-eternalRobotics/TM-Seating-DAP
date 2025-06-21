import { useEffect } from "react";
import * as echarts from "echarts/core";

import { PieChart } from "echarts/charts";
import {
  TooltipComponent,
  LegendComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([
  PieChart,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
]);

export default function InspectionSummary({ inspections_data }) {
  useEffect(() => {
    const chartDom = document.getElementById("main1");
    const myChart = echarts.init(chartDom);

    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'horizontal',
        bottom: -7,
        textStyle: {
          fontFamily: 'Inter',
          fontSize: 14,
          color: '#707784',
        }
      },
      series: [
        {
          name: 'Inspection Result',
          type: 'pie',
          radius: ['50%', '80%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            position: 'inside',
            formatter: '{b}\n{d}%',
            fontSize: 14,
            fontFamily: 'Inter',
          },
          labelLine: {
            show: false
          },
          data: [
            {
              value: inspections_data?.ok_inspections ,
              name: 'OK',
              itemStyle: { color: '#395dab' }
            },
            {
              value: inspections_data?.ng_inspections ,
              name: 'NG',
              itemStyle: { color: '#d3d6da' }
            }
          ]
        }
      ]
    };

    myChart.setOption(option);

    return () => {
      myChart.dispose();
    };
  }, [inspections_data]);

  return <div id="main1" style={{ width: "100%", height: "300px" }}></div>;
}
