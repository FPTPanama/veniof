import type { PageContent } from "../types";

export const page: PageContent = {
  metaTitle: "Equipo",
  metaDescription:
    "Ingenieros, operadores e inversionistas detrás de VIOF: experiencia industrial en Venezuela, EE. UU. y el Caribe.",
  sections: [
    {
      eyebrow: "Equipo",
      title: "Ingenieros,\noperadores e\ninversionistas.",
      titleAs: "h1",
      paragraphs: [
        "Los socios de VIOF combinan formación de posgrado y gobernanza estadounidenses con décadas de experiencia industrial directa en Venezuela, Estados Unidos y el Caribe.",
      ],
      variant: "navy" as const,
    },
    {
      eyebrow: "Trayectoria",
      title: "Seis décadas construyendo la industria pesada de Venezuela.",
      titleAs: "h2",
      variant: "light" as const,
    },
    {
      paragraphs: [
        "VIOF nace de un grupo industrial familiar que ha trabajado en **Venezuela** por más de **sesenta años**.",
        "Sus empresas fabricaron estructuras de acero para las centrales hidroeléctricas de **Guri**, **Caruachi** y **Tocoma**, puentes sobre el **Orinoco**, plataformas costa afuera y recipientes a presión para las principales refinerías del país.",
        "Por esa historia conocemos los activos, a la gente que los opera y lo que se requiere para recuperarlos.",
      ],
      variant: "navy" as const,
    },
    {
      eyebrow: "Gobernanza",
      title: "Cómo se toman las decisiones.",
      titleAs: "h2",
      paragraphs: [
        "Ningún proyecto avanza sin la aprobación de asesores especializados en sanciones. Los procedimientos FCPA, KYC y AML se aplican a cada contraparte e intermediario, y reportamos sobre una base auditable, con plena transparencia hacia los inversionistas sobre comisiones y desempeño de cada activo.",
      ],
      variant: "muted",
    },
  ],
};
