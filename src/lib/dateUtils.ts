import { format, parseISO, differenceInMinutes, isBefore, isValid } from 'date-fns';

export const formatDate = (date: string | Date, pattern: string = 'PP p') => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, pattern) : 'Invalid Date';
};

export const getDurationMinutes = (startISO: string, endISO: string) => {
  return differenceInMinutes(parseISO(endISO), parseISO(startISO));
};

export const nowISO = () => new Date().toISOString();