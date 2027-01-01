import { act, fireEvent, renderHook } from '@testing-library/react';
import createElevatorSound from '../elevatorSound';
import useElevator from '../useElevator';

vi.mock('../elevatorSound', () => ({ default: vi.fn() }));

const originalMatchMedia = window.matchMedia;
const createMotionPreference = matches => ({
  matches,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.resetAllMocks();
});

test('reduced motion goes to the top without starting a ride or audio', () => {
  window.matchMedia = vi.fn(() => createMotionPreference(true));
  const arrive = vi.fn();
  const { result } = renderHook(() => useElevator(arrive));

  act(() => result.current.elevate());

  expect(arrive).toHaveBeenCalledTimes(1);
  expect(createElevatorSound).not.toHaveBeenCalled();
  expect(result.current.riding).toBe(false);
});

test('Escape cancels pending audio and removes ride listeners', async () => {
  const preference = createMotionPreference(false);
  window.matchMedia = vi.fn(() => preference);
  let finishLoading;
  const sound = {
    start: vi.fn(() => new Promise(resolve => { finishLoading = resolve; })),
    stop: vi.fn(),
  };
  createElevatorSound.mockReturnValue(sound);
  const arrive = vi.fn();
  const { result } = renderHook(() => useElevator(arrive));
  act(() => result.current.elevate());
  expect(result.current.riding).toBe(true);

  fireEvent.keyDown(window, { key: 'Escape' });
  await act(async () => { finishLoading({ duration: 15000, getProgress: () => 0 }); });

  expect(result.current.riding).toBe(false);
  expect(sound.stop).toHaveBeenCalledTimes(1);
  expect(arrive).not.toHaveBeenCalled();
  const [, onPreferenceChange] = preference.addEventListener.mock.calls[0];
  expect(preference.removeEventListener).toHaveBeenCalledWith('change', onPreferenceChange, undefined);
});
