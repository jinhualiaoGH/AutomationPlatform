import type {
  CoordinatedRecoveryAwareSchedulerControlRequest,
} from "../recovery/coordinated_recovery_aware_scheduler_control_coordinator.js";

import type {
  ReadinessAwareCoordinatedSchedulerControlResult,
} from "../recovery/readiness_aware_coordinated_control_executor.js";

import type {
  SchedulerDispatchPauseResumeCommand,
  SchedulerDispatchPauseResumeResult,
} from "./scheduler_dispatch_pause_resume_control.js";

import {
  PauseResumeSchedulerControlAdapter,
} from "./pause_resume_scheduler_control_adapter.js";


export type CoordinatedSchedulerDispatchControlCommand =
  | CoordinatedRecoveryAwareSchedulerControlRequest["command"]
  | SchedulerDispatchPauseResumeCommand;


export type CoordinatedSchedulerDispatchControlRequest = {
  readonly command:
    CoordinatedSchedulerDispatchControlCommand;

  readonly requestKey?:
    string;
};


export type CoordinatedSchedulerDispatchControlResult =
  | ReadinessAwareCoordinatedSchedulerControlResult
  | SchedulerDispatchPauseResumeResult;


export type ExistingCoordinatedSchedulerControlExecutor = {
  execute(
    request:
      CoordinatedRecoveryAwareSchedulerControlRequest,
  ):
    Promise<
      ReadinessAwareCoordinatedSchedulerControlResult
    >;
};


/**
 * P5 command multiplexer.
 *
 * Historical start/stop/restart behavior remains delegated unchanged
 * to the frozen coordinated control pipeline.
 *
 * pause/resume operate only on dispatch admission and deliberately do
 * not masquerade as historical scheduler lifecycle/recovery commands.
 */
export class CoordinatedSchedulerDispatchControl {
  private tail:
    Promise<void> =
      Promise.resolve();

  private readonly requests =
    new Map<
      string,
      Promise<CoordinatedSchedulerDispatchControlResult>
    >();


  public constructor(
    private readonly existingControl:
      ExistingCoordinatedSchedulerControlExecutor,

    private readonly dispatchControl:
      PauseResumeSchedulerControlAdapter,

    private readonly resetDispatchModeAfterSuccessfulRestart:
      (() => void) |
      null =
        null,
  ) {}


  public execute(
    request:
      CoordinatedSchedulerDispatchControlRequest,
  ):
    Promise<CoordinatedSchedulerDispatchControlResult> {

    const requestKey =
      normalizeRequestKey(
        request.requestKey,
      );

    if (requestKey !== null) {

      const existing =
        this.requests.get(
          requestKey,
        );

      if (existing) {
        return existing;
      }
    }


    const operation =
      this.enqueue(
        request,
      );


    if (requestKey !== null) {
      this.requests.set(
        requestKey,
        operation,
      );
    }


    return operation;
  }


  private enqueue(
    request:
      CoordinatedSchedulerDispatchControlRequest,
  ):
    Promise<CoordinatedSchedulerDispatchControlResult> {

    const operation =
      this.tail.then(
        () =>
          this.executeCommand(
            request,
          ),
      );


    this.tail =
      operation.then(
        () => undefined,
        () => undefined,
      );


    return operation;
  }


  private async executeCommand(
    request:
      CoordinatedSchedulerDispatchControlRequest,
  ):
    Promise<CoordinatedSchedulerDispatchControlResult> {

    if (
      request.command ===
        "pause" ||
      request.command ===
        "resume"
    ) {
      return Promise.resolve(
        this.dispatchControl.execute(
          request.command,
        ),
      );
    }


    const result =
      await this.existingControl.execute(
        {
          command:
            request.command,

          requestKey:
            request.requestKey,
        },
      );


    if (
      request.command ===
        "restart" &&
      "disposition" in result &&
      result.disposition ===
        "restarted"
    ) {
      this.resetDispatchModeAfterSuccessfulRestart?.();
    }


    return result;
  }
}


function normalizeRequestKey(
  requestKey:
    string |
    undefined,
):
  string |
  null {

  if (requestKey === undefined) {
    return null;
  }


  const normalized =
    requestKey.trim();


  if (normalized.length === 0) {
    throw new Error(
      "requestKey must not be empty.",
    );
  }


  if (normalized.length > 128) {
    throw new Error(
      "requestKey must not exceed 128 characters.",
    );
  }


  return normalized;
}
