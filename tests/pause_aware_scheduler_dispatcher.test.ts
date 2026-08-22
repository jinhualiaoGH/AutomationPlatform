import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type {
  TriggerDispatchSummary,
} from "../src/scheduling/trigger_dispatcher.js";

import type {
  SchedulerDispatcher,
} from "../src/scheduling/scheduler_polling_loop.js";

import {
  PauseAwareSchedulerDispatcher,
} from "../src/scheduling/pause_aware_scheduler_dispatcher.js";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


function summary(
  evaluatedAtUtc:
    Date,

  values: {
    candidates?: number;
    dispatched?: number;
    skipped?: number;
    failed?: number;
  } = {},
):
  TriggerDispatchSummary {

  return {
    evaluatedAtUtc:
      new Date(
        evaluatedAtUtc.getTime(),
      ),

    candidates:
      values.candidates ??
      0,

    dispatched:
      values.dispatched ??
      0,

    skipped:
      values.skipped ??
      0,

    failed:
      values.failed ??
      0,

    outcomes:
      [],
  };
}


describe(
  "PauseAwareSchedulerDispatcher",
  () => {
    it(
      "delegates unchanged while active",
      async () => {
        const evaluatedAtUtc =
          new Date(
            "2026-08-22T00:00:00.000Z",
          );

        const expected =
          summary(
            evaluatedAtUtc,
            {
              candidates:
                7,

              dispatched:
                3,

              skipped:
                4,

              failed:
                0,
            },
          );

        const dispatchDue =
          vi.fn(
            async (
              _evaluatedAtUtc:
                Date,

              _limit?:
                number,
            ):
              Promise<TriggerDispatchSummary> =>
                expected,
          );

        const underlying:
          SchedulerDispatcher = {
            dispatchDue,
          };

        const controller =
          new SchedulerDispatchModeController();

        const dispatcher =
          new PauseAwareSchedulerDispatcher(
            underlying,
            controller,
          );

        await expect(
          dispatcher.dispatchDue(
            evaluatedAtUtc,
            25,
          ),
        ).resolves.toBe(
          expected,
        );

        expect(
          dispatchDue,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          dispatchDue,
        ).toHaveBeenCalledWith(
          evaluatedAtUtc,
          25,
        );
      },
    );


    it(
      "returns an exact zero-work summary without invoking underlying dispatch while paused",
      async () => {
        const evaluatedAtUtc =
          new Date(
            "2026-08-22T01:00:00.000Z",
          );

        const dispatchDue =
          vi.fn(
            async (
              timestamp:
                Date,
            ):
              Promise<TriggerDispatchSummary> =>
                summary(
                  timestamp,
                ),
          );

        const underlying:
          SchedulerDispatcher = {
            dispatchDue,
          };

        const controller =
          new SchedulerDispatchModeController();

        controller.pause();

        const dispatcher =
          new PauseAwareSchedulerDispatcher(
            underlying,
            controller,
          );

        const result =
          await dispatcher.dispatchDue(
            evaluatedAtUtc,
            25,
          );

        expect(
          result,
        ).toEqual({
          evaluatedAtUtc:
            evaluatedAtUtc,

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
        });

        expect(
          result.evaluatedAtUtc,
        ).not.toBe(
          evaluatedAtUtc,
        );

        expect(
          result.evaluatedAtUtc.getTime(),
        ).toBe(
          evaluatedAtUtc.getTime(),
        );

        expect(
          dispatchDue,
        ).not.toHaveBeenCalled();
      },
    );


    it(
      "delegates again after resume",
      async () => {
        const evaluatedAtUtc =
          new Date(
            "2026-08-22T02:00:00.000Z",
          );

        const expected =
          summary(
            evaluatedAtUtc,
            {
              candidates:
                1,

              dispatched:
                1,
            },
          );

        const dispatchDue =
          vi.fn(
            async (
              _evaluatedAtUtc:
                Date,

              _limit?:
                number,
            ):
              Promise<TriggerDispatchSummary> =>
                expected,
          );

        const underlying:
          SchedulerDispatcher = {
            dispatchDue,
          };

        const controller =
          new SchedulerDispatchModeController();

        const dispatcher =
          new PauseAwareSchedulerDispatcher(
            underlying,
            controller,
          );

        controller.pause();

        const pausedResult =
          await dispatcher.dispatchDue(
            evaluatedAtUtc,
            10,
          );

        expect(
          pausedResult,
        ).toEqual({
          evaluatedAtUtc:
            evaluatedAtUtc,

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
        });

        expect(
          dispatchDue,
        ).not.toHaveBeenCalled();

        controller.resume();

        await expect(
          dispatcher.dispatchDue(
            evaluatedAtUtc,
            10,
          ),
        ).resolves.toBe(
          expected,
        );

        expect(
          dispatchDue,
        ).toHaveBeenCalledTimes(
          1,
        );

        expect(
          dispatchDue,
        ).toHaveBeenCalledWith(
          evaluatedAtUtc,
          10,
        );
      },
    );
  },
);
