const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DMY_SLASH_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

const padTwoDigits = (value: number): string => String(value).padStart(2, '0');

export const formatDateToIso = (date: Date): string => {
  return `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`;
};

export const formatDateTimeToSql = (date: Date): string => {
  return `${formatDateToIso(date)} ${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}:${padTwoDigits(date.getSeconds())}`;
};

export const formatTimeHm = (date: Date): string => {
  return `${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;
};

export const isValidIsoDate = (value: string): boolean => {
  const match = ISO_DATE_PATTERN.exec(value.trim());
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
};

export const normalizeToIsoDate = (value: string): string | null => {
  const trimmed = value.trim();
  if (isValidIsoDate(trimmed)) {
    return trimmed;
  }

  const slashMatch = DMY_SLASH_PATTERN.exec(trimmed);
  if (slashMatch) {
    const converted = `${slashMatch[3]}-${slashMatch[2]}-${slashMatch[1]}`;
    return isValidIsoDate(converted) ? converted : null;
  }

  return null;
};

export const getDefaultTripDates = (durationDays: number = 7): {
  departureDate: string;
  returnDate: string;
} => {
  const today = new Date();
  const returnDay = new Date(today);
  returnDay.setDate(today.getDate() + durationDays);

  return {
    departureDate: formatDateToIso(today),
    returnDate: formatDateToIso(returnDay),
  };
};
