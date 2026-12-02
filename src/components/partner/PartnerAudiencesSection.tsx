import type { PartnerAudience } from "@/content";
import type { Locale } from "@/content";
import { PartnerAudienceBlock } from "./PartnerAudienceBlock";

type Props = {
  audiences: PartnerAudience[];
  locale: Locale;
};

export function PartnerAudiencesSection({ audiences, locale }: Props) {
  return (
    <section className="bg-surface px-5 md:px-0">
      <div className="mx-auto max-w-[1200px]">
        {audiences.map((audience, index) => (
          <PartnerAudienceBlock
            key={audience.id}
            audience={audience}
            locale={locale}
            index={index}
            total={3}
          />
        ))}
      </div>
    </section>
  );
}
