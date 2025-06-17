import { useEffect } from 'react';
import * as echarts from 'echarts/core';

import {
  BarChart
} from 'echarts/charts';

import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent
} from 'echarts/components';

import {
  CanvasRenderer
} from 'echarts/renderers';

echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  BarChart,
  CanvasRenderer
]);


export default function DailyInspections({ daily_inspections_data }) {

  const okInspectionsData = daily_inspections_data?.map((item) => item?.ok_inspections);
  const ngInspectionsData = daily_inspections_data?.map((item) => item?.ng_inspections);
  const xAxisData = daily_inspections_data?.map((item) => item?.date);

  useEffect(() => {
    var chartDom = document.getElementById('main2');
    var myChart = echarts.init(chartDom);

    // Calculate the width required for the longest y-axis label
    const calculateMargin = (data) => {
      const maxLabelLength = Math.max(...data.map(value => value.toString().length));
      const approxCharWidth = 10; // Approximate width of a character in pixels
      return maxLabelLength * approxCharWidth + 40; // Add some padding
    };

    const leftMargin = calculateMargin(okInspectionsData);
    const rightMargin = calculateMargin(ngInspectionsData);

    var option;

    const colors = ['#395dab', '#707784'];
    option = {
      color: colors,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross'
        }
      },
      grid: {
        left: `${leftMargin}px`,
        right: `${rightMargin}px`,
        bottom: '115px',
        top: '65px'
      },
      legend: {
        data: ['OK Batteries', 'NG Batteries']
      },
      xAxis: [
        {
          type: 'category',
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: {
            interval: 0, // Show all labels
            rotate: 45, // Rotate labels for better visibility if needed
          },
          // prettier-ignore
          data: xAxisData
        }
      ],
      yAxis: [
        {
          type: 'value',
          name: 'OK Batteries',
          nameGap: 22,
          position: 'left',
          alignTicks: true,
          axisLine: {
            show: true,
            lineStyle: {
              color: colors[0]
            }
          },
          axisLabel: {
            formatter: '{value}',
          }
        },
        {
          type: 'value',
          name: 'NG Batteries',
          nameGap: 22,
          position: 'right',
          alignTicks: true,
          offset: 0,
          axisLine: {
            show: true,
            lineStyle: {
              color: colors[1]
            }
          },
          axisLabel: {
            formatter: '{value}',
          }
        }
      ],
      dataZoom: [
        {
          type: 'slider',
          xAxisIndex: 0,
          start: 0,
          end: 100
        }
      ],
      series: [
        {
          name: 'OK Batteries',
          type: 'bar',
          data: okInspectionsData,
          label: {
            show: true,
            position: 'top', // Position the label on top of the bar
            fontFamily: 'Inter',
            fontSize: 14,
            fontWeight: 'normal',
            fontStyle: 'normal',
            lineHeight: 20, // Line height in pixels
            color: '#707784',
            formatter: function (params) {
              // Format large numbers with commas
              return params.value.toLocaleString();
            }
          }
        },
        {
          name: 'NG Batteries',
          type: 'bar',
          yAxisIndex: 1,
          data: ngInspectionsData,
          label: {
            show: true,
            position: 'top', // Position the label on top of the bar
            fontFamily: 'Inter',
            fontSize: 14,
            fontWeight: 'normal',
            fontStyle: 'normal',
            lineHeight: 20, // Line height in pixels
            color: '#707784',
            formatter: function (params) {
              // Format large numbers with commas
              return params.value.toLocaleString();
            }
          }
        }
      ]
    };

    option && myChart.setOption(option);

    // Cleanup on component unmount
    return () => {
      myChart.dispose();
    };
  }, [daily_inspections_data]);

  return (
    <div id="main2" style={{ width: '100%', height: '420px' }}></div>
  );
}
