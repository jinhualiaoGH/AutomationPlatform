import {
  attachSchedulerDispatchModeStatus,
  type DispatchModeAwareSchedulerStatus,
  type SchedulerDispatchModeReader,
} from "./dispatch_mode_aware_scheduler_status.js";


export interface SchedulerStatusReader<
  TStatus extends object,
> {
  getStatus():
    TStatus;
}


/**
 * Decorates an existing scheduler operational-status reader with the
 * current process-local dispatch-admission mode.
 *
 * The wrapped scheduler status remains authoritative for runtime state,
 * health, metrics, and all previously published fields.
 */
export class DispatchModeAwareSchedulerStatusService<
  TStatus extends object,
> {

  public constructor(
    private readonly scheduler:
      SchedulerStatusReader<TStatus>,

    private readonly dispatch:
      SchedulerDispatchModeReader,
  ) {}


  public getStatus():
    DispatchModeAwareSchedulerStatus<TStatus> {

    return attachSchedulerDispatchModeStatus(
      this.scheduler.getStatus(),
      this.dispatch,
    );
  }
}
