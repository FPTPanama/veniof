import type { PageContent } from "../types";

export const page: PageContent = {
  metaTitle: "Team",
  metaDescription:
    "Engineers, operators and investors behind VIOF: industrial experience across Venezuela, the US and the Caribbean.",
  sections: [
    {
      eyebrow: "Team",
      title: "Engineers,\noperators and\ninvestors.",
      titleAs: "h1",
      paragraphs: [
        "VIOF's partners combine US graduate training and governance with decades of hands-on industrial experience in Venezuela, the United States and the Caribbean.",
      ],
      variant: "navy" as const,
    },
    {
      eyebrow: "Heritage",
      title: "Six decades of building Venezuela's heavy industry.",
      titleAs: "h2",
      variant: "light" as const,
    },
    {
      paragraphs: [
        "VIOF grows out of a family industrial group that has worked in **Venezuela** for more than **sixty years**.",
        "Its companies fabricated steel structures for the **Guri**, **Caruachi** and **Tocoma** hydroelectric dams, bridges over the **Orinoco**, offshore platforms and pressure vessels for the country's major refineries.",
        "That history is why we know the assets, the people who run them and what it takes to bring them back.",
      ],
      variant: "navy" as const,
    },
    {
      eyebrow: "Governance",
      title: "How decisions get made.",
      titleAs: "h2",
      paragraphs: [
        "No project advances without sign-off from specialized sanctions counsel. FCPA, KYC and AML procedures apply to every counterparty and intermediary, and we report on an audit-ready basis, with full transparency to investors on fees and asset-level performance.",
      ],
      variant: "muted",
    },
  ],
};
