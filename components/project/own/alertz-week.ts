// The rule of Alertz (its price check): once an hour, while the exchange is open, a level is reached when the price is at it or under it.
// It fires once. If the email fails the level is opened again, and the next check that finds the price there tries again.
export const HOURS = 9; // nine checks a day, at 9, 10 and so on to 17: Stockholm closes at half past five
export const HIGH = 262, LOW = 162;
// A made-up week, one price for every check.
export const prices = [
  248, 250, 246, 243, 245, 241, 238, 240, 236,
  232, 234, 229, 225, 227, 222, 219, 221, 217,
  221, 218, 213, 215, 209, 204, 206, 201, 198,
  203, 207, 204, 199, 194, 196, 190, 187, 189,
  184, 186, 181, 177, 179, 174, 171, 175, 178,
];
export const reached = (level: number, after = -1) => prices.findIndex((p, i) => i > after && p <= level);
export const when = (i: number, days: readonly string[]) => ({ day: days[Math.floor(i / HOURS)]!, hour: `${9 + (i % HOURS)}:00` });
