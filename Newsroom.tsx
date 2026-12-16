import React, { useEffect, useState } from 'react';
import { createClient, type Session } from '@supabase/supabase-js';
import { ChevronDown } from 'lucide-react';
import App from './App';
import GoogleConnections from './GoogleConnections';
import ThemeToggle from './ThemeToggle';
import { assembleLiveEdition, loadLiveSources, type Feed } from './liveEdition';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const supabase = url && key ? createClient(url, key, {
  auth: { flowType: 'pkce' },
}) : null;

function AccountLayout({ children }: React.PropsWithChildren) {
  return <main className="mp-entry">
    <aside className="mp-entry-sidebar" aria-label="My Ledger account">
      <div className="mp-entry-brand">
        <div className="mp-wordmark"><span aria-hidden="true">L</span> My Ledger</div>
        <ThemeToggle />
      </div>
      {children}
    </aside>
    <section className="mp-entry-cover" aria-label="About My Ledger">
      <div className="mp-entry-paper">
        <div className="mp-paper-masthead">My Ledger</div>
        <h2>A newspaper of your own</h2>
        <p>Shape the front page, save your editions, and print them when you’re ready.</p>
      </div>
    </section>
  </main>;
}

export default function Newsroom() {
  const [session, setSession] = useState<Session | null | undefined>();
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase && !url && !key && import.meta.env.VITE_PRIVATE_NEWSROOM !== 'true') return <App />;
  if (!supabase) return <AccountLayout>Finish configuring the private newsroom.</AccountLayout>;
  if (session === undefined) return <AccountLayout>Opening your newsroom…</AccountLayout>;
  if (!session) {
    return <AccountLayout>
      <h1 className="mp-login-heading">Sign in</h1>
      <p className="mb-5 text-sm text-stone-600">Use the Google account on your invitation.</p>
      <button className="mp-button w-full" disabled={signingIn} onClick={async () => {
        setSigningIn(true);
        setError('');
        try {
          const result = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.origin + '/' },
          });
          if (result.error) throw result.error;
        } catch {
          setError('Could not open Google sign-in. Try again.');
          setSigningIn(false);
        }
      }}>{signingIn ? 'Opening Google…' : 'Sign in with Google'}</button>
      {error && <p role="alert" className="mt-4">{error}</p>}
    </AccountLayout>;
  }
  return <PrivateNewsroom key={session.user.id} session={session} />;
}

function PrivateNewsroom({ session }: { session: Session }) {
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [archive, setArchive] = useState<{ id: string; created_at: string; title: string }[]>([]);
  const [selected, setSelected] = useState<object | null>(null);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState('');

  async function reloadArchive() {
    const { data, error } = await supabase!.from('morning_press_editions')
      .select('id, created_at, title').order('created_at', { ascending: false }).limit(40);
    if (error) throw error;
    return data || [];
  }

  useEffect(() => {
    let current = true;
    async function load() {
      const access = await supabase!.rpc('morning_press_is_invited');
      if (access.error) throw access.error;
      if (!access.data) {
        if (current) setStatus('This Google account is not on the invite list.');
        return;
      }
      const results = await Promise.all([
        supabase!.from('morning_press_profiles').select('preferences').eq('user_id', session.user.id).maybeSingle(),
        reloadArchive(),
      ]);
      if (results[0].error) throw results[0].error;
      if (current) {
        setProfile(results[0].data?.preferences ?? {});
        setArchive(results[1]);
      }
    }
    load().catch(() => { if (current) setStatus('Your newsroom could not be loaded. Refresh to retry.'); });
    return () => { current = false; };
  }, [session.user.id]);

  const signOut = async () => {
    const result = await supabase!.auth.signOut({ scope: 'local' });
    if (result.error) setStatus('Could not sign out. Try again.');
  };
  if (!profile) return <AccountLayout>
    <p role="status">{status || 'Loading your private newsroom…'}</p>
    <button className="mt-4 underline" onClick={signOut}>Sign out</button>
  </AccountLayout>;

  const accountPanel = <section className="mp-account">
    <details>
    <summary className="mp-account-row">
      <span className="mp-account-avatar" aria-hidden="true">{(session.user.user_metadata?.full_name || session.user.email || 'R').charAt(0).toUpperCase()}</span>
      <span className="flex-1">Account &amp; saved editions</span>
      <ChevronDown size={15} aria-hidden="true" />
    </summary>
    <label className="mp-archive-label">Saved editions
      <select value="" className="mp-archive-select" disabled={!archive.length} onChange={async (event) => {
        const id = event.target.value;
        if (!id) return;
        const { data, error } = await supabase!.from('morning_press_editions').select('document').eq('id', id).single();
        if (error) { setStatus('Could not open that edition.'); return; }
        setSelected(data.document);
        setRevision(value => value + 1);
        setStatus('Saved edition opened.');
      }}>
        <option value="">{archive.length ? 'Open an edition' : 'No saved editions yet'}</option>
        {archive.map(item => <option value={item.id} key={item.id}>{new Date(item.created_at).toLocaleDateString()} · {item.title}</option>)}
      </select>
    </label>
    <div className="mp-account-session">
      <span className="min-w-0 truncate" title={session.user.email}>{session.user.email}</span>
      <button type="button" className="mp-account-signout" onClick={signOut}>Sign out</button>
    </div>
    </details>
    {status && <p className="mt-2 text-xs" role="status">{status}</p>}
  </section>;

  return <>
    <App key={revision}
      accountPanel={accountPanel}
      initialPreferences={{ readerName: session.user.user_metadata?.full_name || session.user.email || 'Reader', ...profile }}
      initialEdition={selected}
      renderGoogleConnections={(senders, setSenders) => <GoogleConnections token={session.access_token} senders={senders} setSenders={setSenders} />}
      onGenerateEdition={async (feeds: Feed[], senders: string, timezone: string) =>
        assembleLiveEdition(await loadLiveSources(session.access_token, key, feeds, senders), timezone)}
      onSaveProfile={async preferences => {
        const result = await supabase!.from('morning_press_profiles').upsert({
          user_id: session.user.id,
          display_name: String(preferences.readerName || '').slice(0, 120),
          preferences,
          updated_at: new Date().toISOString(),
        });
        if (result.error) throw result.error;
        setProfile(preferences);
      }}
      onSaveEdition={async (title, document) => {
        const result = await supabase!.from('morning_press_editions').insert({ title: title.slice(0, 200), document });
        if (result.error) throw result.error;
        setArchive(await reloadArchive());
      }}
    />
  </>;
}
