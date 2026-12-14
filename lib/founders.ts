/** Founder details. To change a photo, place it in /public/team/ and set `photo`. */
export type Founder = {
  name: string;
  initials: string;
  role: string;
  photo?: string;
};

export const founders: Founder[] = [
  { name: "Prajwal A B", initials: "PB", role: "Co-founder", photo: "/team/prajwal.webp" },
  { name: "Pratik G", initials: "PG", role: "Co-founder", photo: "/team/pratik.webp" },
];
