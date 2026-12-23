import { useSyncExternalStore } from "react";

/* The current time where Khriz works (the Philippines has one time zone),
   to the second. Ticks once a second, re-rendering whichever component
   calls it, so keep that component small. */
const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const subscribe = (onChange) => {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
};

const getSnapshot = () => format.format(new Date());

export function useClock() {
  return useSyncExternalStore(subscribe, getSnapshot, () => "");
}
