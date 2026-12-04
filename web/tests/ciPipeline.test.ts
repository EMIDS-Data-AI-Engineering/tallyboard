import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { commandOf, readJobs, readTriggers, type WorkflowJob } from "./e2e/support/workflowJobs";
import { webRoot } from "./webRoot";

const workflowsDir = resolve(webRoot, "..", ".github", "workflows");
const workflowFile = resolve(workflowsDir, "ci.yml");

const readWorkflow = () => readFileSync(workflowFile, "utf8");
const commandsOf = (job: WorkflowJob) => job.steps.map(commandOf).filter((each) => each !== undefined);
const runs = (job: WorkflowJob, directory: string, command: string) =>
  commandsOf(job).some((each) => each.directory === directory && each.command === command);

describe("the CI pipeline", () => {
  it("the test job runs the root npm test, the type check and the web build", () => {
    const { test: testJob } = readJobs(readWorkflow());

    expect(testJob).toBeDefined();
    expect(runs(testJob, ".", "npm test")).toBe(true);
    expect(runs(testJob, "web", "npx tsc --noEmit")).toBe(true);
    expect(runs(testJob, "web", "npm run build")).toBe(true);
  });

  it("the release build runs only after the test job and uploads web/dist", () => {
    const jobs = readJobs(readWorkflow());
    const releaseBuild = jobs["release-build"];

    expect(releaseBuild).toBeDefined();
    expect(releaseBuild.needs).toEqual(["test"]);
    expect(runs(releaseBuild, "web", "npm run build")).toBe(true);
    const upload = releaseBuild.steps.find((step) => step.uses?.startsWith("actions/upload-artifact"));
    expect(upload?.values.path).toBe("web/dist");
  });

  it("the workflow triggers on pull requests and pushes to main and uses no secrets", () => {
    const text = readWorkflow();

    expect(readTriggers(text)).toEqual({ pullRequest: true, pushBranches: ["main"] });
    expect(text).not.toMatch(/secrets\./i);
    expect(Object.keys(readJobs(text)).sort()).toEqual(["release-build", "test"]);
  });

  it("is the only workflow in the repository", () => {
    expect(existsSync(workflowsDir)).toBe(true);
    expect(readdirSync(workflowsDir)).toEqual(["ci.yml"]);
  });
});
