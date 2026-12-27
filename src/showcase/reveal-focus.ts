import type { FocusEvent } from "react";

// Tab can leave just the edge of a link visible inside a nested scroll area.
// Avoid moving a target under the pointer while someone is pressing it.
export function revealKeyboardFocus({ target }: FocusEvent<HTMLElement>) {
  if (target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }
}
