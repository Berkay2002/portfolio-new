import type { Project } from "@/types";

export const rustPantry: Project = {
  id: "rust-pantry",
  name: "rust-pantry",
  group: "other",
  entry: "short",
  summary: {
    en: "Tested pieces of code in the programming language Rust, for an AI agent to pick from.",
    sv: "Testade kodbitar i programspråket Rust, som en AI-agent kan välja bland.",
  },
  color: "#ce422b",
  colorInk: "#ffffff",
  why: { en: "I had solved the same problems in several Rust apps, and the AI agents I work with kept writing the solutions again.", sv: "Jag hade löst samma problem i flera Rust-appar, och AI-agenterna jag arbetar med skrev lösningarna på nytt gång på gång." },
  result: { date: "2026-10-18", text: { en: "An agent starts from code that already works: four starting points and nine parts, each with its own tests.", sv: "En agent börjar från kod som redan fungerar: fyra startpunkter och nio delar, alla med egna tester." } },
  role: { en: "My own project. I chose the parts and wrote down when each one is worth taking.", sv: "Mitt eget projekt. Jag har valt delarna och skrivit ner när var och en är värd att ta." },
  stack: ["Rust", "axum", "Tauri", "egui"],
  title: "rust-pantry: Rust Building Blocks for AI Agents",
  description:
    "A store of Rust project templates and opt-in recipe crates, cataloged so an AI agent can pick the few pieces an app needs instead of writing them from scratch.",
  descriptionSv:
    "Ett förråd av Rust-projektmallar och valfria recept-crates, katalogiserat så att en AI-agent kan välja de få delar en app behöver istället för att skriva dem från grunden.",
  technologies: [
    "Rust",
    "Cargo workspaces",
    "clap",
    "axum",
    "sqlx",
    "SQLite",
    "Tauri",
    "egui",
    "React",
    "Vite",
    "Vitest",
    "MCP",
    "GitHub Actions",
    "Bash",
  ],
  projectInfo: [
    {
      label: "Type",
      labelSv: "Typ",
      value: "Template and recipe store",
      valueSv: "Mall- och receptförråd",
    },
    {
      label: "Templates",
      labelSv: "Mallar",
      value: "cli, server, tauri, egui",
    },
    {
      label: "Recipes",
      labelSv: "Recept",
      value: "9 opt-in crates",
      valueSv: "9 valfria crates",
    },
    {
      label: "Generator",
      labelSv: "Generator",
      value: "new.sh <template> <dest> --with <recipes>",
    },
    {
      label: "Agent entry point",
      labelSv: "Agentens ingång",
      value: "AGENTS.md catalog with pick-when / skip-when lines",
      valueSv: "AGENTS.md-katalog med pick-when- och skip-when-rader",
    },
  ],
  detailedDescription:
    "rust-pantry is a store of copy-and-run Rust skeletons and add-on crates, written to be read by an AI agent as much as by a person. Four templates cover a command-line tool, an axum server with a shared wire-type crate, a Tauri desktop app with a React front end, and a native egui app. Nine recipes add one capability each, such as a command registry that makes an app agent-ready over MCP, an embedded Claude Code or Codex assistant behind an approval gate, background jobs, settings with migrations, signed self-update, or a service wrapped behind a trait with a fake. The catalog in AGENTS.md gives every item a pick-when and a skip-when line, so an agent can match the app in front of it and take only what it needs.",
  detailedDescriptionSv:
    "rust-pantry är ett förråd av kopiera-och-kör-skelett i Rust och tilläggs-crates, skrivet för att läsas av en AI-agent lika mycket som av en människa. Fyra mallar täcker ett kommandoradsverktyg, en axum-server med en delad crate för wire-typer, en Tauri-skrivbordsapp med React-frontend och en inbyggd egui-app. Nio recept lägger till en förmåga vardera, till exempel ett kommandoregister som gör en app agentredo via MCP, en inbäddad Claude Code- eller Codex-assistent bakom en godkännandespärr, bakgrundsjobb, inställningar med migreringar, signerad självuppdatering eller en tjänst bakom en trait med en fake. Katalogen i AGENTS.md ger varje del en pick-when- och en skip-when-rad, så att en agent kan matcha appen framför sig och bara ta det som behövs.",
  features: [
    "Four templates (cli, server, tauri, egui): each builds, lints and tests on its own; server, tauri and egui keep their logic in a UI-free core or protocol crate",
    "new.sh generator: copies a template, renames the myapp placeholders in file contents and paths, runs git init, and prints each chosen recipe’s wiring steps",
    "Agent-ready recipe: one command registry callable from the UI, a CLI, a token-gated loopback JSON-lines channel and an MCP server",
    "Embedded-agent recipe: runs the user’s own Claude Code or Codex CLI as the app’s assistant, with the app’s commands as its only tools and every call through an approval gate",
    "Desktop and service recipes: background jobs with cancel, versioned settings with migrations, single-instance forwarding, opaque file handles, argon2 and session auth, and Ed25519-signed self-update",
    "Providers recipe: wraps an external service behind a trait with a deterministic fake and a demo mode, so tests and CI run without network or accounts",
    "Shared conventions in every template: unsafe code forbidden, clippy -D warnings in CI, thiserror in libraries and anyhow in binaries and one pinned toolchain, plus, in the multi-crate templates, a cargo xtask layers check that keeps UI dependencies out of core crates",
  ],
  featuresSv: [
    "Fyra mallar (cli, server, tauri, egui): var och en bygger, lintar och testar för sig; server, tauri och egui håller logiken i en UI-fri core- eller protocol-crate",
    "Generatorn new.sh: kopierar en mall, byter ut myapp-platshållarna i filinnehåll och sökvägar, kör git init och skriver ut kopplingsstegen för varje valt recept",
    "Agentredo-recept: ett kommandoregister som kan anropas från UI:t, en CLI, en token-skyddad loopback-kanal med JSON-lines och en MCP-server",
    "Recept för inbäddad agent: kör användarens egen Claude Code- eller Codex-CLI som appens assistent, med appens kommandon som enda verktyg och varje anrop genom en godkännandespärr",
    "Skrivbords- och tjänsterecept: bakgrundsjobb med avbryt, versionerade inställningar med migreringar, vidarebefordran till en enda instans, ogenomskinliga filhandtag, argon2- och sessionsautentisering samt Ed25519-signerad självuppdatering",
    "Providers-recept: lägger en extern tjänst bakom en trait med en deterministisk fake och ett demoläge, så att tester och CI körs utan nätverk eller konton",
    "Gemensamma konventioner i varje mall: unsafe-kod förbjuden, clippy -D warnings i CI, thiserror i bibliotek och anyhow i binärer och en fastlåst toolchain, och i mallarna med flera crates dessutom en cargo xtask layers-kontroll som håller UI-beroenden borta från core-crates",
  ],
  challenges: [
    "Writing a catalog an agent can act on: every item needs honest pick-when and skip-when lines, or the agent takes recipes speculatively and leaves the app with code nobody asked for",
    "Keeping recipes adoptable into an existing app, where the host’s error types, logging and async runtime win over the recipe’s own choices",
    "Running an embedded agent safely: the assistant gets only the app’s own commands, and a missing answer, a dropped reply or a cancelled turn must all mean deny",
    "Making a self-updating binary trustworthy: a validly signed manifest for the wrong app or platform must still be rejected",
  ],
  challengesSv: [
    "Skriva en katalog som en agent kan agera på: varje del behöver ärliga pick-when- och skip-when-rader, annars tar agenten recept på spekulation och lämnar appen med kod ingen bett om",
    "Hålla recepten möjliga att införa i en befintlig app, där värdappens feltyper, loggning och async-runtime går före receptets egna val",
    "Köra en inbäddad agent säkert: assistenten får bara appens egna kommandon, och ett uteblivet eller tappat svar eller en avbruten tur måste alltid betyda nej",
    "Göra en självuppdaterande binär pålitlig: ett giltigt signerat manifest för fel app eller plattform måste ändå avvisas",
  ],
  solution:
    "Each recipe is a small crate with a recipe.toml that carries its pick-when and skip-when lines, and a README that explains how it works, how to wire it in and how to adopt it into an existing app. The ai recipe starts Claude Code with its built-in tools off and only the app’s own MCP server, refuses to start Codex unless a check before each start shows its dangerous features and outside MCP servers off, and routes every tool call through one gate where an unanswered approval always means deny. Self-update verifies the Ed25519 signature over the raw manifest bytes before anything is parsed, then checks app, platform and version before it downloads and swaps the executable. A cargo xtask layers check keeps the layers apart.",
  solutionSv:
    "Varje recept är en liten crate med en recipe.toml som bär pick-when- och skip-when-raderna, och en README som förklarar hur det fungerar, hur det kopplas in och hur det införs i en befintlig app. ai-receptet startar Claude Code med de inbyggda verktygen avstängda och bara appens egen MCP-server, vägrar starta Codex om inte en kontroll före varje start visar att dess riskabla funktioner och externa MCP-servrar är avstängda, och leder varje verktygsanrop genom en enda spärr där ett obesvarat godkännande alltid blir nej. Självuppdateringen verifierar Ed25519-signaturen över manifestets råa bytes innan något tolkas, och kontrollerar sedan app, plattform och version innan den laddar ner och byter ut den körbara filen. En cargo xtask layers-kontroll håller isär lagren.",
  outcome:
    "A private repository that is planned to be made public. A new Rust app can start from a template that builds, lints and tests on its own and take only the recipes it needs.",
  outcomeSv:
    "Ett privat repo som planeras bli publikt. En ny Rust-app kan starta från en mall som bygger, lintar och testar för sig själv och bara ta de recept den behöver.",
};
