import React from 'react';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createAgent } from '@ui-sdk/react/agent';
import ProjectInfoCard, { useFeedbackForm } from '../ProjectInfoCard';
import { useFeedbackHistory } from '../FeedbackHistory';

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

function Card(props) {
  const feedback = useFeedbackForm();
  return <ProjectInfoCard {...props} feedback={feedback} />;
}

function CardWithHistory() {
  const { slug, open, close } = useFeedbackHistory();
  return <Card historySlug={slug} onOpenHistory={open} onBack={close} />;
}

test('opens the full feedback history and returns to the form with the draft intact', async () => {
  const initialUrl = window.location.href;
  try {
    window.history.replaceState(null, '', '/?view=streaks');
    render(<CardWithHistory />);
    fireEvent.input(screen.getByRole('textbox'), { target: { value: 'A draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'Past feedback' }));
    expect(screen.getByRole('region', { name: 'Feedback messages' })).toBeInTheDocument();
    const topics = screen.getAllByRole('article').map(article => article.getAttribute('aria-label'));
    expect(topics).toEqual(['The dashboard', 'Group solves', 'Late additions', 'Profile names', 'Duplicate puzzle', 'Percentile', 'Restored streak']);
    expect(screen.getAllByRole('time').map(time => time.getAttribute('datetime')))
      .toEqual(['2025-03-15', '2025-11', '2026-04-25', '2026-11-03', '2026-11', '2026-12-02', '2026-12']);
    expect(window.location.search).toBe('?view=streaks&qa=history');
    fireEvent.click(screen.getByRole('button', { name: 'Back to feedback form' }));
    expect(await screen.findByRole('textbox')).toHaveValue('A draft');
    expect(window.location.search).toBe('?view=streaks');
  } finally {
    window.history.replaceState(null, '', initialUrl);
  }
});

test('opens a shared entry in the history and returns to the local form', () => {
  const initialUrl = window.location.href;
  try {
    window.history.replaceState(null, '', '/?qa=late-additions');
    render(<CardWithHistory />);
    expect(screen.getByRole('article', { name: 'Late additions' })).toHaveTextContent('[duration]');
    fireEvent.click(screen.getByRole('button', { name: 'Back to feedback form' }));
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(window.location.search).toBe('');
  } finally {
    window.history.replaceState(null, '', initialUrl);
  }
});

test('submits feedback once and clears the draft only after acceptance', async () => {
  let accept;
  global.fetch = jest.fn(() => new Promise(resolve => { accept = resolve; }));
  render(<Card />);
  const field = screen.getByRole('textbox', { name: 'Features, fixes, feedback…' });
  expect(screen.getByRole('button', { name: 'Send feedback' })).toBeDisabled();
  fireEvent.input(field, { target: { value: '  Please add a date filter.  ' } });
  fireEvent.submit(field.form);
  fireEvent.submit(field.form);
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({ message: 'Please add a date filter.', website: '' });
  expect(field).toHaveAttribute('readonly');
  expect(field).toHaveValue('  Please add a date filter.  ');
  expect(screen.getByRole('button', { name: 'Sending feedback' })).toBeDisabled();
  await act(async () => { accept({ ok: true, json: async () => ({ ok: true }) }); });
  expect(field).toHaveValue('');
  expect(screen.getByRole('status')).toHaveTextContent('Sent. Thank you!');
});

test.each([
  ['network failure', () => Promise.reject(new Error('Offline')), 'Could not send. Please try again.'],
  ['mail failure', async () => ({ ok: false, status: 502 }), 'Could not send. Please try again.'],
  ['rate limit', async () => ({ ok: false, status: 429 }), 'Please wait a few minutes before sending again.'],
  ['unexpected response', async () => ({ ok: true, json: async () => ({}) }), 'Could not send. Please try again.'],
])('keeps the draft after %s', async (_name, response, notice) => {
  global.fetch = jest.fn(response);
  render(<Card />);
  const field = screen.getByRole('textbox', { name: 'Features, fixes, feedback…' });
  fireEvent.input(field, { target: { value: 'Please fix my name.' } });
  fireEvent.submit(field.form);
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(notice));
  expect(field).toHaveValue('Please fix my name.');
  expect(screen.getByRole('button', { name: 'Send feedback' })).toBeEnabled();
});

test('Ctrl+Enter submits while Enter preserves multiline input', async () => {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ ok: true }) }));
  render(<Card />);
  const field = screen.getByRole('textbox', { name: 'Features, fixes, feedback…' });
  fireEvent.input(field, { target: { value: 'A suggestion' } });
  fireEvent.keyDown(field, { key: 'Enter' });
  fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true, isComposing: true });
  expect(global.fetch).not.toHaveBeenCalled();
  fireEvent.keyDown(field, { key: 'Enter', ctrlKey: true });
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
});

test('an agent cannot submit a filled feedback form without human confirmation', async () => {
  global.fetch = jest.fn();
  const agent = createAgent();
  render(<Card />);
  const field = screen.getByRole('textbox', { name: 'Features, fixes, feedback…' });
  fireEvent.input(field, { target: { value: 'A suggestion' } });

  expect(screen.getByRole('button', { name: 'Send feedback' })).toBeEnabled();
  const result = await agent.act({ steps: [{ ref: 'Send feedback', action: 'press' }] });

  expect(JSON.stringify(result)).toContain('Needs a person');
  expect(global.fetch).not.toHaveBeenCalled();
  expect(field).toHaveValue('A suggestion');
});
