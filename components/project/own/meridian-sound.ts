// The page's sounds, only ever after a press. One at a time, faded in and out, silent while the tab is hidden, and quiet as soon as
// anything else on the site is played.
export type Voice = { at: () => number; stop: (fade?: number) => void };
let ctx: AudioContext | undefined;
let now: Voice | undefined;

export function voice(src: string, from: number, ended: (cut: boolean) => void, level = 1): Voice {
  now?.stop();
  ctx ??= new AudioContext();
  const c = ctx, a = new Audio(src), gain = c.createGain();
  c.resume();
  a.currentTime = from;
  gain.gain.value = 0;
  c.createMediaElementSource(a).connect(gain).connect(c.destination);
  gain.gain.setTargetAtTime(level, c.currentTime + 0.02, 0.12);
  let over = false;
  const me: Voice = { at: () => a.currentTime, stop: (fade = 0.1) => end(true, fade) };
  const hush = () => { if (document.hidden) end(true, 0.03); };
  const other = (e: Event) => { if (e.target !== a) end(true, 0.1); };
  const pressed = (e: Event) => { if ((e.target as Element).closest?.("#sound")) end(true, 0.1); }; // the start page's own sound button
  function end(cut: boolean, fade: number) {
    if (over) return;
    over = true;
    if (now === me) now = undefined;
    document.removeEventListener("visibilitychange", hush);
    document.removeEventListener("play", other, true);
    document.removeEventListener("click", pressed, true);
    gain.gain.cancelScheduledValues(c.currentTime);
    gain.gain.setTargetAtTime(0, c.currentTime, fade);
    setTimeout(() => { a.pause(); a.removeAttribute("src"); gain.disconnect(); if (!now) c.suspend(); }, fade * 6000);
    ended(cut);
  }
  document.addEventListener("visibilitychange", hush);
  document.addEventListener("play", other, true);
  document.addEventListener("click", pressed, true);
  a.addEventListener("ended", () => end(false, 0.01));
  a.play().catch(() => end(true, 0.01));
  return (now = me);
}
