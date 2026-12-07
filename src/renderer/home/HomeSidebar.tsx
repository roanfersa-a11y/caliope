/** Persistent launcher navigation and shortcuts to the existing app workflows. */
import { Clapperboard, History, LayoutDashboard, MessageSquare, Video } from "lucide-react";
import type { UpdateStatus } from "../../shared/types";
import appLogo from "../assets/app.png";
import { HomeUpdateStatus } from "./HomeUpdateStatus";
import { NewProjectButton } from "./NewProjectButton";

const toolLinkClassName = "flex size-10 shrink-0 items-center justify-center gap-3 rounded-xl text-left text-xs font-medium text-neutral-400 transition hover:bg-white/[0.055] hover:text-white disabled:opacity-45 md:h-10 md:w-full xl:justify-start xl:px-3";

export function HomeSidebar(props: {
  disabled: boolean;
  onNewProject: () => void;
  onRecord: () => void;
  onOpenEditor: () => void;
  version: string;
  updateStatus: UpdateStatus | null;
  onInstallUpdate: () => void;
  onContact: () => void;
  onOpenChangelog: () => void;
}) {
  return (
    <aside className="flex min-h-0 min-w-0 items-center gap-2 overflow-x-auto rounded-2xl bg-[#1a1614] p-2 shadow-[0_18px_55px_rgb(0_0_0_/_0.2)] md:flex-col md:overflow-x-hidden xl:items-stretch xl:p-3">
      <div className="flex shrink-0 items-center gap-3 p-1 xl:px-2 xl:py-2">
        <img className="size-9 rounded-xl object-contain shadow-[0_6px_20px_rgb(0_0_0_/_0.24)]" src={appLogo} alt="" />
        <span className="hidden min-w-0 xl:block">
          <strong className="block truncate text-sm font-semibold tracking-[-0.02em] text-white">Calíope</strong>
          <span className="mt-0.5 block text-[0.62rem] text-neutral-600">Screen studio</span>
        </span>
      </div>

      <NewProjectButton disabled={props.disabled} onClick={props.onNewProject} />

      <nav className="hidden gap-1 md:mt-4 md:grid md:w-full" aria-label="Primary navigation">
        <button className={`${toolLinkClassName} bg-white/[0.075] text-white`} type="button" title="Dashboard"><LayoutDashboard size={17} /> <span className="hidden xl:inline">Dashboard</span></button>
      </nav>

      <div className="hidden px-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-neutral-700 xl:mt-6 xl:block">Create</div>
      <nav className="flex gap-1 md:mt-2 md:grid md:w-full" aria-label="Creation tools">
        <button className={toolLinkClassName} title="Record" type="button" disabled={props.disabled} onClick={props.onRecord}><Video size={17} /> <span className="hidden xl:inline">Record video</span></button>
        <button className={toolLinkClassName} title="Video Editor" type="button" disabled={props.disabled} onClick={props.onOpenEditor}><Clapperboard size={17} /> <span className="hidden xl:inline">Video editor</span></button>
      </nav>

      <div className="hidden px-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-neutral-700 xl:mt-5 xl:block">Library</div>
      <nav className="hidden gap-1 md:mt-2 md:grid md:w-full" aria-label="Library tools">
        <button className={toolLinkClassName} title="Changelog" type="button" onClick={props.onOpenChangelog}><History size={17} /> <span className="hidden xl:inline">What’s new</span></button>
      </nav>

      <div className="ml-auto shrink-0 md:mt-auto md:ml-0 md:w-full md:pt-4 xl:pt-6">
        <div className="hidden xl:block"><HomeUpdateStatus status={props.updateStatus} onInstall={props.onInstallUpdate} /></div>
        <div className="flex gap-1 md:grid md:grid-cols-1 md:gap-1.5 xl:grid-cols-[1fr_auto]">
          <div className="hidden min-h-10 items-center rounded-xl bg-white/[0.035] px-3 text-[0.65rem] font-semibold text-neutral-500 xl:flex" title={`Calíope ${props.version}`}>Version {props.version}</div>
          <button className="grid size-10 place-items-center rounded-xl bg-white/[0.04] text-neutral-500 transition hover:bg-amber-400/15 hover:text-amber-200" type="button" title="Report an issue" aria-label="Report an issue" onClick={props.onContact}>
            <MessageSquare size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
