export type TimerState = {
  /** Session length in seconds. */
  duration: number;
  /** Seconds left, as shown on the clock. */
  remaining: number;
  /** Epoch ms when the running session ends; null while paused or stopped. */
  endsAt: number | null;
  /** Minutes completed in this page session. */
  completedMinutes: number;
  sessions: number;
};

/** `now` is epoch ms, so the countdown follows the clock and not the tick count. */
export type TimerAction =
  | { type: "tick"; now: number }
  | { type: "toggle"; now: number }
  | { type: "reset" }
  | { type: "preset"; minutes: number };

export function initialTimer(minutes: number): TimerState {
  return {
    duration: minutes * 60,
    remaining: minutes * 60,
    endsAt: null,
    completedMinutes: 0,
    sessions: 0,
  };
}

function advance(state: TimerState, now: number): TimerState {
  if (state.endsAt === null) return state;
  const remaining = Math.ceil((state.endsAt - now) / 1000);
  if (remaining > 0) return { ...state, remaining };
  return {
    ...state,
    remaining: state.duration,
    endsAt: null,
    completedMinutes: state.completedMinutes + state.duration / 60,
    sessions: state.sessions + 1,
  };
}

export function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case "tick":
      return advance(state, action.now);
    case "toggle":
      return state.endsAt === null
        ? { ...state, endsAt: action.now + state.remaining * 1000 }
        : { ...advance(state, action.now), endsAt: null };
    case "reset":
      return { ...state, remaining: state.duration, endsAt: null };
    case "preset":
      return {
        ...state,
        duration: action.minutes * 60,
        remaining: action.minutes * 60,
        endsAt: null,
      };
  }
}
