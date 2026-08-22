import {
  describe,
  expect,
  it,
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


function createControl(execute: () => Promise<any>) {
  const mode = new SchedulerDispatchModeController();

  const control =
    new CoordinatedSchedulerDispatchControl(
      {
        async execute() {
          return await execute();
        },
      },

      new PauseResumeSchedulerControlAdapter(mode),

      () => {
        mode.reset();
      },
    );

  return { control, mode };
}


describe("CoordinatedSchedulerDispatchControl restart reset", () => {

  it("resets paused dispatch after successful restart", async () => {
    const restarted = {
      disposition: "restarted",
      previousGeneration: 7,
      currentGeneration: 8,
      result: {
        command: "restart",
        disposition: "executed",
      },
    };

    const { control, mode } =
      createControl(
        async () => restarted,
      );

    mode.pause();

    await expect(
      control.execute({
        command: "restart",
      }),
    ).resolves.toBe(restarted);

    expect(mode.mode).toBe("active");
  });


  it("preserves pause after superseded restart", async () => {
    const { control, mode } =
      createControl(
        async () => ({
          disposition: "superseded",
          attemptedGeneration: 7,
          observedGeneration: 8,
        }),
      );

    mode.pause();

    await control.execute({
      command: "restart",
    });

    expect(mode.mode).toBe("paused");
  });


  it("preserves pause after admission denial", async () => {
    const { control, mode } =
      createControl(
        async () => ({
          kind: "admission_denied",
          command: "restart",
          reason: "not_ready",
        }),
      );

    mode.pause();

    await control.execute({
      command: "restart",
    });

    expect(mode.mode).toBe("paused");
  });


  it("preserves pause after rejected restart", async () => {
    const { control, mode } =
      createControl(
        async () => ({
          command: "restart",
          disposition: "rejected",
          changed: false,
          reason: "restart rejected",
        }),
      );

    mode.pause();

    await control.execute({
      command: "restart",
    });

    expect(mode.mode).toBe("paused");
  });


  it("preserves pause when restart throws", async () => {
    const { control, mode } =
      createControl(
        async () => {
          throw new Error(
            "restart failed",
          );
        },
      );

    mode.pause();

    await expect(
      control.execute({
        command: "restart",
      }),
    ).rejects.toThrow(
      "restart failed",
    );

    expect(mode.mode).toBe("paused");
  });

});
