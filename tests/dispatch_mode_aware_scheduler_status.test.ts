import {
  describe,
  expect,
  it,
} from "vitest";

import {
  attachSchedulerDispatchModeStatus,
} from "../src/scheduling/dispatch_mode_aware_scheduler_status.js";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


describe(
  "dispatch mode aware scheduler status",
  () => {

    it(
      "projects the default active dispatch mode",
      () => {

        const dispatch =
          new SchedulerDispatchModeController();

        const status = {
          runtimeState:
            "running",
          health:
            "healthy",
        } as const;

        const result =
          attachSchedulerDispatchModeStatus(
            status,
            dispatch,
          );

        expect(result)
          .toEqual({
            runtimeState:
              "running",
            health:
              "healthy",
            dispatchMode:
              "active",
          });
      },
    );


    it(
      "projects paused state without reinterpreting runtime status",
      () => {

        const dispatch =
          new SchedulerDispatchModeController();

        dispatch.pause();

        const status = {
          runtimeState:
            "running",
          isRunning:
            true,
          health:
            "healthy",
        } as const;

        const result =
          attachSchedulerDispatchModeStatus(
            status,
            dispatch,
          );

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
      "observes subsequent resume transitions",
      () => {

        const dispatch =
          new SchedulerDispatchModeController();

        dispatch.pause();

        const paused =
          attachSchedulerDispatchModeStatus(
            {
              runtimeState:
                "running",
            },
            dispatch,
          );

        dispatch.resume();

        const active =
          attachSchedulerDispatchModeStatus(
            {
              runtimeState:
                "running",
            },
            dispatch,
          );

        expect(paused.dispatchMode)
          .toBe("paused");

        expect(active.dispatchMode)
          .toBe("active");
      },
    );


    it(
      "does not mutate the input status object",
      () => {

        const dispatch =
          new SchedulerDispatchModeController();

        const status = {
          runtimeState:
            "idle",
        };

        const result =
          attachSchedulerDispatchModeStatus(
            status,
            dispatch,
          );

        expect(status)
          .toEqual({
            runtimeState:
              "idle",
          });

        expect(
          Object.prototype.hasOwnProperty.call(
            status,
            "dispatchMode",
          ),
        ).toBe(false);

        expect(result)
          .not.toBe(status);
      },
    );


    it(
      "returns a frozen additive projection",
      () => {

        const dispatch =
          new SchedulerDispatchModeController();

        const result =
          attachSchedulerDispatchModeStatus(
            {
              runtimeState:
                "running",
            },
            dispatch,
          );

        expect(
          Object.isFrozen(result),
        ).toBe(true);
      },
    );
  },
);
