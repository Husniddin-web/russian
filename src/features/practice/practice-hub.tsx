import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { PRACTICE_MODES } from "@/types/practice";
import { MODE_INFO } from "./modes";

export function PracticeHub() {
  return (
    <>
      <PageHeader title="Mashqlar" description="O'yinlar lug'atdagi so'zlardan avtomatik va tasodifiy tuziladi. Xato topilgan so'zlar takrorlashga qo'shiladi." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRACTICE_MODES.map((mode) => {
          const { title, description, icon: Icon } = MODE_INFO[mode];
          return (
            <Link key={mode} href={`/practice/${mode}`}>
              <Card className="flex h-full flex-col gap-3 p-5 transition-colors hover:border-border-strong">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h2 className="font-semibold">{title}</h2>
                  <p className="mt-1 text-sm text-muted">{description}</p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
