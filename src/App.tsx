import React, { lazy, Suspense } from 'react';
import './App.css';
import ErrorBoundary from './components/ErrorBoundary';
import Leaderboard from './features/leaderboard/Leaderboard';

const RisingStarsArticle = lazy(() => import('./features/rising-stars/RisingStarsArticle'));

function App() {
  return (
    <div className="App">
      {window.location.pathname.replace(/\/$/, '') === '/rising-stars'
        ? (
          <ErrorBoundary fallback={
            <main className="flow-load-error" role="alert">
              <h1>The Rising Stars article couldn’t load.</h1>
              <p>Reload the page to try again.</p>
              <a href="/?view=rising-stars">Back to leaderboard</a>
            </main>
          }>
            <Suspense fallback={<p role="status">Loading…</p>}><RisingStarsArticle /></Suspense>
          </ErrorBoundary>
        )
        : <Leaderboard />}
    </div>
  );
}

export default App;
