const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Haskell: "#5e5086",
  Idris: "#b30000",
  OCaml: "#3be133",
  Lua: "#000080",
  MDX: "#fcb32c",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
};

export function languageColor(language: string | null | undefined): string {
  return (language && languageColors[language]) || "#888";
}
