import {
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  CoordinatedSchedulerDispatchControl,
} from "../src/scheduling/coordinated_scheduler_dispatch_control.js";

import {
  PauseResumeSchedulerControlAdapter,
} from "../src/scheduling/pause_resume_scheduler_control_adapter.js";

import {
  SchedulerDispatchModeController,
} from "../src/scheduling/scheduler_dispatch_mode_controller.js";


describe(
  "CoordinatedSchedulerDispatchControl",
  () => {

    it(
      "delegates start unchanged to the existing coordinated pipeline",
      async () => {

        const existingResult = {
          command:
            "start",

          disposition:
            "executed",

          previousState:
            "idle",

          currentState:
            "running",

          changed:
            true,

          reason:
            null,
        } as const;

        const execute =
          vi.fn(
            async () =>
              existingResult,
          );

        const control =
          new CoordinatedSchedulerDispatchControl(
            {
              execute,
            },
            new PauseResumeSchedulerControlAdapter(
              new SchedulerDispatchModeController(),
            ),
          );

        await expect(
          control.execute({
            command:
              "start",

            requestKey:
              "start-1",
          }),
        ).resolves.toBe(
          existingResult,
        );

        expect(execute)
          .toHaveBeenCalledWith({
            command:
              "start",

            requestKey:
              "start-1",
          });
      },
    );


    it(
      "routes pause only to dispatch control",
      async () => {

        const execute =
          vi.fn();

        const mode =
          new SchedulerDispatchModeController();

        const control =
          new CoordinatedSchedulerDispatchControl(
            {
              execute,
            },
            new PauseResumeSchedulerControlAdapter(
              mode,
            ),
          );

        await expect(
          control.execute({
            command:
              "pause",

            requestKey:
              "pause-1",
          }),
        ).resolves.toEqual({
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

        expect(mode.mode)
          .toBe(
            "paused",
          );

        expect(execute)
          .not.toHaveBeenCalled();
      },
    );


    it(
      "routes resume only to dispatch control",
      async () => {

        const execute =
          vi.fn();

        const mode =
          new SchedulerDispatchModeController();

        mode.pause();

        const control =
          new CoordinatedSchedulerDispatchControl(
            {
              execute,
            },
            new PauseResumeSchedulerControlAdapter(
              mode,
            ),
          );

        await expect(
          control.execute({
            command:
              "resume",
          }),
        ).resolves.toEqual({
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

        expect(execute)
          .not.toHaveBeenCalled();
      },
    );


    it(
      "deduplicates pause by normalized request key",
      async () => {

        const mode =
          new SchedulerDispatchModeController();

        const control =
          new CoordinatedSchedulerDispatchControl(
            {
              execute:
                vi.fn(),
            },
            new PauseResumeSchedulerControlAdapter(
              mode,
            ),
          );

        const first =
          control.execute({
            command:
              "pause",

            requestKey:
              "  pause-key  ",
          });

        const second =
          control.execute({
            command:
              "pause",

            requestKey:
              "pause-key",
          });

        expect(second)
          .toBe(
            first,
          );

        await expect(first)
          .resolves.toMatchObject({
            command:
              "pause",

            changed:
              true,
          });
      },
    );


    it(
      "serializes pause and resume in FIFO order",
      async () => {

        const mode =
          new SchedulerDispatchModeController();

        const control =
          new CoordinatedSchedulerDispatchControl(
            {
              execute:
                vi.fn(),
            },
            new PauseResumeSchedulerControlAdapter(
              mode,
            ),
          );

        const pause =
          control.execute({
            command:
              "pause",
          });

        const resume =
          control.execute({
            command:
              "resume",
          });

        await expect(pause)
          .resolves.toMatchObject({
            command:
              "pause",

            currentMode:
              "paused",
          });

        await expect(resume)
          .resolves.toMatchObject({
            command:
              "resume",

            currentMode:
              "active",
          });

        expect(mode.mode)
          .toBe(
            "active",
          );
      },
    );


    it(
      "preserves bounded request-key validation",
      async () => {

        const control =
          new CoordinatedSchedulerDispatchControl(
            {
              execute:
                vi.fn(),
            },
            new PauseResumeSchedulerControlAdapter(
              new SchedulerDispatchModeController(),
            ),
          );

        await expect(
          Promise.resolve()
            .then(
              () =>
                control.execute({
                  command:
                    "pause",

                  requestKey:
                    "   ",
                }),
            ),
        ).rejects.toThrow(
          "requestKey must not be empty.",
        );

        await expect(
          Promise.resolve()
            .then(
              () =>
                control.execute({
                  command:
                    "resume",

                  requestKey:
                    "x".repeat(
                      129,
                    ),
                }),
            ),
        ).rejects.toThrow(
          "requestKey must not exceed 128 characters.",
        );
      },
    );
  },
);
