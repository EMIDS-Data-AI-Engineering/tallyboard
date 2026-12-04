export interface WorkflowStep {
  uses?: string;
  run?: string;
  /** Every `key: value` of the step, including the keys under `with:`. */
  values: Record<string, string>;
}

export interface WorkflowJob {
  needs: string[];
  steps: WorkflowStep[];
}

interface Line {
  indent: number;
  text: string;
}

const COMMENT = /\s+#.*$/;

function significantLines(text: string): Line[] {
  return text
    .split(/\r?\n/)
    .map((raw) => raw.replace(COMMENT, "").trimEnd())
    .filter((raw) => raw.trim() !== "" && !raw.trim().startsWith("#"))
    .map((raw) => ({ indent: raw.length - raw.trimStart().length, text: raw.trim() }));
}

/** The lines nested under the line at `headerIndex`. */
function bodyOf(lines: Line[], headerIndex: number): Line[] {
  const { indent } = lines[headerIndex];
  const rest = lines.slice(headerIndex + 1);
  const end = rest.findIndex((line) => line.indent <= indent);
  return end === -1 ? rest : rest.slice(0, end);
}

function sectionBody(lines: Line[], key: string): Line[] {
  const headerIndex = lines.findIndex((line) => line.indent === 0 && line.text.startsWith(`${key}:`));
  return headerIndex === -1 ? [] : bodyOf(lines, headerIndex);
}

const unquote = (value: string) => value.trim().replace(/^["']|["']$/g, "");

function listValue(value: string): string[] {
  const inner = value.trim().replace(/^\[|\]$/g, "");
  return inner.split(",").map(unquote).filter(Boolean);
}

function splitKeyValue(text: string): [string, string] {
  const colon = text.indexOf(":");
  return colon === -1 ? [text, ""] : [text.slice(0, colon).trim(), text.slice(colon + 1).trim()];
}

function stepOf(stepLines: Line[]): WorkflowStep {
  const values: Record<string, string> = {};
  stepLines.forEach((line) => {
    const [key, value] = splitKeyValue(line.text.replace(/^- /, ""));
    if (value !== "") values[key] = unquote(value);
  });
  return { uses: values.uses, run: values.run, values };
}

function splitSteps(stepsBody: Line[]): Line[][] {
  const itemIndent = stepsBody[0]?.indent ?? 0;
  return stepsBody.reduce<Line[][]>((steps, line) => {
    if (line.indent === itemIndent && line.text.startsWith("- ")) steps.push([]);
    steps[steps.length - 1]?.push(line);
    return steps;
  }, []);
}

function needsOf(jobBody: Line[]): string[] {
  const index = jobBody.findIndex((line) => line.text.startsWith("needs:"));
  if (index === -1) return [];
  const [, value] = splitKeyValue(jobBody[index].text);
  if (value !== "") return listValue(value);
  return bodyOf(jobBody, index).map((line) => unquote(line.text.replace(/^- /, "")));
}

function stepsOf(jobBody: Line[]): WorkflowStep[] {
  const index = jobBody.findIndex((line) => line.text === "steps:");
  return index === -1 ? [] : splitSteps(bodyOf(jobBody, index)).map(stepOf);
}

/** The jobs of a workflow file, read by indentation, so no YAML library is needed. */
export function readJobs(workflowText: string): Record<string, WorkflowJob> {
  const jobsBody = sectionBody(significantLines(workflowText), "jobs");
  const jobIndent = jobsBody[0]?.indent ?? 0;
  const jobs: Record<string, WorkflowJob> = {};
  jobsBody.forEach((line, index) => {
    if (line.indent !== jobIndent || !line.text.endsWith(":")) return;
    const body = bodyOf(jobsBody, index);
    jobs[line.text.slice(0, -1)] = { needs: needsOf(body), steps: stepsOf(body) };
  });
  return jobs;
}

export interface WorkflowTriggers {
  pullRequest: boolean;
  pushBranches: string[];
}

function branchesOf(eventBody: Line[]): string[] {
  const index = eventBody.findIndex((line) => line.text.startsWith("branches:"));
  if (index === -1) return [];
  const [, value] = splitKeyValue(eventBody[index].text);
  if (value !== "") return listValue(value);
  return bodyOf(eventBody, index).map((line) => unquote(line.text.replace(/^- /, "")));
}

/** The events that start the workflow: pull requests, and the branches whose pushes do. */
export function readTriggers(workflowText: string): WorkflowTriggers {
  const lines = significantLines(workflowText);
  const onIndex = lines.findIndex((line) => line.indent === 0 && /^"?on"?:/.test(line.text));
  const onBody = onIndex === -1 ? [] : bodyOf(lines, onIndex);
  const eventIndex = (event: string) => onBody.findIndex((line) => line.text.startsWith(`${event}:`));
  const pushIndex = eventIndex("push");
  return {
    pullRequest: eventIndex("pull_request") !== -1,
    pushBranches: pushIndex === -1 ? [] : branchesOf(bodyOf(onBody, pushIndex)),
  };
}

/** What a step runs and in which directory, whether it uses `working-directory:` or a leading `cd`. */
export function commandOf(step: WorkflowStep): { directory: string; command: string } | undefined {
  if (step.run === undefined) return undefined;
  const leadingCd = /^cd (\S+) && (.+)$/.exec(step.run);
  if (leadingCd) return { directory: leadingCd[1].replace(/\/$/, ""), command: leadingCd[2] };
  return { directory: step.values["working-directory"] ?? ".", command: step.run };
}
