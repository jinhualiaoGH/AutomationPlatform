import {
  describe,
  expect,
  it,
} from "vitest";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


describe(
  "SchedulerDispatchModeController",
  () => {
    it(
      "starts active",
      () => {
        const controller =
          new SchedulerDispatchModeController();

        expect(
          controller.mode,
        ).toBe(
          "active",
        );
      },
    );


    it(
      "pauses idempotently",
      () => {
        const controller =
          new SchedulerDispatchModeController();

        expect(
          controller.pause(),
        ).toEqual({
          previousMode:
            "active",

          currentMode:
            "paused",

          changed:
            true,
        });

        expect(
          controller.pause(),
        ).toEqual({
          previousMode:
            "paused",

          currentMode:
            "paused",

          changed:
            false,
        });
      },
    );


    it(
      "resumes idempotently",
      () => {
        const controller =
          new SchedulerDispatchModeController();

        controller.pause();

        expect(
          controller.resume(),
        ).toEqual({
          previousMode:
            "paused",

          currentMode:
            "active",

          changed:
            true,
        });

        expect(
          controller.resume(),
        ).toEqual({
          previousMode:
            "active",

          currentMode:
            "active",

          changed:
            false,
        });
      },
    );


    it(
      "reset restores active mode",
      () => {
        const controller =
          new SchedulerDispatchModeController();

        controller.pause();

        expect(
          controller.reset(),
        ).toEqual({
          previousMode:
            "paused",

          currentMode:
            "active",

          changed:
            true,
        });

        expect(
          controller.mode,
        ).toBe(
          "active",
        );
      },
    );
  },
);
