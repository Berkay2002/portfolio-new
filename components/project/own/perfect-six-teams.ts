// Seven teams, one for each style, made by the project's own engine (src/engine/generate.ts in github.com/Berkay2002/perfect-six) with the settings the app starts with:
// the seed EMBER-042, journey-friendly, no special class and no Mega. Each was made twice and came out the same.
export const teams = {
  balanced: "Gholdengo Steel/Ghost, Meowscarada Grass/Dark, Kommo-o Dragon/Fighting, Togekiss Fairy/Flying, Cloyster Water/Ice, Ursaluna Ground/Normal",
  aggressive: "Yanmega Bug/Flying, Meowscarada Grass/Dark, Kommo-o Dragon/Fighting, Glimmora Rock/Poison, Excadrill Ground/Steel, Armarouge Fire/Psychic",
  bulky: "Annihilape Fighting/Ghost, Greninja Water/Dark, Dragonite Dragon/Flying, Excadrill Ground/Steel, Hatterene Psychic/Fairy, Scolipede Bug/Poison",
  rain: "Infernape Fire/Fighting, Relicanth Water/Rock, Kilowattrel Electric/Flying, Dragapult Dragon/Ghost, Excadrill Ground/Steel, Hatterene Psychic/Fairy",
  sun: "Centiskorch Fire/Bug, Dragapult Dragon/Ghost, Greninja Water/Dark, Probopass Rock/Steel, Crobat Poison/Flying, Mamoswine Ice/Ground",
  sand: "Empoleon Water/Steel, Tyranitar Rock/Dark, Wyrdeer Normal/Psychic, Dragonite Dragon/Flying, Pawmot Electric/Fighting, Golurk Ground/Ghost",
  snow: "Aurorus Rock/Ice, Crobat Poison/Flying, Infernape Fire/Fighting, Hydrapple Grass/Dragon, Magnezone Electric/Steel, Hatterene Psychic/Fairy",
} as const;
export type Style = keyof typeof teams;
export type One = { name: string; types: string[] };
export const six = (style: Style): One[] => teams[style].split(", ").map((s) => { const [name, types] = s.split(" "); return { name: name!, types: types!.split("/") }; });
