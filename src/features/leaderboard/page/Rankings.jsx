import React, { useId, useMemo } from 'react';
import { Button } from '@ui-sdk/react/button';
import { TabsIndicator, TabsList, TabsTab } from '@ui-sdk/react/tabs';
import { scopes } from './shared';
import WinnerCrown from './WinnerCrown';

const columns = { top: 'Puzzles', streaks: 'Months', rising: 'Solve rate' };

export function SelectedRankingTabs() {
  return <TabsList className="lab-tabs flow-ranking-tabs" aria-label="Rankings">
    {scopes.map(({ id, label }) => <TabsTab key={id} value={id}><span>{label}</span></TabsTab>)}
    <TabsIndicator className="flow-tab-indicator" />
  </TabsList>;
}

export function SelectedRankingHeader({ scope }) {
  return <div className="arena-columns flow-columns" aria-hidden="true"><span>Rank</span><span>Solver</span><span>{columns[scope]}</span></div>;
}

const laurels = ['gold', 'silver', 'bronze'];

function WreathedRank({ rank }) {
  // The wider half-garlands keep the flowers round even for five-digit ranks.
  const wreath = laurels[rank - 1] ?? `lei-${String(rank).length}`;
  return <span className="arena-rank flow-rank">
    <span className="flow-rank-value" data-wreath={wreath}>
      <svg className="flow-rank-wreath" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <use href={`/rank-wreaths.svg#${wreath}`} />
      </svg>
      <span className="flow-rank-number">{rank}</span>
    </span>
  </span>;
}

// Lets CSS shrink a large name until its longest word fits on one line.
function longestWordLength(name) {
  return Math.max(1, ...name.split(/\s+/).map((word) => Array.from(word).length));
}

function RankingRow({ item, lastSeen, onSelect, index, total, fitWord }) {
  const contextId = useId();
  const unit = item.score === 1 ? item.unit.replace(/s$/, '') : item.unit;
  return <li className={`arena-row${item.rank <= 3 ? ' arena-row--leading' : ''}`} data-rank={item.rank} data-row-index={index} aria-posinset={index + 1} aria-setsize={total} style={{ '--name-longest-word': fitWord, '--name-own-word': longestWordLength(item.name) }}>
    <Button className="arena-row-target" onClick={() => onSelect(item.name)} aria-label={`Open profile for ${item.name}, rank ${item.rank}, ${item.score} ${unit}`} aria-describedby={contextId}>
      <WreathedRank rank={item.rank} />
      <span className="arena-person">{item.rank === 1 && <WinnerCrown />}<span className="arena-name">{item.name}</span><span className="arena-record-context flow-record-context" id={contextId}>{lastSeen ? `Last seen ${lastSeen}` : 'Last seen unavailable'}</span></span>
      <span className="arena-score flow-score"><strong>{item.score}</strong></span>
    </Button>
  </li>;
}

export function SelectedRankedRows({ rows, data, scope, onSelect, start, total }) {
  const seenDates = useMemo(() => new Map(data.topSolvers.map((item) => [item.name, item.lastSolve])), [data.topSolvers]);
  // Podium rows fit to the longest word so far, so a lower rank never renders larger than the one above it.
  const fitWords = useMemo(() => { let podium = 1; return rows.map((item) => { const own = longestWordLength(item.name); if (item.rank > 3) return own; podium = Math.max(podium, own); return podium; }); }, [rows]);
  return <ol className="arena-rows" start={start} aria-label={scopes.find((item) => item.id === scope).label}>
    {rows.map((item, index) => <RankingRow key={item.name} item={item} lastSeen={seenDates.get(item.name)} onSelect={onSelect} index={start + index - 1} total={total} fitWord={fitWords[index]} />)}
  </ol>;
}
