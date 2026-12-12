'use client';

import { useEffect, useMemo, useState } from 'react';
import posthog from 'posthog-js';
import { SignupForm } from './SignupForm';
import { TrackedLink } from './TrackedLink';
import {
  getSignupTrackingContext,
  readStoredSignupIdentity,
  type StoredSignupIdentity,
  writeStoredSignupIdentity,
} from './signupTracking';
import { useLocaleMessages } from './LocaleProvider';

type SignupGateProps = {
  source?: string;
  signupPhase?: string;
  intro?: string;
  submitLabel?: string;
  shop?: {
    href: string;
    label: string;
    cta: string;
  };
  gateCopy?: {
    title: string;
    subtitle?: string;
    body?: string;
    subnote: string;
  };
};

export function SignupGate({
  source,
  signupPhase,
  intro,
  submitLabel,
  shop,
  gateCopy,
}: SignupGateProps = {}) {
  const { messages: m, locale } = useLocaleMessages();
  const [storedIdentity, setStoredIdentity] = useState<StoredSignupIdentity | null | undefined>(
    undefined,
  );

  const context = useMemo(() => {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const base = getSignupTrackingContext(search, locale);
    return {
      ...base,
      ...(source ? { source } : {}),
      ...(signupPhase ? { signup_phase: signupPhase } : {}),
    };
  }, [locale, source, signupPhase]);

  useEffect(() => {
    void Promise.resolve().then(() => {
      setStoredIdentity(readStoredSignupIdentity());
    });
  }, []);

  useEffect(() => {
    if (!storedIdentity) return;

    const contextKey = `${context.source}::${context.signup_phase}::${context.language}`;
    const storedKey = `${storedIdentity.last_touchpoint}::${storedIdentity.signup_phase}::${storedIdentity.language}`;
    if (contextKey === storedKey) return;

    (async () => {
      try {
        const res = await fetch('/api/touchpoint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: storedIdentity.email,
            phone: storedIdentity.phone,
            source: context.source,
            signup_phase: context.signup_phase,
            language: context.language,
          }),
        });

        if (!res.ok) return;
        const data = await res.json().catch(() => ({} as Record<string, unknown>));
        const touchpoint =
          typeof data.touchpoint === 'object' && data.touchpoint !== null
            ? (data.touchpoint as Record<string, unknown>)
            : {};
        const lastTouchAt =
          typeof touchpoint.last_touch_at === 'string'
            ? touchpoint.last_touch_at
            : new Date().toISOString();

        const updatedIdentity: StoredSignupIdentity = {
          ...storedIdentity,
          last_touchpoint: context.source,
          signup_phase: context.signup_phase,
          language: context.language,
          last_touch_at: lastTouchAt,
        };

        writeStoredSignupIdentity(updatedIdentity);
        setStoredIdentity(updatedIdentity);
        posthog.capture('landing_return_touch', {
          source: context.source,
          signup_phase: context.signup_phase,
        });
      } catch {
        // Best-effort tracking should not break the returning-user experience.
      }
    })();
  }, [context.language, context.signup_phase, context.source, storedIdentity]);

  const gate = gateCopy ?? m.signupGate;

  if (storedIdentity === undefined) {
    return (
      <SignupForm
        source={source}
        signupPhase={signupPhase}
        successTitle={gateCopy?.title}
        successSubtitle={gateCopy?.subtitle}
        successNote={gateCopy?.subnote}
        intro={intro}
        submitLabel={submitLabel}
        shop={shop}
      />
    );
  }

  if (!storedIdentity) {
    return (
      <SignupForm
        source={source}
        signupPhase={signupPhase}
        successTitle={gateCopy?.title}
        successSubtitle={gateCopy?.subtitle}
        successNote={gateCopy?.subnote}
        intro={intro}
        submitLabel={submitLabel}
        shop={shop}
      />
    );
  }

  return (
    <div className="flex flex-col items-center text-center gap-5 py-8 w-full max-w-md">
      <p
        className="text-4xl uppercase tracking-wide"
        style={{ fontFamily: 'var(--font-display)', color: 'var(--accent)' }}
      >
        {gate.title}
      </p>
      {'subtitle' in gate && gate.subtitle ? (
        <p
          className="-mt-2 text-2xl uppercase tracking-wide"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--foreground)' }}
        >
          {gate.subtitle}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        {gate.body ? (
          <p className="text-sm leading-relaxed" style={{ color: 'var(--foreground)' }}>
            {gate.body}
          </p>
        ) : null}
        <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
          {gate.subnote}
        </p>
      </div>
      {shop ? (
        <TrackedLink
          href={shop.href}
          eventName="cta_shop_clicked"
          eventProperties={{ cta_location: 'signup_returning' }}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-accent inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3.5 text-sm font-semibold uppercase tracking-wide"
        >
          {shop.cta}
          <span>→</span>
        </TrackedLink>
      ) : null}
      {/* <a
        href="https://www.instagram.com/sisepuede1.0/"
        target="_blank"
        rel="noopener noreferrer"
        className="btn-accent inline-flex items-center justify-center gap-2 rounded-lg px-8 py-3.5 text-sm font-semibold uppercase tracking-wide"
      >
        {m.signupGate.followInstagram}
        <span>→</span>
      </a> */}
    </div>
  );
}
