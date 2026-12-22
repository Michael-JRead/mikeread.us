import { useLayoutEffect, useRef } from "react";

/**
 * For a search box or a select. The page is there before its script, so a visitor
 * can type or choose while nothing listens yet: hands over what the control
 * already holds when the script starts. Put the ref on the control.
 */
export function useEarlyValue<
  Control extends HTMLInputElement | HTMLSelectElement,
>(value: string, onChange: (value: string) => void) {
  const control = useRef<Control>(null);
  // Before the page is painted again: a second render would empty the box.
  useLayoutEffect(() => {
    const early = control.current!.value;
    if (early !== value) onChange(early);
  }, []);
  return control;
}
