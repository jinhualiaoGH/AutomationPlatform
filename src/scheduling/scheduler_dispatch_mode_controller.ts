export type SchedulerDispatchMode =
  | "active"
  | "paused";


export type SchedulerDispatchModeTransition = {
  readonly previousMode:
    SchedulerDispatchMode;

  readonly currentMode:
    SchedulerDispatchMode;

  readonly changed:
    boolean;
};


/**
 * Process-local dispatch-admission state.
 *
 * This state is deliberately independent from SchedulerRuntimeState.
 * Pausing dispatch must not stop the runtime, polling loop, ownership,
 * lease renewal, or fencing lifecycle.
 */
export class SchedulerDispatchModeController {
  private currentMode:
    SchedulerDispatchMode =
      "active";


  public get mode():
    SchedulerDispatchMode {

    return this.currentMode;
  }


  public pause():
    SchedulerDispatchModeTransition {

    return this.transitionTo(
      "paused",
    );
  }


  public resume():
    SchedulerDispatchModeTransition {

    return this.transitionTo(
      "active",
    );
  }


  public reset():
    SchedulerDispatchModeTransition {

    return this.transitionTo(
      "active",
    );
  }


  private transitionTo(
    nextMode:
      SchedulerDispatchMode,
  ):
    SchedulerDispatchModeTransition {

    const previousMode =
      this.currentMode;

    this.currentMode =
      nextMode;

    return {
      previousMode,

      currentMode:
        this.currentMode,

      changed:
        previousMode !==
        this.currentMode,
    };
  }
}
