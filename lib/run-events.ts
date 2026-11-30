/**
 * Upcoming SISE runs, read from the client's Google Calendar via Apps Script.
 * Override the web app URL with RUN_EVENTS_URL. Preview states with RUN_EVENTS_MOCK
 * or ?mock=1 (event) and ?mock=0 (no event).
 */
export const RUN_EVENTS_URL =
  'https://script.google.com/macros/s/AKfycbyyQW5G1n3TYfPxFMvzId9iIwAPpMOac3-BtUZ6Cb1yoHol6fAa9w4qi7dpAy5QwplI/exec';

const INSTAGRAM_SIGNUP = 'https://www.instagram.com/sisepuede1.0';

export type RunEvent = {
  name: string;
  location: string;
  date_long: string;
  date_short: string;
  weekday: string;
  time: string;
  all_day: boolean;
  start_iso: string;
  signup_url: string;
  image_url: string;
  blurb: string;
};

export type RunEventsPayload = {
  hasEvent: boolean;
  nextEvent: RunEvent | null;
  moreEvents: RunEvent[];
};

const EMPTY_PAYLOAD: RunEventsPayload = {
  hasEvent: false,
  nextEvent: null,
  moreEvents: [],
};

const MOCK_EVENT_RESPONSE = {
  has_event: true,
  next_event: {
    name: 'Shakeout Run',
    location: 'Dallas, TX',
    date_long: 'Friday, December 12',
    date_short: 'Dec 12',
    weekday: 'Friday',
    time: '7:00 AM',
    all_day: false,
    start_iso: '2026-12-12T07:00:00-06:00',
    signup_url: 'https://example.com/sise-shakeout-signup',
    image_url: '/photoslandingpage/Emanuel_Flag.jpg',
    blurb: 'Easy shakeout miles before race week. All paces welcome.',
  },
  events: [
    {
      name: 'Shakeout Run',
      location: 'Dallas, TX',
      date_long: 'Friday, December 12',
      date_short: 'Dec 12',
      weekday: 'Friday',
      time: '7:00 AM',
      all_day: false,
      start_iso: '2026-12-12T07:00:00-06:00',
      signup_url: 'https://example.com/sise-shakeout-signup',
      image_url: '/photoslandingpage/Emanuel_Flag.jpg',
      blurb: 'Easy shakeout miles before race week. All paces welcome.',
    },
    {
      name: 'Sunday Long Run',
      location: 'White Rock Lake, Dallas, TX',
      date_long: 'Sunday, December 21',
      date_short: 'Dec 21',
      weekday: 'Sunday',
      time: '7:30 AM',
      all_day: false,
      start_iso: '2026-12-21T07:30:00-06:00',
      signup_url: 'https://example.com/sise-sunday-long-run',
      image_url: '/photoslandingpage/LaBandera-ATX.jpg',
      blurb: 'Easy miles around the lake.',
    },
  ],
  updated: '2026-11-29T19:00:00-06:00',
  error: null,
};

const MOCK_EMPTY_RESPONSE = {
  has_event: false,
  next_event: {
    name: '',
    location: '',
    date_long: '',
    date_short: '',
    weekday: '',
    time: '',
    all_day: false,
    start_iso: '',
    signup_url: INSTAGRAM_SIGNUP,
    image_url: '/photoslandingpage/LaBandera-ATX.jpg',
    blurb: '',
  },
  events: [],
  updated: '2026-11-29T19:00:00-06:00',
  error: null,
};

export function firstQuery(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function mockMode(value: string | undefined): 'event' | 'empty' | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'event' || normalized === 'true') return 'event';
  if (normalized === '0' || normalized === 'empty' || normalized === 'none' || normalized === 'false') {
    return 'empty';
  }
  return null;
}

export function resolveRunEventsMock(query: string | undefined): 'event' | 'empty' | null {
  return mockMode(query) ?? mockMode(process.env.RUN_EVENTS_MOCK);
}

function eventsEndpoint(): string {
  const fromEnv = process.env.RUN_EVENTS_URL?.trim();
  return fromEnv || RUN_EVENTS_URL;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * https(s) URLs, or a same-site path for mock photos.
 * Calendar descriptions wrap links in a Google redirect page, and Drive share
 * links are HTML too. Rewrite both to an address an img tag can render.
 */
export function usableImageUrl(value: string): string {
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  const http = httpUrl(value);
  if (!http) return '';
  const unwrapped = unwrapLinkedUrl(http);
  return googleDriveImageUrl(unwrapped) ?? unwrapped;
}

/** Google Calendar turns pasted links into https://www.google.com/url?q=... */
export function unwrapLinkedUrl(value: string): string {
  let current = value.trim();
  for (let i = 0; i < 5; i++) {
    let url: URL;
    try {
      url = new URL(current);
    } catch {
      return current;
    }
    const host = url.hostname.replace(/^www\./, '');
    let next: string | null = null;
    if (host === 'google.com' && url.pathname === '/url') {
      next = url.searchParams.get('q');
    } else if (host === 'eventbrite.com' && url.pathname === '/_next/image') {
      next = url.searchParams.get('url');
    } else if (host === 'img.evbuc.com') {
      let embedded = url.pathname.replace(/^\//, '');
      try {
        embedded = decodeURIComponent(embedded);
      } catch {
        embedded = '';
      }
      if (/^https?:\/\//i.test(embedded)) next = embedded + url.search;
    }
    if (!next || !/^https?:\/\//i.test(next) || next === current) return current;
    current = next;
  }
  return current;
}

function googleDriveImageUrl(value: string): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.hostname !== 'drive.google.com') return null;

  const fromPath = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const id = fromPath?.[1] ?? url.searchParams.get('id');
  if (!id) return null;
  return `https://lh3.googleusercontent.com/d/${id}`;
}

export function httpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString();
  } catch {
    return null;
  }
  return null;
}

function asEvent(value: unknown): RunEvent | null {
  if (!isRecord(value)) return null;
  return {
    name: asString(value.name),
    location: asString(value.location),
    date_long: asString(value.date_long),
    date_short: asString(value.date_short),
    weekday: asString(value.weekday),
    time: asString(value.time),
    all_day: value.all_day === true,
    start_iso: asString(value.start_iso),
    signup_url: unwrapLinkedUrl(asString(value.signup_url)),
    image_url: usableImageUrl(asString(value.image_url)),
    blurb: asString(value.blurb),
  };
}

export function normalizeRunEvents(value: unknown): RunEventsPayload {
  if (!isRecord(value)) return EMPTY_PAYLOAD;

  const events = Array.isArray(value.events)
    ? value.events.map(asEvent).filter((event): event is RunEvent => event !== null)
    : [];
  const nextEvent = asEvent(value.next_event) ?? events[0] ?? null;
  const calendarError = typeof value.error === 'string' && value.error ? value.error : null;

  if (calendarError) {
    console.error('[run] calendar error:', calendarError);
    return { hasEvent: false, nextEvent, moreEvents: [] };
  }

  if (value.has_event !== true || !nextEvent) {
    return { hasEvent: false, nextEvent, moreEvents: [] };
  }

  return {
    hasEvent: true,
    nextEvent,
    moreEvents: events.slice(1),
  };
}

export function signupUrlForRedirect(data: RunEventsPayload): string | null {
  if (!data.hasEvent || !data.nextEvent) return null;
  return httpUrl(data.nextEvent.signup_url);
}

function compactDate(iso: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return null;
  return `${match[1]}${match[2]}${match[3]}`;
}

function addOneUtcDay(yyyymmdd: string): string {
  const year = Number(yyyymmdd.slice(0, 4));
  const month = Number(yyyymmdd.slice(4, 6));
  const day = Number(yyyymmdd.slice(6, 8));
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + 1);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function toGoogleUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Google Calendar template URL. Timed events use a one-hour block because the
 * calendar feed has a start but no end. All-day events use the date only.
 */
export function googleCalendarUrl(event: RunEvent): string | null {
  if (!event.name || !event.start_iso) return null;

  let dates: string;
  const allDay = event.all_day || event.time === '';
  if (allDay) {
    const start = compactDate(event.start_iso);
    if (!start) return null;
    dates = `${start}/${addOneUtcDay(start)}`;
  } else {
    const start = new Date(event.start_iso);
    if (Number.isNaN(start.getTime())) return null;
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    dates = `${toGoogleUtc(start)}/${toGoogleUtc(end)}`;
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.name,
    dates,
  });
  if (event.location) params.set('location', event.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function eventWhen(event: RunEvent): string {
  if (event.date_long && event.time) return `${event.date_long} · ${event.time}`;
  return event.date_long || event.time;
}

export async function loadRunEvents(mockQuery: string | undefined): Promise<RunEventsPayload> {
  const mock = resolveRunEventsMock(mockQuery);
  if (mock === 'event') return normalizeRunEvents(MOCK_EVENT_RESPONSE);
  if (mock === 'empty') return normalizeRunEvents(MOCK_EMPTY_RESPONSE);

  try {
    const response = await fetch(eventsEndpoint(), {
      cache: 'no-store',
      redirect: 'follow',
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      console.error('[run] events request failed', response.status);
      return EMPTY_PAYLOAD;
    }
    const json: unknown = await response.json();
    return normalizeRunEvents(json);
  } catch (error) {
    console.error('[run] events request failed', error);
    return EMPTY_PAYLOAD;
  }
}
