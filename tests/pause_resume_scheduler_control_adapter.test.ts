import {
  describe,
  expect,
  it,
} from "vitest";

import {
  PauseResumeSchedulerControlAdapter,
} from "../src/scheduling/pause_resume_scheduler_control_adapter.js";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


describe(
  "PauseResumeSchedulerControlAdapter",
  () => {

    it(
      "pauses active dispatch",
      () => {

        const controller =
          new SchedulerDispatchModeController();

        const adapter =
          new PauseResumeSchedulerControlAdapter(
            controller,
          );

        expect(
          adapter.execute(
            "pause",
          ),
        ).toEqual({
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

        expect(controller.mode)
          .toBe(
            "paused",
          );
      },
    );


    it(
      "treats repeated pause as an exact noop",
      () => {

        const controller =
          new SchedulerDispatchModeController();

        const adapter =
          new PauseResumeSchedulerControlAdapter(
            controller,
          );

        adapter.pause();

        expect(
          adapter.pause(),
        ).toEqual({
          command:
            "pause",

          disposition:
            "noop",

          previousMode:
            "paused",

          currentMode:
            "paused",

          changed:
            false,

          reason:
            "Scheduler dispatch is already paused.",
        });
      },
    );


    it(
      "resumes paused dispatch",
      () => {

        const controller =
          new SchedulerDispatchModeController();

        controller.pause();

        const adapter =
          new PauseResumeSchedulerControlAdapter(
            controller,
          );

        expect(
          adapter.execute(
            "resume",
          ),
        ).toEqual({
          command:
            "resume",

          disposition:
            "executed",

          previousMode:
            "paused",

          currentMode:
            "active",

          changed:
            true,

          reason:
            null,
        });

        expect(controller.mode)
          .toBe(
            "active",
          );
      },
    );


    it(
      "treats repeated resume as an exact noop",
      () => {

        const controller =
          new SchedulerDispatchModeController();

        const adapter =
          new PauseResumeSchedulerControlAdapter(
            controller,
          );

        expect(
          adapter.resume(),
        ).toEqual({
          command:
            "resume",

          disposition:
            "noop",

          previousMode:
            "active",

          currentMode:
            "active",

          changed:
            false,

          reason:
            "Scheduler dispatch is already active.",
        });
      },
    );


    it(
      "supports pause resume pause transitions without replacing the controller",
      () => {

        const controller =
          new SchedulerDispatchModeController();

        const adapter =
          new PauseResumeSchedulerControlAdapter(
            controller,
          );

        expect(
          adapter.pause().currentMode,
        ).toBe(
          "paused",
        );

        expect(
          adapter.resume().currentMode,
        ).toBe(
          "active",
        );

        expect(
          adapter.pause().currentMode,
        ).toBe(
          "paused",
        );
      },
    );
  },
);
