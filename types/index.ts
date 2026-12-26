// A text in both languages. Read it with text[language].
export type Text = { en: string; sv: string };

export type ProjectGroup = "film" | "client" | "product" | "challenge" | "research" | "other";

// A picture or a silent film. Made by image() and film() in lib/data/media.ts, which read the sizes from the files.
export type Media = {
  kind: "image" | "film";
  src: string;
  width: number;
  height: number;
  bytes: number;
  small?: { src: string; width: number; height: number; bytes: number }; // the same thing for phones and small places
  sizes: { src: string; width: number }[]; // every size there is, `src` too, smallest first
  posterSizes?: { src: string; width: number }[]; // films: the same for the poster
  poster?: string; // films: the first frame, same shape as the film
  posterSmall?: string;
  seconds?: number; // films
  screen?: "desktop" | "phone"; // a real screen from the project; without it a render, a photo or a frame of the film
  alt: Text;
  caption?: Text; // may be shown; never needed to understand the picture
  needsPermission?: string; // who has to say yes before this is published
};

export type ProjectLink = {
  kind: "live" | "watch" | "source" | "download" | "paper" | "page"; // the first link in the list is the main one
  label: Text;
  href: string;
};

// A day in the project's life, oldest first. The date is "2026-12-25", "2026-12" or "2026".
export type Milestone = { date: string; title: Text; text?: Text; href?: string };

export type Project = {
  id: string;
  name: string; // the short name, for headings and lists; `title` is the long one
  nameSv?: string; // only when the name is a phrase: read `nameSv ?? name` on Swedish pages
  group: ProjectGroup;
  entry: "page" | "short"; // a full page, or a short entry with a small page
  summary: Text; // one line
  color: string; // the project's own main colour
  colorInk: string; // text on that colour, readable
  palette?: string[]; // more of the project's own colours, the most important first
  // The project page, in few words. Every full page has all of these.
  why?: Text;
  decision?: { problem: Text; choice: Text }; // the hardest one, and how it was solved
  result?: { date: string; text: Text };
  role?: Text;
  stack?: string[]; // three to five main technologies
  milestones?: Milestone[];
  links?: ProjectLink[];
  media?: Media[]; // the first one is the cover
  repos?: string[]; // public repositories, "Owner/name", for lib/live.ts
  // Everything below is the longer text of the site from before December 2026.
  title: string;
  description: string;
  descriptionSv?: string;
  technologies: string[];
  projectInfo?: {
    label: string;
    labelSv?: string;
    value: string;
    valueSv?: string;
    href?: string;
  }[];
  projectLinks?: {
    label: string;
    labelSv?: string;
    icon?: "npm" | "claude" | "openai" | "agent-stack";
    href?: string;
    command?: string;
    items?: {
      label: string;
      labelSv?: string;
      icon?: "npm" | "claude" | "openai" | "agent-stack";
      href?: string;
      command?: string;
    }[];
  }[];
  link?: string;
  linkLabel?: string; // Custom label for the link button (default: "View Live Project")
  linkLabelSv?: string; // Swedish custom label for the link button
  frontendLink?: string; // Optional link to dedicated frontend UI
  institution?: string;
  image?: string; // Path to screenshot/image
  imageAlt?: string; // Alternative text for the image, also shown as the cover caption
  imageAltSv?: string; // Swedish cover caption
  video?: string; // Path to hero video (takes precedence over image)
  detailedDescription?: string; // Longer description for project detail page
  detailedDescriptionSv?: string; // Swedish longer description for project detail page
  features?: string[]; // List of key features
  featuresSv?: string[]; // Swedish list of key features
  challenges?: string[]; // Challenges faced during development
  challengesSv?: string[]; // Swedish challenges faced during development
  solution?: string; // How challenges were solved
  solutionSv?: string; // Swedish version of how challenges were solved
  outcome?: string; // Results or impact of the project
  outcomeSv?: string; // Swedish results or impact of the project
  githubLink?: string; // Link to GitHub repository
  playgroundLink?: string; // Link to interactive playground/demo
  paperLink?: string; // Link to research paper PDF
  microservices?: {
    name: string;
    description: string;
    descriptionSv?: string;
    technologies?: string[];
    link?: string;
  }[];
  gallery?: {
    image: string;
    alt: string;
    video?: string; // Video source — when set, renders a looping video instead of a static image
    caption?: string;
    captionSv?: string;
  }[]; // Additional images/videos for the project
};

export type PersonalInfo = {
  name: string;
  title: string;
  bio: string;
};

export type SocialLinks = {
  github: string;
  linkedin: string;
  cv: string;
};

// Language Definitions
export type Locale = "en" | "sv";

// The thesis benchmark: lib/data/when-agentic-workflows-paper.ts.
type Strategy = "P&E" | "ReAct";
type Augmentation = "Prompt" | "Skill+Meta" | "Skill";

export type MainResult = {
  model: string;
  strategy: Strategy;
  augmentation: Augmentation;
  passRate: number;
  ndcg10: number;
  meanScore: number;
  time: number;
};

export type EfficiencyResult = {
  model: string;
  strategy: Strategy;
  augmentation: Augmentation;
  tools: number;
  inputTokens: number;
  outputTokens: number;
};

export type JudgeIrCorrelation = {
  dimension: string;
  ndcg5: number;
  ndcg10: number;
  mrr10: number;
  recall10: number;
};

export type AbstentionResult = {
  model: string;
  strategy: Strategy;
  augmentation: Augmentation;
  correct: number;
  falseAbstention: number;
  missed: number;
};

export type ToolReliability = {
  model: string;
  strategy: Strategy;
  totalCalls: number;
  successRate: number;
  errorRate: number;
  meanGrounding?: number;
};

export type ThesisBenchmarkData = {
  mainResults: MainResult[];
  efficiency: EfficiencyResult[];
  judgeIrCorrelations: JudgeIrCorrelation[];
  abstention: AbstentionResult[];
  toolReliability: ToolReliability[];
};
