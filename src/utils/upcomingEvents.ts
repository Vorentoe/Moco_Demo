/** Montgomery County wall-clock time as YYYYMMDDTHHMMSS, the format events are stored in. */
function countyTimestamp(now: Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}${parts.month}${parts.day}T${parts.hour}${parts.minute}${parts.second}`;
}

/** False once an event has ended. An end time that can't be read keeps the event visible. */
export function isUpcomingEvent(event: { isoEnd: string }, now: Date = new Date()): boolean {
  const end = event.isoEnd.replace(/[-:]/g, '');
  if (!/^\d{8}T\d{4,6}/.test(end)) return true;
  return end.slice(0, 15).padEnd(15, '0') > countyTimestamp(now);
}
