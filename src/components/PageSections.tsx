import {
  getPage,
  getTeam,
  pagePath,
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
import { TeamGridSection } from "./team/TeamGridSection";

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
  const isTeam = pageKey === "team";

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
              shellClassName="box-border flex h-[calc(100dvh-var(--site-header-height,6.5rem))] flex-col !px-5 !py-4 sm:!px-5 sm:!py-0 sm:justify-center md:!px-0"
              contentClassName="flex h-full min-h-0 w-full flex-col max-md:justify-start sm:justify-center"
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

        if ((isStrategy || isTeam) && index === 0) {
          const teamHeroImages = isTeam
            ? team
                .filter((member) => Boolean(member.imageHeroSrc))
                .map((member) => ({
                  src: member.imageHeroSrc!,
                  frontSrc: member.imageFrontSrc,
                  alt: member.name,
                  role: member.role,
                  href: `${pagePath(locale, "team")}#${member.slug}`,
                }))
            : undefined;

          return (
            <div key={`${section.title}-${index}`}>
              <StrategyHeroSection
                section={section}
                locale={locale}
                backdropImages={teamHeroImages}
              />
              {isTeam && team.length > 0 ? (
                <section className="bg-surface px-5 md:px-0">
                  <div className="mx-auto max-w-[1200px]">
                    {team.map((member, memberIndex) => (
                      <TeamMemberCard
                        key={member.slug}
                        member={member}
                        index={memberIndex}
                        total={team.length}
                      />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          );
        }

        if (
          isTeam &&
          section.eyebrow &&
          section.title &&
          !(section.paragraphs?.length) &&
          !(section.cards?.length)
        ) {
          return (
            <ProjectsOriginationSection
              key={`team-break-${index}`}
              section={section}
            />
          );
        }

        if (isTeam && index >= 1) {
          return (
            <TeamGridSection
              key={`${section.title ?? "team-copy"}-${index}`}
              section={section}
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
          </div>
        );
      })}
      <CtaBanner locale={locale} />
    </>
  );
}
