import { LanguageToggle } from '@/app/components/LanguageToggle';
import { RunEventImage } from '@/app/components/RunEventImage';
import { RunLoadingStatus } from '@/app/components/RunLoadingStatus';
import { TrackedLink } from '@/app/components/TrackedLink';
import { getMessages } from '@/lib/i18n/messages';
import {
  eventWhen,
  googleCalendarUrl,
  httpUrl,
  type RunEvent,
  type RunEventsPayload,
} from '@/lib/run-events';

const INSTAGRAM_URL = 'https://www.instagram.com/sisepuede1.0';

const DISPLAY_FONT = 'var(--font-run-display), "Arial Black", Arial, sans-serif';
const LABEL_FONT = 'var(--font-run-label), Arial, sans-serif';

const labelStyle = {
  fontFamily: LABEL_FONT,
  fontWeight: 700,
  letterSpacing: '2px',
} as const;

const headlineStyle = {
  fontFamily: DISPLAY_FONT,
  fontStyle: 'italic' as const,
  letterSpacing: '-0.03em',
};

function TricolorBar() {
  return (
    <div
      aria-hidden="true"
      className="h-2 w-full"
      style={{
        background:
          'linear-gradient(90deg, var(--mx-green) 0 33.333%, var(--mx-white) 33.333% 66.666%, var(--mx-red) 66.666% 100%)',
      }}
    />
  );
}

function RunChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="mx-auto flex w-full max-w-[680px] items-center justify-center px-5 py-5">
        <LanguageToggle />
      </nav>
      <main className="flex-1">{children}</main>
      <div>
        <TricolorBar />
        <footer className="px-6 py-6 text-center text-xs" style={{ color: 'var(--muted)' }}>
          © 2026 Si Se Puede
        </footer>
      </div>
    </>
  );
}

function Hero({ image, children }: { image?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section style={{ background: 'var(--mx-green)', color: 'var(--mx-white)' }}>
      <TricolorBar />
      <div className="mx-auto w-full max-w-[680px] px-5 pb-10 pt-6 sm:px-6">
        {image}
        {children}
      </div>
    </section>
  );
}

function Content({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto w-full max-w-[680px] px-5 py-8 sm:px-6">{children}</div>;
}

const buttonClass =
  'inline-flex w-full items-center justify-center px-6 py-4 text-center text-sm uppercase no-underline transition-opacity hover:opacity-90';

function PrimaryButton({
  href,
  children,
  eventName,
  eventProperties,
}: {
  href: string;
  children: React.ReactNode;
  eventName: string;
  eventProperties?: Record<string, unknown>;
}) {
  return (
    <TrackedLink
      href={href}
      eventName={eventName}
      eventProperties={eventProperties}
      className={buttonClass}
      style={{
        ...labelStyle,
        background: 'var(--foreground)',
        color: 'var(--mx-white)',
        border: '2px solid var(--foreground)',
        borderRadius: 0,
        textDecoration: 'none',
      }}
    >
      {children}
    </TrackedLink>
  );
}

function OutlineButton({
  href,
  children,
  eventName,
  eventProperties,
}: {
  href: string;
  children: React.ReactNode;
  eventName: string;
  eventProperties?: Record<string, unknown>;
}) {
  return (
    <TrackedLink
      href={href}
      eventName={eventName}
      eventProperties={eventProperties}
      target="_blank"
      rel="noopener noreferrer"
      className={`${buttonClass} normal-case`}
      style={{
        ...labelStyle,
        background: 'transparent',
        color: 'var(--foreground)',
        border: '2px solid var(--foreground)',
        borderRadius: 0,
        textDecoration: 'none',
        textTransform: 'none',
      }}
    >
      {children}
    </TrackedLink>
  );
}

function MoreRun({ event, index }: { event: RunEvent; index: number }) {
  const href = httpUrl(event.signup_url);
  const body = (
    <>
      {event.image_url ? <RunEventImage src={event.image_url} alt="" variant="thumb" /> : null}
      <span className="min-w-0">
        <span className="block text-sm uppercase" style={labelStyle}>
          {event.name}
        </span>
        {event.date_short ? (
          <span className="mt-1 block text-sm" style={{ color: 'var(--muted)' }}>
            {event.date_short}
          </span>
        ) : null}
        {event.location ? (
          <span className="block text-sm" style={{ color: 'var(--muted)' }}>
            {event.location}
          </span>
        ) : null}
      </span>
    </>
  );

  const className = 'flex items-center gap-3 py-3 no-underline';
  const style = {
    color: 'var(--foreground)',
    borderBottom: '2px solid var(--foreground)',
    textDecoration: 'none',
  } as const;

  if (!href) {
    return (
      <li key={`${event.start_iso}-${event.name}-${index}`}>
        <div className={className} style={style}>
          {body}
        </div>
      </li>
    );
  }

  return (
    <li key={`${event.start_iso}-${event.name}-${index}`}>
      <TrackedLink
        href={href}
        eventName="cta_run_signup_clicked"
        eventProperties={{ cta_location: 'run_more', event_name: event.name }}
        className={className}
        style={style}
      >
        {body}
      </TrackedLink>
    </li>
  );
}

export function RunLoading() {
  return (
    <RunChrome>
      <Hero
        image={
          <div
            className="mb-6 h-48 w-full animate-pulse"
            style={{ background: 'rgba(255,255,255,0.18)' }}
          />
        }
      >
        <div className="h-3 w-24 animate-pulse" style={{ background: 'rgba(255,255,255,0.4)' }} />
        <div className="mt-4 h-12 w-4/5 animate-pulse" style={{ background: 'rgba(255,255,255,0.35)' }} />
        <div className="mt-4 h-4 w-2/3 animate-pulse" style={{ background: 'rgba(255,255,255,0.28)' }} />
        <RunLoadingStatus />
      </Hero>
      <Content>
        <div className="h-4 w-full animate-pulse" style={{ background: 'var(--border)' }} />
        <div className="mt-3 h-12 w-full animate-pulse" style={{ background: 'var(--border)' }} />
      </Content>
    </RunChrome>
  );
}

export function RunEventView({ locale, data }: { locale: string; data: RunEventsPayload }) {
  const m = getMessages(locale).runPage;
  const event = data.nextEvent;
  const imageUrl = event?.image_url ?? '';
  const imageAlt = event?.name || m.imageAltFallback;

  if (!data.hasEvent || !event) {
    return (
      <RunChrome>
        <Hero
          image={
            imageUrl ? <RunEventImage src={imageUrl} alt={imageAlt} variant="hero" /> : null
          }
        >
          <h1
            className="text-[2.15rem] uppercase leading-[0.92] sm:text-5xl"
            style={headlineStyle}
          >
            {m.emptyHeadline}
          </h1>
        </Hero>
        <Content>
          <p className="text-base leading-relaxed">
            {m.emptyFollowBefore}
            <TrackedLink
              href={INSTAGRAM_URL}
              eventName="cta_instagram_clicked"
              eventProperties={{ cta_location: 'run_empty' }}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
              style={{ color: 'var(--foreground)' }}
            >
              {m.instagramHandle}
            </TrackedLink>
            {m.emptyFollowAfter}
          </p>
        </Content>
      </RunChrome>
    );
  }

  const when = eventWhen(event);
  const signupUrl = httpUrl(event.signup_url);
  const calendarUrl = googleCalendarUrl(event);

  return (
    <RunChrome>
      <Hero
        image={
          imageUrl ? <RunEventImage src={imageUrl} alt={event.name} variant="hero" /> : null
        }
      >
        <p className="text-xs uppercase" style={labelStyle}>
          {m.eyebrow}
        </p>
        <h1
          className="mt-3 text-[2.15rem] uppercase leading-[0.92] break-words sm:text-5xl"
          style={headlineStyle}
        >
          {event.name}
        </h1>
        {when || event.location ? (
          <div className="mt-4 flex flex-col gap-1 text-base leading-snug sm:text-lg">
            {when ? <p>{when}</p> : null}
            {event.location ? <p>{event.location}</p> : null}
          </div>
        ) : null}
      </Hero>
      <Content>
        {event.blurb ? (
          <p className="mb-6 whitespace-pre-wrap text-base leading-relaxed">{event.blurb}</p>
        ) : null}
        {signupUrl || calendarUrl ? (
          <div className="flex flex-col gap-3">
            {signupUrl ? (
              <PrimaryButton
                href={signupUrl}
                eventName="cta_run_signup_clicked"
                eventProperties={{ cta_location: 'run_hero', event_name: event.name }}
              >
                {m.saveSpot}
              </PrimaryButton>
            ) : null}
            {calendarUrl ? (
              <OutlineButton
                href={calendarUrl}
                eventName="cta_run_calendar_clicked"
                eventProperties={{ cta_location: 'run_hero', event_name: event.name }}
              >
                {m.addToCalendar}
              </OutlineButton>
            ) : null}
          </div>
        ) : null}
        {data.moreEvents.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-xs uppercase" style={labelStyle}>
              {m.moreRuns}
            </h2>
            <ul className="mt-2">
              {data.moreEvents.map((item, index) => (
                <MoreRun key={`${item.start_iso}-${item.name}-${index}`} event={item} index={index} />
              ))}
            </ul>
          </section>
        ) : null}
      </Content>
    </RunChrome>
  );
}
