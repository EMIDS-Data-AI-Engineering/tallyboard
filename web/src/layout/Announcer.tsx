import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import LiveRegion from "../screens/LiveRegion";

type Announce = (message: string) => void;

const AnnouncerContext = createContext<Announce | null>(null);

/**
 * Owns the one screen-reader-only polite region for the whole app. It lives in the layout, so it is
 * already in the page, empty, long before any screen announces into it across a route change.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  return (
    <AnnouncerContext.Provider value={setMessage}>
      <LiveRegion message={message} />
      {children}
    </AnnouncerContext.Provider>
  );
}

/**
 * Speaks the message through the app's persistent region. Without a provider (a notice rendered on
 * its own) it renders its own region instead, so the message is never silently dropped.
 */
export function Announce({ message }: { message: string | null }) {
  const announce = useContext(AnnouncerContext);
  useEffect(() => {
    if (!announce || !message) return;
    announce(message);
    return () => announce("");
  }, [announce, message]);
  return announce ? null : <LiveRegion message={message} />;
}
