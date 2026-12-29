import { useEffect, useState } from "react";
import { Badge } from "../design-system/components/badge";
import { Button } from "../design-system/components/button";
import { Input } from "../design-system/components/input";
import { Switch } from "../design-system/components/switch";
import { Textarea } from "../design-system/components/textarea";

export function ProjectDemo() {
  const [complete, setComplete] = useState(false);
  // Prevent native Enter submission or a reload before the demo can handle the form.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <section className="border-t border-border py-10">
      <p className="text-xs font-medium text-primary">COMPOSED EXAMPLE</p>
      <h2 className="mt-2 font-display text-2xl font-semibold">A project, from the ground up.</h2>
      <form
        aria-describedby="project-note"
        autoComplete="off"
        className="mt-7 max-w-lg space-y-5"
        onChange={() => setComplete(false)}
        onSubmit={(e) => {
          e.preventDefault();
          setComplete(true);
        }}
      >
        <p id="project-note" className="text-sm text-muted-foreground">
          This is a demo. No project will be saved or notification sent. Do not enter personal
          details, passwords, or sensitive information.
        </p>
        <noscript>Enable JavaScript to try this form.</noscript>
        <div>
          <label htmlFor="project-title" className="mb-2 block text-sm font-medium">
            Project name
          </label>
          <Input
            id="project-title"
            required
            aria-describedby="project-note"
            pattern=".*\S.*"
            title="Enter a project name with at least one non-space character."
            placeholder="e.g. Brand refresh"
          />
        </div>
        <div>
          <label htmlFor="project-details" className="mb-2 block text-sm font-medium">
            Project brief
          </label>
          <Textarea
            aria-describedby="project-note"
            id="project-details"
            placeholder="What is the team setting out to do?"
          />
        </div>
        <label htmlFor="project-notify" className="flex items-center justify-between gap-4 text-sm">
          Notify the team when it's ready <Switch id="project-notify" defaultChecked />
        </label>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
          <Badge variant="accent">New workspace</Badge>
          <Button type="submit" disabled={!ready}>
            Try demo
          </Button>
        </div>
        <p role="status" className="text-sm text-primary empty:sr-only">
          {complete ? "Demo complete. No project was created." : null}
        </p>
      </form>
    </section>
  );
}
