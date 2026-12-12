import React, { lazy, Suspense } from 'react';
import ErrorBoundary from '../../../components/ErrorBoundary';

const MonthlyChart = lazy(() => import('../../../components/charts/AdvancedCharts').then((module) => ({ default: module.MonthlyParticipationChart })));

export default function NewReturningCard({ puzzles, loading }) {
  return <section className="ladder-insight flow-card flow-trends flow-data-card flow-new-returning selected-sidebar-card" aria-label="New and returning solvers">
    <h2>New &amp; returning</h2>
    <div className="chart-container mini growth-chart-tabs">
      <ErrorBoundary fallback={<p className="flow-data-note" role="status">Monthly solver data couldn’t load. Reload to try again.</p>}>
        <Suspense fallback={<p role="status">Loading monthly solvers…</p>}><MonthlyChart puzzles={puzzles} loading={loading} /></Suspense>
      </ErrorBoundary>
    </div>
  </section>;
}
