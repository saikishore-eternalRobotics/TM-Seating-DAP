import { Suspense } from 'react';

const ChartLoader = ({ Component }) => (
  <Suspense fallback={<div>Loading chart...</div>}>
    {Component}
  </Suspense>
);

export default ChartLoader;