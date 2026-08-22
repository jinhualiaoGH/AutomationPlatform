import type {
  TriggerDispatchSummary,
} from "./trigger_dispatcher.js";

import type {
  SchedulerDispatcher,
} from "./scheduler_polling_loop.js";

import {
  SchedulerDispatchModeController,
} from "./scheduler_dispatch_mode_controller.js";


/**
 * Dispatch-admission adapter.
 *
 * While paused, the polling loop remains alive but the underlying
 * dispatcher is not invoked.
 *
 * While active, dispatch delegates unchanged so all existing
 * downstream metrics, fencing, ownership, and execution behavior
 * remains intact.
 */
export class PauseAwareSchedulerDispatcher
implements SchedulerDispatcher {
  public constructor(
    private readonly dispatcher:
      SchedulerDispatcher,

    private readonly modeController:
      SchedulerDispatchModeController,
  ) {}


  public async dispatchDue(
    evaluatedAtUtc:
      Date,

    limit?:
      number,
  ):
    Promise<TriggerDispatchSummary> {

    if (
      this.modeController.mode ===
      "paused"
    ) {
      return {
        evaluatedAtUtc:
          new Date(
            evaluatedAtUtc.getTime(),
          ),

        candidates:
          0,

        dispatched:
          0,

        skipped:
          0,

        failed:
          0,

        outcomes:
          [],
      };
    }

    return this.dispatcher.dispatchDue(
      evaluatedAtUtc,
      limit,
    );
  }
}
