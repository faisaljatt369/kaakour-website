// When the sales team takes site visits. Empty until Muhammad's team sends the real days and times;
// while `slots` is empty the Contact page books by phone instead of showing the form.
export const visitHours = {
  // Times offered each open day, as "HH:MM" in Lebanese time, between 07:00 and 20:00.
  slots: [] as string[],
  // Days with no visits: 0 is Sunday, 6 is Saturday.
  closedWeekdays: [] as number[],
  // How far ahead a visitor can book, starting tomorrow. The database allows at most 14.
  daysAhead: 14,
};
