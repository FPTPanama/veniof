import {
  getPage,
  getTeam,
  type Locale,
  type PageKey,
} from "@/content";
import { Section } from "./Section";
import { CtaBanner } from "./CtaBanner";
import { TeamMemberCard } from "./TeamMemberCard";
import { HomePage } from "./home";
import { PartnerPage } from "./partner";
import { WhoWeAreSlides } from "./home/WhoWeAreSlides";
import { ProjectsOriginationSection } from "./projects/ProjectsOriginationSection";
import { StrategyHeroSection } from "./strategy/StrategyHeroSection";
import { StrategyMethodSection } from "./strategy/StrategyMethodSection";
import { StrategySectorsSection } from "./strategy/StrategySectorsSection";

type Props = {
  locale: Locale;
  pageKey: PageKey;
};

export function PageSections({ locale, pageKey }: Props) {
  if (pageKey === "home") {
    return <HomePage locale={locale} />;
  }

  if (pageKey === "partner") {
    return <PartnerPage locale={locale} />;
  }

  const page = getPage(locale, pageKey);
  const team = pageKey === "team" ? getTeam(locale) : [];
  const isStrategy = pageKey === "strategy";
  const isProjects = pageKey === "projects";

  return (
    <>
      {page.sections.map((section, index) => {
        if (isProjects && index === 0) {
          return (
            <Section
              key={`${section.title}-${index}`}
              section={section}
              locale={locale}
              animateIntro
              heroBottomSrc="/shared/venezuela_norte.svg"
              shellClassName="box-border flex h-[calc(100dvh-var(--site-header-height,6.5rem))] flex-col justify-center !px-5 !py-0 sm:!px-5 md:!px-0"
              contentClassName="flex w-full flex-col justify-center"
            />
          );
        }

        if (isProjects && index === 1) {
          return (
            <Section
              key={`${section.title}-${index}`}
              section={section}
              locale={locale}
            />
          );
        }

        if (
          isProjects &&
          section.eyebrow &&
          section.title &&
          !(section.paragraphs?.length) &&
          !(section.cards?.length)
        ) {
          return (
            <ProjectsOriginationSection
              key={`projects-origin-${index}`}
              section={section}
            />
          );
        }

        if (
          isProjects &&
          !section.title &&
          !section.eyebrow &&
          (section.cards?.length ?? 0) >= 2
        ) {
          return (
            <section
              key={`projects-slides-${index}`}
              className="overflow-x-clip bg-surface px-5 py-14 sm:px-6 sm:py-20 md:px-14 md:py-24"
            >
              <WhoWeAreSlides cards={section.cards!} />
            </section>
          );
        }

        if (isStrategy && index === 0) {
          return (
            <StrategyHeroSection
              key={`${section.title}-${index}`}
              section={section}
              locale={locale}
            />
          );
        }

        if (isStrategy && index === 2) {
          return (
            <StrategyMethodSection
              key={`${section.title}-${index}`}
              section={section}
            />
          );
        }

        if (isStrategy && index === 3) {
          return (
            <StrategySectorsSection
              key={`${section.title}-${index}`}
              section={section}
            />
          );
        }

        return (
          <div key={`${section.title}-${index}`}>
            <Section section={section} locale={locale} />
            {pageKey === "team" && index === 0 && team.length > 0 ? (
              <section className="bg-surface px-6 md:px-14">
                <div className="mx-auto max-w-[1200px]">
                  {team.map((member) => (
                    <TeamMemberCard key={member.slug} member={member} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        );
      })}
      <CtaBanner locale={locale} />
    </>
  );
}
