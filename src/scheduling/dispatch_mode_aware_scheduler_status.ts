import type {
  SchedulerDispatchMode,
} from "./scheduler_dispatch_mode_controller.js";


export interface SchedulerDispatchModeReader {
  readonly mode:
    SchedulerDispatchMode;
}


export type DispatchModeAwareSchedulerStatus<
  TStatus extends object,
> =
  TStatus & {
    readonly dispatchMode:
      SchedulerDispatchMode;
  };


/**
 * Adds process-local scheduler dispatch-admission observability to an
 * existing scheduler status object without changing or reinterpreting
 * scheduler runtime, health, ownership, or failover semantics.
 *
 * SchedulerDispatchModeController remains authoritative for dispatch
 * admission state. This projection is observational only.
 */
export function attachSchedulerDispatchModeStatus<
  TStatus extends object,
>(
  status:
    TStatus,

  dispatch:
    SchedulerDispatchModeReader,
):
DispatchModeAwareSchedulerStatus<TStatus> {

  return Object.freeze({
    ...status,

    dispatchMode:
      dispatch.mode,
  });
}
