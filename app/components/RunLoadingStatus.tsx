'use client';

import { useLocaleMessages } from './LocaleProvider';

export function RunLoadingStatus() {
  const { messages } = useLocaleMessages();

  return (
    <p role="status" aria-live="polite" className="mt-6 text-base leading-relaxed">
      {messages.runPage.loading}
    </p>
  );
}
