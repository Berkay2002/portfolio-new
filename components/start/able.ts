// With WebGL the stops lie on top of each other in one long scroll (`live`), without it they stand one after the other as
// pictures. Its text also runs as a script in the page, before anything is painted, so it must stand on its own.
export function able(stage: Element) {
  try {
    const saves = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (document.createElement("canvas").getContext("webgl2") && "DecompressionStream" in window && !saves) stage.classList.add("live");
  } catch {}
}
