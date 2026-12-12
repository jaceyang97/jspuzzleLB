import React, { lazy, Suspense } from 'react';
import ErrorBoundary from '../../../components/ErrorBoundary';

const GrowthChart = lazy(() => import('../../../components/charts/Charts').then((module) => ({ default: module.SolversGrowthBody })));

export default function TotalSolversCard({ data, id }) {
  return <section id={id} tabIndex={id ? -1 : undefined} className="ladder-insight flow-card flow-trends flow-data-card flow-total-solvers selected-sidebar-card" aria-label="Total solvers">
    <h2>Total solvers</h2>
    <div className="chart-container mini growth-chart-tabs">
      <ErrorBoundary fallback={<p className="flow-data-note" role="status">Solver history couldn’t load. Reload to try again.</p>}>
        <Suspense fallback={<p role="status">Loading solver history…</p>}><GrowthChart data={data.solversGrowth} endpoint /></Suspense>
      </ErrorBoundary>
    </div>
  </section>;
}
