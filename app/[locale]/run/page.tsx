import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { RunEventView } from '@/app/components/RunEventPage';
import { firstQuery, loadRunEvents, signupUrlForRedirect } from '@/lib/run-events';

type RunPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ go?: string | string[]; mock?: string | string[] }>;
};

export default async function RunPage({ params, searchParams }: RunPageProps) {
  await connection();
  const { locale } = await params;
  const query = await searchParams;
  const data = await loadRunEvents(firstQuery(query.mock));

  if (firstQuery(query.go) === '1') {
    const signupUrl = signupUrlForRedirect(data);
    if (signupUrl) redirect(signupUrl);
  }

  return <RunEventView locale={locale} data={data} />;
}
