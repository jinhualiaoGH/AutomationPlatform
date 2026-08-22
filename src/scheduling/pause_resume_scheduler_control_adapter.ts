import type {
  SchedulerDispatchPauseResumeCommand,
  SchedulerDispatchPauseResumeResult,
  SchedulerDispatchPauseResumeTarget,
} from "./scheduler_dispatch_pause_resume_control.js";


export class PauseResumeSchedulerControlAdapter {

  public constructor(
    private readonly target:
      SchedulerDispatchPauseResumeTarget,
  ) {}


  public execute(
    command:
      SchedulerDispatchPauseResumeCommand,
  ): SchedulerDispatchPauseResumeResult {

    switch (command) {

      case "pause":
        return this.pause();

      case "resume":
        return this.resume();
    }
  }


  public pause():
    SchedulerDispatchPauseResumeResult {

    const transition =
      this.target.pause();

    return {
      command:
        "pause",

      disposition:
        transition.changed
          ? "executed"
          : "noop",

      previousMode:
        transition.previousMode,

      currentMode:
        transition.currentMode,

      changed:
        transition.changed,

      reason:
        transition.changed
          ? null
          : "Scheduler dispatch is already paused.",
    };
  }


  public resume():
    SchedulerDispatchPauseResumeResult {

    const transition =
      this.target.resume();

    return {
      command:
        "resume",

      disposition:
        transition.changed
          ? "executed"
          : "noop",

      previousMode:
        transition.previousMode,

      currentMode:
        transition.currentMode,

      changed:
        transition.changed,

      reason:
        transition.changed
          ? null
          : "Scheduler dispatch is already active.",
    };
  }
}
