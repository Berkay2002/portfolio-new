// Runs as a script in the page before anything is painted, so it stands on its own.
export function wake(el: Element) {
  // Very large text gets words and pictures after each other: over the film it would not fit.
  if (!matchMedia("(max-width: 19em), (max-height: 30em) and (min-height: 521px)").matches) el.classList.add("live");
}
