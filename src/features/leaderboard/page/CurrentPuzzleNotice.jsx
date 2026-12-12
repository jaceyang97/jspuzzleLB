import React from 'react';
import NewSolversBanner from '../components/NewSolversBanner';
import { AnnouncementIcon } from '../../../components/icons/AnnouncementIcon';
import './styles/current-puzzle-notice.css';

function PuzzleActivityLink({ puzzleName, hasNew }) {
  return <span className="current-puzzle-context">
    <span className="lh-announcement-icon" aria-hidden="true"><AnnouncementIcon variant="ink-cutout" /></span>
    <span className="current-puzzle-new">{hasNew ? 'NEW TODAY' : 'CURRENT PUZZLE'}</span>
    {hasNew && <span className="current-puzzle-for">for</span>}
    <a className="current-puzzle-title" href="https://www.janestreet.com/puzzles/current-puzzle/" target="_blank" rel="noreferrer" aria-label={`Open current puzzle: ${puzzleName}`}>{puzzleName}</a>
  </span>;
}

export default function CurrentPuzzleNotice({ data, onSelect }) {
  const progress = data.currentPuzzleProgress;
  const reportDate = data.generatedAt?.slice(0, 10);
  const hasNew = reportDate && progress?.timeline.some(entry => entry.timestamp.slice(0, 10) === reportDate);
  const showQuiet = reportDate && progress && !hasNew;
  const stateClass = hasNew ? ' current-puzzle-notice--new' : showQuiet ? ' current-puzzle-notice--quiet' : '';
  return <section className={`selected-notice current-puzzle-notice${stateClass}`} aria-label="Current puzzle activity">
    <div className="lh-notice current-puzzle-content">
      {showQuiet ? <div className="header-activity">
        <div className="header-activity-row">
          <span className="header-activity-context"><PuzzleActivityLink puzzleName={progress.puzzleName} hasNew={false} /></span>
          <span className="header-activity-preview current-puzzle-status">No new solvers today</span>
        </div>
      </div> : <NewSolversBanner inline puzzleContext={hasNew ? <PuzzleActivityLink puzzleName={progress.puzzleName} hasNew /> : undefined} currentPuzzleProgress={progress} generatedAt={data.generatedAt} monthlyParticipation={data.monthlyParticipation} onSolverClick={onSelect} />}
    </div>
  </section>;
}
