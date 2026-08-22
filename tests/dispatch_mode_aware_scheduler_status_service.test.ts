import {
  describe,
  expect,
  it,
} from "vitest";

import {
  DispatchModeAwareSchedulerStatusService,
} from "../src/scheduling/dispatch_mode_aware_scheduler_status_service.js";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


class FakeSchedulerStatusReader {

  public calls =
    0;

  public status = {
    runtimeState:
      "running",
    isRunning:
      true,
    health:
      "healthy",
  } as const;


  public getStatus() {

    this.calls += 1;

    return this.status;
  }
}


describe(
  "DispatchModeAwareSchedulerStatusService",
  () => {

    it(
      "decorates the existing scheduler status with active dispatch mode",
      () => {

        const scheduler =
          new FakeSchedulerStatusReader();

        const dispatch =
          new SchedulerDispatchModeController();

        const service =
          new DispatchModeAwareSchedulerStatusService(
            scheduler,
            dispatch,
          );

        const result =
          service.getStatus();

        expect(result)
          .toEqual({
            runtimeState:
              "running",
            isRunning:
              true,
            health:
              "healthy",
            dispatchMode:
              "active",
          });

        expect(scheduler.calls)
          .toBe(1);
      },
    );


    it(
      "observes pause through the same controller",
      () => {

        const scheduler =
          new FakeSchedulerStatusReader();

        const dispatch =
          new SchedulerDispatchModeController();

        const service =
          new DispatchModeAwareSchedulerStatusService(
            scheduler,
            dispatch,
          );

        dispatch.pause();

        const result =
          service.getStatus();

        expect(result.dispatchMode)
          .toBe("paused");

        expect(result.runtimeState)
          .toBe("running");

        expect(result.isRunning)
          .toBe(true);

        expect(result.health)
          .toBe("healthy");
      },
    );


    it(
      "observes resume without reconstructing the service",
      () => {

        const scheduler =
          new FakeSchedulerStatusReader();

        const dispatch =
          new SchedulerDispatchModeController();

        const service =
          new DispatchModeAwareSchedulerStatusService(
            scheduler,
            dispatch,
          );

        dispatch.pause();

        const first =
          service.getStatus();

        dispatch.resume();

        const second =
          service.getStatus();

        expect(first.dispatchMode)
          .toBe("paused");

        expect(second.dispatchMode)
          .toBe("active");

        expect(scheduler.calls)
          .toBe(2);
      },
    );


    it(
      "observes reset as active after a paused state",
      () => {

        const scheduler =
          new FakeSchedulerStatusReader();

        const dispatch =
          new SchedulerDispatchModeController();

        const service =
          new DispatchModeAwareSchedulerStatusService(
            scheduler,
            dispatch,
          );

        dispatch.pause();

        expect(
          service.getStatus().dispatchMode,
        ).toBe("paused");

        dispatch.reset();

        expect(
          service.getStatus().dispatchMode,
        ).toBe("active");
      },
    );


    it(
      "preserves every existing scheduler status field",
      () => {

        const scheduler =
          new FakeSchedulerStatusReader();

        const dispatch =
          new SchedulerDispatchModeController();

        const service =
          new DispatchModeAwareSchedulerStatusService(
            scheduler,
            dispatch,
          );

        const result =
          service.getStatus();

        expect(result.runtimeState)
          .toBe(scheduler.status.runtimeState);

        expect(result.isRunning)
          .toBe(scheduler.status.isRunning);

        expect(result.health)
          .toBe(scheduler.status.health);
      },
    );
  },
);
