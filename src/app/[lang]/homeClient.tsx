"use client";

import {
  CodesandboxIcon,
  LaptopProgrammingIcon,
  NuclearPowerIcon,
  Settings01Icon,
  Vynil02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { HomeCard, type HomeCardProps } from "@mikebrucker/brucks/blucks";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { AlbumMarquee } from "@/components/modules/home/albumMarquee";
import type en from "@/i18n/locales/en.json";
import { useLanguageStore } from "@/stores/useLanguageStore";

type CardKey = Exclude<keyof typeof en.home.cards, "settings">;
type DashboardCard = {
  key: CardKey;
  path: string;
  icon: IconSvgElement;
  size: HomeCardProps["size"];
  className?: string;
};

type HomeClientProps = {
  albumArt: Array<string>;
};

const cards: Array<DashboardCard> = [
  {
    key: "music",
    path: "music",
    icon: Vynil02Icon,
    size: "hero",
    className: "sm:col-span-2 md:row-span-2",
  },
  {
    key: "playground",
    path: "playground",
    icon: CodesandboxIcon,
    size: "default",
    className: "sm:col-span-2",
  },
  {
    key: "about",
    path: "about",
    icon: LaptopProgrammingIcon,
    size: "compact",
    className: "sm:col-span-2",
  },
  {
    key: "projects",
    path: "projects",
    icon: NuclearPowerIcon,
    size: "default",
    className: "sm:col-span-2 md:col-span-4",
  },
];

function HomeClient({ albumArt }: HomeClientProps) {
  const { t } = useTranslation();
  const language = useLanguageStore((state) => state.language);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col grow gap-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((card) => (
          <HomeCard
            key={card.key}
            asChild
            title={t(($) => $.home.cards[card.key].title)}
            description={t(($) => $.home.cards[card.key].description)}
            icon={card.icon}
            size={card.size}
            className={card.className}
            media={
              card.key === "music" ? <AlbumMarquee art={albumArt} className="mt-auto pt-1" /> : null
            }
          >
            <Link href={`/${language}/${card.path}`} />
          </HomeCard>
        ))}
      </div>
      <div className="mt-auto flex justify-end">
        <HomeCard
          asChild
          title={t(($) => $.home.cards.settings.title)}
          icon={Settings01Icon}
          size="compact"
          className="w-fit"
        >
          <Link href={`/${language}/settings`} />
        </HomeCard>
      </div>
    </div>
  );
}

export { HomeClient };
