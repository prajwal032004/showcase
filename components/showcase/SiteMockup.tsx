import Image from "next/image";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** A project's real desktop screenshot in a quiet browser frame. Container-query units keep it crisp at any size. */
export function DesktopMockup({ project, className, second, chrome = true, sizes = "(min-width: 1024px) 60vw, 100vw" }: { project: Project; /** another screen of the site, shown while an ancestor `group/work` has data-view="2" */ second?: string; className?: string; chrome?: boolean; sizes?: string }) {
  return (
    <div
      className={cn("@container relative overflow-hidden rounded-2xl bg-paper shadow-[0_30px_80px_-30px_rgba(22,22,22,.45)] ring-1 ring-ink/[0.06]", className)}
      data-ctx-image
      role="img"
      aria-label={`${project.title} website on desktop`}
    >
      {chrome && (
        <div className="flex h-[4.2cqw] min-h-5 items-center gap-[0.8cqw] border-b border-ink/[0.06] bg-paper px-[1.6cqw]">
          <span className="size-[1cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#ff6159]/70" />
          <span className="size-[1cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#ffbd2e]/70" />
          <span className="size-[1cqw] min-h-1.5 min-w-1.5 rounded-full bg-[#28c941]/70" />
          <span className="mx-auto h-[2.2cqw] min-h-3 w-2/5 rounded-full bg-ink/[0.05] text-center font-mono text-[1.3cqw] leading-[2.2cqw] text-ink/45">
            {new URL(project.liveUrl).hostname.replace(/^www\./, "")}
          </span>
        </div>
      )}
      <div className="relative aspect-[16/10] w-full" style={{ background: project.theme.bg }}>
        <Image src={project.media.desktop} alt="" fill sizes={sizes} className="object-cover object-top" />
        {second && (
          <Image
            src={second}
            alt=""
            fill
            sizes={sizes}
            className="hidden translate-y-[2%] object-cover object-top opacity-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-out-expo)] group-data-[view=2]/work:translate-y-0 group-data-[view=2]/work:opacity-100 lg:block"
          />
        )}
      </div>
    </div>
  );
}

export function MobileMockup({ project, className }: { project: Project; className?: string }) {
  return (
    <div className={cn("@container", className)} data-ctx-image role="img" aria-label={`${project.title} website on a phone`}>
      <div className="relative overflow-hidden rounded-[14cqw] bg-ink p-[3.5cqw] shadow-[0_30px_60px_-20px_rgba(22,22,22,.55)]">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[11cqw]" style={{ background: project.theme.bg }}>
          <span className="absolute left-1/2 top-[2.5cqw] z-10 h-[5cqw] w-[30cqw] -translate-x-1/2 rounded-full bg-ink" />
          <Image src={project.media.mobile} alt="" fill sizes="260px" className="object-cover" />
        </div>
      </div>
    </div>
  );
}
