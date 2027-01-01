import React from 'react';
import ArchiveFarewell from './ArchiveFarewell';

// The footnote reference just above the announcement also works without text fragments.
const announcement = 'https://www.janestreet.com/puzzles/shadowboxing-solution/#fnref:1:~:text=we%20have%20decided%20to%20retire,the%20puzzle%20website';

function ArchiveLink({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 13 13 3M4 3h9v9" /></svg>
  </a>;
}

export default function ArchiveNotice({ ready }) {
  return <section className="archive-notice" aria-labelledby="archive-title">
    <span className="archive-box" aria-hidden="true" />
    <h2 id="archive-title">Leaderboard updates are paused indefinitely. <ArchiveFarewell ready={ready} /></h2>
    <p>Jane Street has retired its leaderboard. This site is now a searchable archive of results through December 2026.</p>
    <div className="archive-links">
      <ArchiveLink href={announcement}>Read the announcement</ArchiveLink>
      <ArchiveLink href="https://x.com/jaceyang97/status/2119479003392467001">Learn how this site is made</ArchiveLink>
    </div>
  </section>;
}
