import type {
  SchedulerDispatchMode,
  SchedulerDispatchModeTransition,
} from "./scheduler_dispatch_mode_controller.js";


export type SchedulerDispatchPauseResumeCommand =
  | "pause"
  | "resume";


export type SchedulerDispatchPauseResumeDisposition =
  | "executed"
  | "noop";


export interface SchedulerDispatchPauseResumeResult {
  command:
    SchedulerDispatchPauseResumeCommand;

  disposition:
    SchedulerDispatchPauseResumeDisposition;

  previousMode:
    SchedulerDispatchMode;

  currentMode:
    SchedulerDispatchMode;

  changed:
    boolean;

  reason:
    string | null;
}


export interface SchedulerDispatchPauseResumeTarget {
  readonly mode:
    SchedulerDispatchMode;

  pause():
    SchedulerDispatchModeTransition;

  resume():
    SchedulerDispatchModeTransition;
}
