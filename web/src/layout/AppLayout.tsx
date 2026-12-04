import { Outlet } from "react-router-dom";
import { AnnouncerProvider } from "./Announcer";
import AppHeader from "./AppHeader";
import SkipLink, { MAIN_CONTENT_ID } from "./SkipLink";

export default function AppLayout() {
  return (
    <AnnouncerProvider>
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <AppHeader />
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col px-4 pt-8 sm:px-6">
        <main id={MAIN_CONTENT_ID} className="flex-1 outline-none" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
    </AnnouncerProvider>
  );
}
