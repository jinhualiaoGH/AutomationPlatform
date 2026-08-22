import {
  describe,
  expect,
  it,
} from "vitest";

import type {
  SchedulerDispatchPauseResumeCommand,
  SchedulerDispatchPauseResumeResult,
  SchedulerDispatchPauseResumeTarget,
} from "../src/scheduling/scheduler_dispatch_pause_resume_control.js";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


describe(
  "scheduler dispatch pause/resume control contract",
  () => {

    it(
      "accepts exactly pause and resume command values",
      () => {

        const commands:
          SchedulerDispatchPauseResumeCommand[] =
          [
            "pause",
            "resume",
          ];

        expect(commands)
          .toEqual([
            "pause",
            "resume",
          ]);
      },
    );


    it(
      "is structurally implemented by the certified P5.2 mode controller",
      () => {

        const target:
          SchedulerDispatchPauseResumeTarget =
          new SchedulerDispatchModeController();

        expect(target.mode)
          .toBe(
            "active",
          );

        expect(
          target.pause(),
        ).toEqual({
          previousMode:
            "active",

          currentMode:
            "paused",

          changed:
            true,
        });

        expect(
          target.resume(),
        ).toEqual({
          previousMode:
            "paused",

          currentMode:
            "active",

          changed:
            true,
        });
      },
    );


    it(
      "preserves idempotent transition information",
      () => {

        const target:
          SchedulerDispatchPauseResumeTarget =
          new SchedulerDispatchModeController();

        target.pause();

        expect(
          target.pause(),
        ).toEqual({
          previousMode:
            "paused",

          currentMode:
            "paused",

          changed:
            false,
        });

        target.resume();

        expect(
          target.resume(),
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
      "defines the JSON-safe external result shape independently of the internal transition",
      () => {

        const result:
          SchedulerDispatchPauseResumeResult =
          {
            command:
              "pause",

            disposition:
              "executed",

            previousMode:
              "active",

            currentMode:
              "paused",

            changed:
              true,

            reason:
              null,
          };

        expect(result)
          .toEqual({
            command:
              "pause",

            disposition:
              "executed",

            previousMode:
              "active",

            currentMode:
              "paused",

            changed:
              true,

            reason:
              null,
          });
      },
    );
  },
);
