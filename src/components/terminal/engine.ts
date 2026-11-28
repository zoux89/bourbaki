/**
 * The shell behind both terminals (the home page card and /terminal).
 * Pure functions only: given a command line and the current directory they
 * return what to print and what the UI should do next. All content comes from
 * the site's own registries, so the terminal can never list something that
 * does not exist.
 */

export interface TerminalRepo {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  topics: string[];
  files: string[];
}

export interface TerminalPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readMinutes: number;
}

export interface TerminalReading {
  id: string;
  title: string;
  author: string;
  type: string;
  source: string;
  url: string;
}

export interface TerminalData {
  repos: TerminalRepo[];
  posts: TerminalPost[];
  readings: TerminalReading[];
  site: {
    name: string;
    handle: string;
    tagline: string;
    email: string;
    github: string;
  };
  /** Installed Next.js version, shown by `neofetch`. */
  frameworkVersion: string;
}

/** A directory maps names to subdirectories; a string array is a directory of files. */
type Directory = { [name: string]: Directory | string[] };
type Node = Directory | string[];

export interface CommandResult {
  /** Normalised command name for analytics: a known command, or "unknown". Never the arguments. */
  command: string;
  output: string[];
  cwd?: string[];
  clear?: boolean;
  /** Internal path to route to. */
  navigate?: string;
  /** External URL to open in a new tab. */
  openUrl?: string;
  theme?: "toggle" | "dark" | "light";
}

export const HOME = "~";

export function formatPath(cwd: string[]): string {
  return cwd.length === 0 ? HOME : `${HOME}/${cwd.join("/")}`;
}

export function buildFileSystem(data: TerminalData): Directory {
  return {
    blog: data.posts.map((post) => `${post.slug}.md`),
    projects: Object.fromEntries(
      data.repos.map((repo) => [repo.name, repo.files]),
    ),
    readings: data.readings.map((reading) => reading.id),
  };
}

function resolvePath(cwd: string[], target: string): string[] {
  const absolute = target === HOME || target.startsWith(`${HOME}/`);
  const segments = absolute ? [] : [...cwd];
  for (const part of (absolute ? target.slice(1) : target).split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") segments.pop();
    else segments.push(part);
  }
  return segments;
}

function lookup(root: Directory, path: string[]): Node | null {
  let node: Node = root;
  for (const part of path) {
    if (Array.isArray(node) || !(part in node)) return null;
    node = node[part];
  }
  return node;
}

function list(node: Node): string[] {
  return Array.isArray(node)
    ? node
    : Object.keys(node).map((name) => `${name}/`);
}

const COMMANDS: Array<
  [name: string, usage: string, summary: string, fullOnly?: boolean]
> = [
  ["ls", "ls [dir]", "list directory contents"],
  ["cd", "cd <dir>", "change directory"],
  ["pwd", "pwd", "print working directory"],
  ["cat", "cat <file>", "show a file"],
  ["open", "open <name>", "open a post, project or page"],
  ["blog", "blog", "list blog posts"],
  ["projects", "projects", "list projects"],
  ["readings", "readings", "list papers and articles"],
  ["social", "social", "contact links"],
  ["whoami", "whoami", "about the author"],
  ["neofetch", "neofetch", "system info", true],
  ["theme", "theme [dark|light]", "switch colour theme"],
  ["clear", "clear", "clear the screen"],
  ["exit", "exit", "back to the main site", true],
];

const PAGES: Record<string, string> = {
  home: "/",
  blog: "/blog",
  projects: "/projects",
  readings: "/readings",
  terminal: "/terminal",
};

const pad = (text: string, width: number) =>
  text.length > width ? `${text.slice(0, width - 1)}…` : text.padEnd(width);

/** Frame lines in an ASCII box, as the full-screen terminal does for listings. */
function box(title: string, lines: string[], width = 58): string[] {
  const top = `  +-- ${title} ${"-".repeat(Math.max(0, width - title.length - 5))}+`;
  const blank = `  |${" ".repeat(width)}|`;
  return [
    "",
    top,
    blank,
    ...lines.map((line) => `  |  ${pad(line, width - 2)}|`),
    blank,
    `  +${"-".repeat(width)}+`,
    "",
  ];
}

export function runCommand(
  line: string,
  cwd: string[],
  data: TerminalData,
  compact: boolean,
): CommandResult {
  const [rawCommand = "", ...args] = line.trim().split(/\s+/);
  const command = rawCommand.toLowerCase();
  const fs = buildFileSystem(data);
  const done = (
    output: string[],
    extra: Partial<CommandResult> = {},
  ): CommandResult => ({ command, output, ...extra });

  switch (command) {
    case "":
      return done([]);

    case "help": {
      const available = COMMANDS.filter(
        ([, , , fullOnly]) => !(compact && fullOnly),
      );
      if (compact)
        return done([
          "Available commands:",
          ...available.map(
            ([name, , summary]) => `  ${name.padEnd(9)}- ${summary}`,
          ),
        ]);
      return done(
        box(
          "Available commands",
          available.map(
            ([, usage, summary]) => `${usage.padEnd(20)}${summary}`,
          ),
        ),
      );
    }

    case "ls": {
      const node = lookup(fs, resolvePath(cwd, args[0] ?? "."));
      return done(
        node
          ? [list(node).join("  ")]
          : [`ls: cannot access '${args[0]}': No such file or directory`],
      );
    }

    case "cd": {
      if (args[0] === "-") return done(["cd: OLDPWD not set"]);
      const target = resolvePath(cwd, args[0] ?? HOME);
      return lookup(fs, target)
        ? done([], { cwd: target })
        : done([`cd: ${args[0]}: No such file or directory`]);
    }

    case "pwd":
      return done([formatPath(cwd).replace(HOME, `/home/${data.site.handle}`)]);

    case "clear":
      return done([], { clear: true });

    case "whoami":
      if (compact) return done([`${data.site.handle} - ${data.site.tagline}`]);
      return done([
        "",
        `  Name:     ${data.site.handle}`,
        `  Focus:    ${data.site.tagline}`,
        `  Home:     ${data.site.name}`,
        "",
      ]);

    case "neofetch":
      return done([
        "",
        "        +------------------+",
        `        |  .----------.    |    ${data.site.handle}@web`,
        "        | |   ==  ==   |   |    -------------",
        "        | |            |   |    OS: Browser",
        `        | |    \\__/    |   |    Host: ${data.site.name}`,
        `        |  '----------'    |    Kernel: Next.js ${data.frameworkVersion}`,
        "        |   [________]     |    Shell: custom-sh",
        "        |    |      |      |    Theme: Neobrutalism",
        "        +------------------+    Terminal: xterm-256",
        "",
      ]);

    case "blog": {
      if (data.posts.length === 0) return done(["No posts yet."]);
      if (compact)
        return done([
          "",
          ...data.posts.map((post) => `→ ${post.title}`),
          "",
          "open <slug> to read · ls blog",
          "",
        ]);
      return done([
        ...box(
          "Blog posts",
          data.posts
            .flatMap((post) => [
              `[*] ${post.title}`,
              `    ${post.date} - ${post.readMinutes} min read`,
              "",
            ])
            .slice(0, -1),
        ),
        "  Type 'ls blog' for slugs and 'open <slug>' to read one",
        "",
      ]);
    }

    case "projects": {
      if (data.repos.length === 0)
        return done([
          "Projects are unavailable right now. Visit /projects or try again later.",
        ]);
      if (compact) {
        return done([
          "",
          ...data.repos.map(
            (repo) =>
              `→ ${repo.name.padEnd(14)} ${(repo.language ?? "Code").padEnd(10)} ${repo.description?.slice(0, 30) ?? ""}`,
          ),
          "",
          "cd ~/projects/<name> to explore",
          "",
        ]);
      }
      return done([
        ...box(
          "Projects",
          data.repos
            .flatMap((repo) => [
              `> ${pad(repo.name, 22)} ${pad(repo.language ?? "Code", 12)} ${repo.stars > 0 ? `* ${repo.stars}` : ""}`,
              `  ${repo.description ?? ""}`,
              "",
            ])
            .slice(0, -1),
        ),
        "  Type 'cd ~/projects/<name>' to explore a project",
        "",
      ]);
    }

    case "readings": {
      if (compact) {
        return done([
          "",
          ...data.readings
            .slice(0, 6)
            .map((reading) => `→ ${pad(reading.title, 28)} ${reading.author}`),
          "",
          "Visit /readings for more",
          "",
        ]);
      }
      return done([
        ...box(
          "Reading list",
          data.readings
            .flatMap((reading) => [
              `[${reading.type}] ${reading.title}`,
              `  ${reading.author} - ${reading.source}`,
              "",
            ])
            .slice(0, -1),
        ),
        "  Type 'open readings' for the full list",
        "",
      ]);
    }

    case "social": {
      const links = [
        `GitHub  ->  github.com/${data.site.github}`,
        `Email   ->  ${data.site.email}`,
      ];
      return done(compact ? links : box("Connect", links));
    }

    case "theme": {
      const choice = args[0]?.toLowerCase();
      if (choice && choice !== "dark" && choice !== "light")
        return done(["usage: theme [dark|light]"]);
      return done([choice ? `Theme set to ${choice}.` : "Theme toggled."], {
        theme: (choice as "dark" | "light" | undefined) ?? "toggle",
      });
    }

    case "cat": {
      if (!args[0]) return done(["cat: missing operand"]);
      const path = resolvePath(cwd, args[0]);
      const name = path.pop() ?? "";
      const [area, parent] = path;

      if (area === "blog" && path.length === 1) {
        const post = data.posts.find(
          (candidate) => candidate.slug === name.replace(/\.md$/, ""),
        );
        if (post)
          return done([
            "",
            `# ${post.title}`,
            "",
            post.description,
            "",
            `${post.date} · ${post.readMinutes} min read`,
            `open ${post.slug} to read it`,
            "",
          ]);
      }
      if (area === "readings" && path.length === 1) {
        const reading = data.readings.find(
          (candidate) => candidate.id === name,
        );
        if (reading)
          return done([
            "",
            reading.title,
            `${reading.author} - ${reading.source}`,
            reading.url,
            "",
          ]);
      }
      if (area === "projects" && path.length === 2) {
        const repo = data.repos.find((candidate) => candidate.name === parent);
        if (repo && name.toLowerCase() === "readme.md") {
          return done([
            "",
            `# ${repo.name}`,
            "",
            repo.description ?? "No description",
            "",
            `Language: ${repo.language ?? "Unknown"}`,
            `Stars: ${repo.stars}`,
            `URL: ${repo.url}`,
            ...(repo.topics.length
              ? [`Topics: ${repo.topics.join(", ")}`]
              : []),
            "",
          ]);
        }
        if (
          repo &&
          repo.files.some((file) => file.replace(/\/$/, "") === name)
        ) {
          return done([`cat: ${name}: read it on GitHub -> ${repo.url}`]);
        }
      }
      return done([`cat: ${args[0]}: No such file`]);
    }

    case "open": {
      if (!args[0]) return done(["usage: open <post|project|reading|page>"]);
      const path = resolvePath(cwd, args[0]);
      const name = (path[path.length - 1] ?? "").replace(/\.md$/, "");

      const post = data.posts.find((candidate) => candidate.slug === name);
      if (post)
        return done([`Opening ${post.title}…`], {
          navigate: `/blog/${post.slug}`,
        });
      const repo = data.repos.find((candidate) => candidate.name === name);
      if (repo) return done([`Opening ${repo.url}…`], { openUrl: repo.url });
      const reading = data.readings.find((candidate) => candidate.id === name);
      if (reading)
        return done([`Opening ${reading.title}…`], { openUrl: reading.url });
      const page = PAGES[args[0].toLowerCase().replace(/^\//, "")];
      if (page) return done([`Opening ${page}…`], { navigate: page });
      return done([
        `open: ${args[0]}: not found. Try 'ls blog' or 'ls projects'.`,
      ]);
    }

    case "exit":
      return done([], { navigate: "/" });

    // Not listed in `help`.
    case "play":
    case "games":
    case "arcade":
      return done(["Opening the back room…"], { navigate: "/play" });

    case "sudo":
      return done(["Nice try! But you're not root here."]);

    case "vim":
    case "nvim":
    case "nano":
      return done(["Editor not available. But I do use Neovim btw."]);

    default:
      return {
        command: "unknown",
        output: [
          `command not found: ${command}${compact ? "" : ". Type 'help' for available commands."}`,
        ],
      };
  }
}

/** Tab completion: command names for the first word, directory entries after that. */
export function complete(
  input: string,
  cwd: string[],
  data: TerminalData,
  compact: boolean,
): string {
  const words = input.split(" ");
  const last = words[words.length - 1];
  let candidates: string[];
  let prefix = "";
  let fragment = last;

  if (words.length === 1) {
    candidates = COMMANDS.filter(
      ([, , , fullOnly]) => !(compact && fullOnly),
    ).map(([name]) => name);
  } else {
    const slash = last.lastIndexOf("/");
    prefix = slash === -1 ? "" : last.slice(0, slash + 1);
    fragment = slash === -1 ? last : last.slice(slash + 1);
    const node = lookup(buildFileSystem(data), resolvePath(cwd, prefix || "."));
    candidates = node ? list(node) : [];
  }

  const matches = candidates.filter((candidate) =>
    candidate.startsWith(fragment),
  );
  if (matches.length !== 1) return input;
  words[words.length - 1] = prefix + matches[0];
  return words.join(" ");
}
