"use client";

import { useEffect, useReducer } from "react";

import { initialTimer, timerReducer } from "../utils/focus-timer";

export function useFocusTimer(initialMinutes: number) {
  const [state, dispatch] = useReducer(timerReducer, initialMinutes, initialTimer);
  const running = state.endsAt !== null;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => dispatch({ type: "tick", now: Date.now() }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return { ...state, running, dispatch };
}
