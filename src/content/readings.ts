export type ReadingType = "paper" | "blog" | "article" | "book";

export interface Reading {
  id: string;
  title: string;
  author: string;
  source: string;
  type: ReadingType;
  url: string;
  description: string;
  date: string;
  tags: string[];
}

export const readingTypeLabels: Record<ReadingType, string> = {
  paper: "Paper",
  blog: "Blog Post",
  article: "Article",
  book: "Book",
};

/** Tailwind background classes used for the coloured type markers. */
export const readingTypeColors: Record<ReadingType, string> = {
  paper: "bg-purple-500",
  blog: "bg-primary",
  article: "bg-orange-500",
  book: "bg-emerald-500",
};

/** The reading list, in the order shown on /readings. */
export const readings: Reading[] = [
  {
    id: "chatgpt-wolfram",
    title: "What Is ChatGPT Doing … and Why Does It Work?",
    author: "Stephen Wolfram",
    source: "writings.stephenwolfram.com",
    type: "blog",
    url: "https://writings.stephenwolfram.com/2023/02/what-is-chatgpt-doing-and-why-does-it-work/",
    description:
      "An in-depth exploration of ChatGPT's mechanisms and the reasons behind its effectiveness.",
    date: "2023",
    tags: ["LLMs", "AI", "ChatGPT"],
  },
  {
    id: "shredder",
    title: "Shredder",
    author: "F. Mireshghallah et al.",
    source: "ASPLOS 2020",
    type: "paper",
    url: "https://cseweb.ucsd.edu/~fmireshg/2020-asplos-shredder.pdf",
    description:
      "A paper on privacy-preserving computation and data shredding techniques.",
    date: "2020",
    tags: ["Privacy", "Systems", "Security"],
  },
  {
    id: "signature",
    title: "Signature Methods in Trading",
    author: "Kuan-Yang",
    source: "Portfolio",
    type: "article",
    url: "https://math-kuanyang.github.io/portfolio/signature/",
    description:
      "Mathematical exploration of path signatures and their applications in quantitative trading and time series analysis.",
    date: "Recent",
    tags: ["Mathematics", "Signatures", "Trading"],
  },
  {
    id: "open-logic",
    title: "Open Logic Project",
    author: "Various Contributors",
    source: "Open Logic Project",
    type: "book",
    url: "https://builds.openlogicproject.org/open-logic-complete.pdf",
    description:
      "A complete open-source textbook covering logic, set theory, and mathematical foundations.",
    date: "Ongoing",
    tags: ["Logic", "Mathematics", "Set Theory"],
  },
  {
    id: "hyp",
    title: "Hyperarithmetical Sets",
    author: "Y. N. Moschovakis",
    source: "UCLA Mathematics",
    type: "paper",
    url: "https://www.math.ucla.edu/~ynm/papers/hyp.pdf",
    description:
      "Comprehensive notes on the arithmetical and analytical hierarchies, Kleene's theorem, and the Spector-Gandy theorem.",
    date: "Recent",
    tags: ["Logic", "Computability", "Set Theory"],
  },
  {
    id: "cat-theory",
    title: "Category Theory",
    author: "B. Fontain",
    source: "Cornell Mathematics",
    type: "paper",
    url: "https://pi.math.cornell.edu/~bfontain/cattheory.pdf",
    description:
      "Introduction to category theory and its applications in mathematics.",
    date: "Recent",
    tags: ["Category Theory", "Mathematics"],
  },
  {
    id: "llms-gundersen",
    title: "Large Language Models",
    author: "Gregory Gundersen",
    source: "gregorygundersen.com",
    type: "blog",
    url: "https://gregorygundersen.com/blog/2025/10/01/large-language-models/",
    description:
      "An exploration of large language models, their architecture, and capabilities.",
    date: "2025",
    tags: ["LLMs", "Deep Learning", "AI"],
  },
  {
    id: "greeks",
    title: "Greeks",
    author: "Gregory Gundersen",
    source: "gregorygundersen.com",
    type: "blog",
    url: "https://gregorygundersen.com/blog/2023/10/08/greeks/",
    description:
      "Discussion of Greeks in mathematical finance and options pricing.",
    date: "2023",
    tags: ["Finance", "Mathematics", "Options"],
  },
  {
    id: "frankle",
    title: "The Lottery Ticket Hypothesis",
    author: "Jonathan Frankle, Michael Carbin",
    source: "MLR Proceedings",
    type: "paper",
    url: "https://proceedings.mlr.press/v119/frankle20a.html",
    description:
      "Finding sparse, trainable neural networks within dense networks.",
    date: "2020",
    tags: ["Neural Networks", "Pruning", "Deep Learning"],
  },
  {
    id: "arxiv-2510",
    title: "Reversible Model Merging for Low-rank Weights",
    author: "M. Alipour, M. M. Amiri",
    source: "arXiv",
    type: "paper",
    url: "https://arxiv.org/html/2510.14163v1",
    description:
      "A data-free method for merging fine-tuned models into a compact basis that allows recovering original task-specific models via linear combination.",
    date: "2025",
    tags: ["Model Merging", "LoRA", "Deep Learning"],
  },
  {
    id: "neurips-2017",
    title: "SVCCA: Comparing Neural Network Representations",
    author: "Raghu et al.",
    source: "NeurIPS 2017",
    type: "paper",
    url: "https://proceedings.neurips.cc/paper_files/paper/2017/file/dc6a7e655d7e5840e66733e9ee67cc69-Paper.pdf",
    description:
      "Singular Vector Canonical Correlation Analysis for comparing representations across layers and networks, measuring intrinsic dimensionality and learning dynamics.",
    date: "2017",
    tags: ["NeurIPS", "Deep Learning", "Interpretability"],
  },
  {
    id: "rtd",
    title: "Representation Topology Divergence",
    author: "Barannikov et al.",
    source: "arXiv",
    type: "paper",
    url: "https://arxiv.org/pdf/2201.00058",
    description:
      "A method for comparing neural network representations using topological methods.",
    date: "2022",
    tags: ["Topology", "Neural Networks", "Representation Learning"],
  },
];

/** The shortlist shown on the home page card, in display order. */
const homeReadingIds = [
  "chatgpt-wolfram",
  "llms-gundersen",
  "greeks",
  "frankle",
  "rtd",
  "shredder",
  "cat-theory",
];

export const homeReadings: Reading[] = homeReadingIds
  .map((id) => readings.find((reading) => reading.id === id))
  .filter((reading): reading is Reading => reading !== undefined);
