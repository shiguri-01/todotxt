export type CompleteTask = {
  complete: true;
  completedDate: Date;

  prependedDate?: Date;
  description: string;
  contexts: string[];
  projects: string[];
  metadata: Record<string, string>;
};

export type IncompleteTask = {
  complete: false;
  priority?: string;

  prependedDate?: Date;
  description: string;
  contexts: string[];
  projects: string[];
  metadata: Record<string, string>;
};

export type Task = CompleteTask | IncompleteTask;

export function parseTask(line: string): Task {
  if (line.includes("\n")) {
    throw new Error("Line cannot contain newline characters");
  }

  let rest = line.trim();
  let complete = false;
  let completedDate: Date | undefined = undefined;
  let priority: string | undefined = undefined;

  const completeMatch = rest.match(/^x +(\d{4})-(\d{2})-(\d{2})\s+/);
  const priorityMatch = rest.match(/^\(([A-Z])\)\s+/);

  if (completeMatch) {
    complete = true;
    const [, year, month, day] = completeMatch;
    if (year === undefined || month === undefined || day === undefined) {
      throw new Error("Completed date is missing in complete task");
    }
    completedDate = new Date(Number(year), Number(month) - 1, Number(day));

    rest = rest.slice(completeMatch[0].length);
  } else if (priorityMatch) {
    priority = priorityMatch[1];

    rest = rest.slice(priorityMatch[0].length);
  }

  let prependedDate: Date | undefined = undefined;
  const prependedDateMatch = rest.match(/^(\d{4})-(\d{2})-(\d{2})\s+/);
  if (prependedDateMatch) {
    const [, year, month, day] = prependedDateMatch;
    if (year !== undefined && month !== undefined && day !== undefined) {
      prependedDate = new Date(Number(year), Number(month) - 1, Number(day));
    }

    rest = rest.slice(prependedDateMatch[0].length);
  }

  const description = rest.trim();

  const contexts: string[] = [...description.matchAll(/(?:^|\s)@(\S+)/g)]
    .map((m) => m[1])
    .filter((c) => c !== undefined);
  const projects: string[] = [...description.matchAll(/(?:^|\s)\+(\S+)/g)]
    .map((m) => m[1])
    .filter((p) => p !== undefined);
  const metadata: Record<string, string> = Object.fromEntries(
    [...description.matchAll(/(?:^|\s)(\S+):(\S+)/g)]
      .map((m) => [m[1], m[2]])
      .filter(([key, value]) => key !== undefined && value !== undefined),
  );

  if (complete) {
    if (!completedDate) {
      throw new Error("Completed date is required for complete tasks");
    }

    return {
      complete: true,
      completedDate: completedDate,
      ...(prependedDate && { prependedDate }),
      description,
      contexts,
      projects,
      metadata,
    };
  } else {
    return {
      complete: false,
      ...(priority && { priority }),
      ...(prependedDate && { prependedDate }),
      description,
      contexts,
      projects,
      metadata,
    };
  }
}
