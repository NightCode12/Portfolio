/* "Open this project": sent by the About deck, answered by the Projects
   deck, which glides the page to its section and plays the card. A window
   event keeps the two sections independent of each other. */

const EVENT = "portfolio:open-project";

export const openProject = (id) => window.dispatchEvent(new CustomEvent(EVENT, { detail: { id } }));

export const onOpenProject = (handler) => {
  const listener = (e) => handler(e.detail.id);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
};
