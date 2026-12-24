/* Holiday looks for the site. Each one turns itself on and off by the date in
   Lagos, so nothing needs to be changed or rebuilt when a holiday comes round.
   Fixed holidays repeat every year. Easter and the two Eids move, so their
   dates are listed per year (Eid dates follow the moon, so each window starts
   a day early and runs two days past the expected day). Add new years here. */

export type HolidayId = 'xmas' | 'easter' | 'fitr' | 'adha' | 'indep';

export const greetings: Record<HolidayId, string> = {
  xmas: 'Merry Christmas and a happy New Year',
  easter: 'Happy Easter',
  fitr: 'Eid Mubarak, happy Eid al-Fitr',
  adha: 'Eid Mubarak, happy Eid al-Adha',
  indep: 'Happy Independence Day',
};

/* Every year, as month-day ranges (inclusive). Christmas runs over New Year. */
export const yearly: { id: HolidayId; from: string; to: string }[] = [
  { id: 'xmas', from: '12-01', to: '12-31' },
  { id: 'xmas', from: '01-01', to: '01-03' },
  { id: 'indep', from: '10-01', to: '10-01' },
];

/* Moving holidays, as full date ranges (inclusive). */
export const dated: { id: HolidayId; from: string; to: string }[] = [
  // Easter: Good Friday to Easter Monday.
  { id: 'easter', from: '2027-03-26', to: '2027-03-29' },
  { id: 'easter', from: '2028-04-14', to: '2028-04-17' },
  { id: 'easter', from: '2029-03-30', to: '2029-04-02' },
  { id: 'easter', from: '2030-04-19', to: '2030-04-22' },
  { id: 'easter', from: '2031-04-11', to: '2031-04-14' },
  // Eid al-Fitr.
  { id: 'fitr', from: '2027-03-08', to: '2027-03-12' },
  { id: 'fitr', from: '2028-02-25', to: '2028-02-29' },
  { id: 'fitr', from: '2029-02-13', to: '2029-02-17' },
  { id: 'fitr', from: '2030-02-03', to: '2030-02-07' },
  { id: 'fitr', from: '2031-01-23', to: '2031-01-27' },
  // Eid al-Adha.
  { id: 'adha', from: '2027-05-15', to: '2027-05-19' },
  { id: 'adha', from: '2028-05-04', to: '2028-05-08' },
  { id: 'adha', from: '2029-04-23', to: '2029-04-27' },
  { id: 'adha', from: '2030-04-12', to: '2030-04-16' },
  { id: 'adha', from: '2031-04-01', to: '2031-04-05' },
];

/* The holiday for a date given as YYYY-MM-DD, or null. */
export function holidayOn(ymd: string): HolidayId | null {
  for (const d of dated) if (ymd >= d.from && ymd <= d.to) return d.id;
  const md = ymd.slice(5);
  for (const y of yearly) if (md >= y.from && md <= y.to) return y.id;
  return null;
}
