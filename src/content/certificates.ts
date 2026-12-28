/** Certificates Hozaifa sent, described exactly as each one describes itself. */
export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  when: string;
  note: string;
  image: { src: string; alt: string; width: number; height: number };
  href?: string;
};

export const CERTIFICATES: Certificate[] = [
  {
    id: "stc-misk",
    title: "Data analysis, virtual work experience with STC",
    issuer: "Misk Skills, Mohammed bin Salman Foundation",
    when: "August 2024",
    note: "Seven hours on user behaviour, a prediction model, machine learning and presenting data.",
    image: {
      src: "/certificates/stc-misk-data-analysis-2024.webp",
      alt: "Arabic certificate of completion from Misk Skills and STC, awarded to Hozaifa Moustafa on 9 August 2024 for the virtual work experience in data analysis, seven hours.",
      width: 1284,
      height: 908,
    },
    href: "/work/stc-tv",
  },
  {
    id: "qbronze",
    title: "Quantum computing and programming (QBronze)",
    issuer: "QWorld and QEgypt",
    when: "August 2024",
    note: "An online workshop using QWorld's introductory Bronze tutorial in Qiskit. Diploma QBronze138-6.",
    image: {
      src: "/certificates/qworld-qbronze-2024.webp",
      alt: "QBronze diploma from QWorld and QEgypt, August 2024, awarded to Hozaifa Risho for completing the online workshop Quantum Computing and Programming with Qiskit.",
      width: 1377,
      height: 1948,
    },
  },
  {
    id: "gdsc",
    title: "Google Developer Student Clubs, core team member",
    issuer: "Google Developer Student Clubs",
    when: "2023 – 2024",
    note: "Served on the core team of the club at Pharos University for the academic year.",
    image: {
      src: "/certificates/gdsc-core-member-2024.webp",
      alt: "Certificate of completion from Google Developer Student Clubs, awarded for serving as a core team member in the 2023 to 2024 academic year.",
      width: 800,
      height: 447,
    },
  },
];
