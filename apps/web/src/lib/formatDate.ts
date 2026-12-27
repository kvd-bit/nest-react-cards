// fixed locale and time zone keep the server and client markup identical
const formatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });

export const formatDate = (date: string) => formatter.format(new Date(date));
