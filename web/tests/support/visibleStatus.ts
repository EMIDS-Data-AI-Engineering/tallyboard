import { screen } from "@testing-library/react";

/** Status regions a sighted user sees; the screen-reader-only announcers are left out. */
const visible = (regions: HTMLElement[]) => regions.filter((region) => !region.classList.contains("sr-only"));

export const visibleStatus = () => {
  const regions = visible(screen.getAllByRole("status"));
  if (regions.length !== 1) throw new Error(`Expected one visible status region, found ${regions.length}.`);
  return regions[0];
};

export const queryVisibleStatus = () => visible(screen.queryAllByRole("status"))[0] ?? null;

const isAnnouncer = (element: Element) => element.classList.contains("sr-only");

/** The box a sighted user sees around a notice message (the message's parent), not the announcer copy. */
export const visibleNoticeBox = (text: RegExp): HTMLElement => {
  const message = screen.getAllByText(text).find((element) => !isAnnouncer(element));
  if (!message?.parentElement) throw new Error(`No visible notice shows ${text}.`);
  return message.parentElement;
};

/** The screen-reader-only region that announces a message. */
export const announcerFor = (text: RegExp): HTMLElement => {
  const region = screen.getAllByText(text).find(isAnnouncer);
  if (!region) throw new Error(`No announcer says ${text}.`);
  return region;
};
