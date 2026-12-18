// A quote or reply is an excerpt. A summary or note is edited copy.
export const feedbackEntries = [
  {
    slug: 'restore-streak',
    date: '2026-12',
    topic: 'Restored streak',
    quote: `Very minor one. I'm both "[First Last]" and "[first last]" from [month] which breaks my streak ! Many thanks for producing this page, great work.`,
    note: 'Thanks for catching this! I merged the two names, and the missing solve now counts toward your streak.',
  },

  {
    slug: 'percentile',
    date: '2026-12-02',
    topic: 'Percentile',
    quote: 'Maybe an average percentile leaderboard with a minimum # of puzzles solved?',
    note: `Thanks for the suggestion! I love seeing people jump on a new puzzle right away. However, we all fit puzzles into our lives differently, and showing up matters more to me. In my opinion, cracking it in the last few days counts just as much.

So for now, I’ll keep the main board ranked by puzzles solved. You can still see average percentile on solver profiles.`,
  },

  {
    slug: 'duplicate-puzzle',
    date: '2026-11',
    topic: 'Duplicate puzzle',
    summary: `A solver spotted that October 2026's It's a Metric, Too appeared twice, inflating the total puzzle count. They suggested checking whether the site kept the old listing when the puzzle moved to the archive.`,
    note: `Thanks for catching this, [name]! I fixed it. The updater now matches entries by month, so when the puzzle URL changes it keeps the existing record and solver timestamps. I checked that the duplicate hadn't affected any rankings or streaks.`,
  },

  {
    slug: 'merge-profiles',
    date: '2026-11-03',
    topic: 'Profile names',
    quote: `... I really like your Jane Street Puzzle leaderboard, and I check it frequently. I submitted my answer to the puzzle today and I noticed that, because I typed my name in all lowercase (as "[first last]" rather than "[First Last]") on the JS submission form, it's been indexed separately from my main profile. Do you think it's possible for you to merge them both under "[First Last]"?

Sorry about this and thank you for the site! ...`,
    reply: `I got you. It's been updated.

Thanks for visiting!`,
  },

  {
    slug: 'late-additions',
    date: '2026-04-25',
    topic: 'Late additions',
    quote: `... Really without your JS leaderboard, I'd just be a name scattered across a bunch of puzzle pages. I wanted to reach out to a) tell you the leaderboard is great! and b) point out that JS updated the correct solver list for last month's puzzle pretty late (after it was already in the archive) so I think your leaderboard updated before the last few names (including me) were added.

If it's easy to just refresh that page that would be great (it'd be a shame for a [duration] streak to look like it ended). If it's too much trouble, don't sweat it. Just figured I'd ask!`,
    note: 'Nice find, [name]. I fixed it and put the missing names back on the list. The site now rechecks each puzzle for 30 days after it’s archived.',
  },

  {
    slug: 'group-names',
    date: '2025-11',
    topic: 'Group solves',
    summary: `A solver suggested splitting group names so teammates get credit on their own profiles. They pointed out that even the same team could end up with two separate records:

foo & bar
bar & foo

It's easier to follow your progress when those solves count toward the same streak.`,
    note: `I think splitting on punctuation would misread some names. And a team solve is its own entry, even when we know who was on the team.

If you'd like your profile to include your group solves, send me the names you used and I can link them up.`,
  },

  {
    slug: 'dashboard',
    date: '2025-03-15',
    topic: 'The dashboard',
    quote: `This is an awesome project, Jace! I am a big fan of this. It's very clean and I like the dashboard to see all the stats / info. ...

Someone in the past made a similarly spirited website [link] but yours is better / more modern.`,
    reaction: { emoji: '🙂', label: 'Jace reacted with a smile' },
  },
];
