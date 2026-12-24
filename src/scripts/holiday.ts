/* Marks the page with today's holiday (Lagos date) as data-holiday on <html>.
   CSS shows the logo touch and greeting; the home banner adds its effect.
   ?holiday=<id> (or ?holiday=none) previews a look on any day. */
import { holidayOn, greetings, type HolidayId } from '../data/holidays';

const lagosToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(),
  );

const asked = new URLSearchParams(location.search).get('holiday');
const id: HolidayId | null =
  asked === 'none' ? null : asked && asked in greetings ? (asked as HolidayId) : holidayOn(lagosToday());

if (id) document.documentElement.dataset.holiday = id;
