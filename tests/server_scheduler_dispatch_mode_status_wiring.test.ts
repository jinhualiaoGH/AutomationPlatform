import fs from "node:fs";
import path from "node:path";

import {
  describe,
  expect,
  it,
} from "vitest";


const server =
  fs.readFileSync(
    path.resolve(
      "src/server.ts",
    ),
    "utf8",
  );


describe(
  "production scheduler dispatch-mode status wiring",
  () => {

    it(
      "imports exactly one dispatch-mode-aware status service",
      () => {

        expect(
          (
            server.match(
              /DispatchModeAwareSchedulerStatusService/g,
            ) ??
            []
          ).length,
        ).toBe(2);
      },
    );


    it(
      "constructs one dispatch-mode-aware status decorator",
      () => {

        expect(server)
          .toMatch(
            /const dispatchModeAwareSchedulerStatus\s*=\s*new DispatchModeAwareSchedulerStatusService\(\s*operational\.statusService,\s*operational\.dispatchModeController,\s*\);/,
          );
      },
    );


    it(
      "observes the same durable dispatch controller used by production dispatch admission",
      () => {

        expect(server)
          .toMatch(
            /new DispatchModeAwareSchedulerStatusService\(\s*operational\.statusService,\s*operational\.dispatchModeController,/,
          );

        expect(server)
          .toMatch(
            /new PauseResumeSchedulerControlAdapter\(\s*operational\.dispatchModeController,\s*\)/,
          );
      },
    );


    it(
      "places dispatch mode observation before failover projection",
      () => {

        const dispatchIndex =
          server.indexOf(
            "const dispatchModeAwareSchedulerStatus",
          );

        const failoverIndex =
          server.indexOf(
            "const failoverAwareSchedulerStatus",
          );

        expect(dispatchIndex)
          .toBeGreaterThanOrEqual(0);

        expect(failoverIndex)
          .toBeGreaterThan(dispatchIndex);

        expect(server)
          .toMatch(
            /new FailoverAwareSchedulerStatusService\(\s*dispatchModeAwareSchedulerStatus,\s*schedulerFailoverStatus,\s*\)/,
          );
      },
    );


    it(
      "continues to expose failover-aware status to the application",
      () => {

        expect(server)
          .toMatch(
            /schedulerStatus:\s*failoverAwareSchedulerStatus,/,
          );
      },
    );


    it(
      "does not publish dedicated pause or resume routes",
      () => {

        expect(server)
          .not.toContain(
            "/operations/scheduler/pause",
          );

        expect(server)
          .not.toContain(
            "/operations/scheduler/resume",
          );
      },
    );
  },
);
