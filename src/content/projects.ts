// Stand-in for the projects table until the database exists. Facts come from the OROS sales flyer.
export type Project = {
  slug: string;
  name: string;
  location: { en: string; ar: string };
  status: "current" | "upcoming" | "completed";
};

export const projects: Project[] = [
  {
    slug: "oros",
    name: "OROS",
    location: { en: "Baassir, Chouf", ar: "بعاصير، الشوف" },
    status: "current",
  },
];

export const findProject = (slug: string): Project | undefined =>
  projects.find((project) => project.slug === slug);
