import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import { CommandInput, useCommandState } from "cmdk";

// cmdk can look up the highlighted item before React has mounted it. Resolve
// the active option from this input's own list once the rows are in the DOM.
export const CommandSearchInput = forwardRef<
  HTMLInputElement,
  ComponentPropsWithoutRef<typeof CommandInput>
>(function CommandSearchInput(props, ref) {
  const field = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => field.current!, []);
  const highlighted = useCommandState((state) => state.value);
  const reportedId = useCommandState((state) => state.selectedItemId);
  const search = useCommandState((state) => state.search);
  useLayoutEffect(() => {
    const input = field.current;
    const listId = input?.getAttribute("aria-controls");
    if (!input || !listId) return;
    const list = input.ownerDocument.getElementById(listId);
    const active = list?.querySelector('[role="option"][aria-selected="true"]');
    if (active?.id === input.getAttribute("aria-activedescendant")) return;
    if (active?.id) input.setAttribute("aria-activedescendant", active.id);
    else input.removeAttribute("aria-activedescendant");
  }, [highlighted, reportedId, search]);
  return <CommandInput {...props} ref={field} />;
});
