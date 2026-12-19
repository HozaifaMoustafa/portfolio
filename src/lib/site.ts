// One place for the site's address and identity.
// When a custom domain is connected, change SITE.url here and nothing else.
export const SITE = {
  url: "https://hozaifamoustafa.vercel.app",
  name: "Hozaifa Moustafa",
  tagline: "Data, from pipeline to production.",
  description:
    "Hozaifa Moustafa builds data pipelines and machine-learning models, ships them as real products, and teaches students to do the same. Based in Alexandria, raised in KSA.",
  github: "https://github.com/HozaifaMoustafa",
  linkedin: "https://www.linkedin.com/in/hozaifamoustafa/",
  /** Student showcase submissions (Google Form in Hozaifa's account, made by scripts/showcase-form.gs). */
  showcaseForm: "https://forms.gle/7BsCx6xnZJpspFTv6",
  // Copied from the resume repo (HozaifaMoustafa/hozaifamoustafa-resume-latex). Re-copy when a resume changes.
  resumes: {
    technical: "/resume/hozaifa-moustafa-resume-technical.pdf",
    teaching: "/resume/hozaifa-moustafa-resume-teaching.pdf",
  },
  email: "hozaifa.dev@gmail.com",
} as const;
