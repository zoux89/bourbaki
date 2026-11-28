export interface Book {
  title: string;
  author: string;
  url: string;
  /** Percentage read, 0-100. Omit to hide the progress bar. */
  progress?: number;
}

/** "Currently reading" shelf shown on the home page. */
export const books: Book[] = [
  {
    title: "Analysis of Boolean Functions",
    author: "Ryan O'Donnell",
    url: "https://arxiv.org/abs/2105.10386",
  },
  {
    title: "Mathematical Foundations of Automata Theory",
    author: "Jean-Éric Pin",
    url: "https://www.irif.fr/~jep/PDF/MPRI/MPRI.pdf",
  },
  {
    title: "Games on Graphs: From Logic and Automata to Algorithms",
    author: "Nathanaël Fijalkow et al.",
    url: "https://arxiv.org/abs/2305.10546",
  },
  {
    title: "Mathematical Logic",
    author: "Stephen Cole Kleene",
    url: "https://books.google.com.vc/books?id=4GzCAgAAQBAJ&printsec=frontcover&source=gbs_vpt_read#v=onepage&q&f=false",
  },
  {
    title: "The Open Logic Text Complete Build",
    author: "OpenLogic Project",
    url: "https://builds.openlogicproject.org/open-logic-complete.pdf",
  },
];
