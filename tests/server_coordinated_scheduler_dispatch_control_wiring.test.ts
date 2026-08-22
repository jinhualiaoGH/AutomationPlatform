import {
  readFileSync,
} from "node:fs";

import {
  describe,
  expect,
  it,
} from "vitest";


const source =
  readFileSync(
    new URL(
      "../src/server.ts",
      import.meta.url,
    ),
    "utf8",
  );


describe(
  "production coordinated scheduler dispatch control wiring",
  () => {

    it(
      "constructs exactly one combined scheduler control",
      () => {
        expect(
          source.match(
            /new CoordinatedSchedulerDispatchControl\(/g,
          )?.length ??
            0,
        ).toBe(
          1,
        );
      },
    );


    it(
      "constructs exactly one pause resume adapter",
      () => {
        expect(
          source.match(
            /new PauseResumeSchedulerControlAdapter\(/g,
          )?.length ??
            0,
        ).toBe(
          1,
        );
      },
    );


    it(
      "places the combined control outside the fully observed lifecycle executor",
      () => {
        expect(source)
          .toContain(
            [
              "new CoordinatedSchedulerDispatchControl(",
              "    metricsObservingCoordinatedControl,",
            ].join(
              "\r\n",
            ),
          );
      },
    );


    it(
      "reuses the durable operational dispatch controller for pause resume",
      () => {
        expect(source)
          .toContain(
            [
              "new PauseResumeSchedulerControlAdapter(",
              "      operational.dispatchModeController,",
            ].join(
              "\r\n",
            ),
          );
      },
    );


    it(
      "resets the same durable controller after successful restart",
      () => {
        expect(source)
          .toContain(
            "operational.dispatchModeController.reset();",
          );
      },
    );


    it(
      "does not publish dedicated pause resume HTTP paths",
      () => {
        expect(source)
          .not.toContain(
            '"/operations/scheduler/pause"',
          );

        expect(source)
          .not.toContain(
            '"/operations/scheduler/resume"',
          );
      },
    );
  },
);
