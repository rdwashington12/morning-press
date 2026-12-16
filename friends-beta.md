# Morning Press friends beta

The current React studio is a prototype. Google integration indicators, sample articles, and billing controls in the prototype simulate the experience.

## Accounts and storage

Use a dedicated Supabase project for Morning Press. Apply the migration under `supabase/migrations`. Add the initial group to `morning_press_private.invites` by email in the Supabase SQL editor. Enable Google sign-in for Supabase Auth. The private newsroom uses the signed-in account to load and save each reader's preferences and editions.

## Google Cloud

Create a Google Cloud project, enable Gmail API, Google Calendar API, and Google Tasks API, and configure the external consent screen. Use a Google OAuth web client. Add the Supabase Auth redirect shown in the Google provider settings for login, and register the exact Vercel callback used by the account connection flow. Add each participant to the Google consent screen's test users while the app is in Testing.

Keep login scope limited to identity. Request connection permissions only when the reader enables a corresponding section.

| Connection | Requested scope | Use in the paper |
| --- | --- | --- |
| Gmail | `https://www.googleapis.com/auth/gmail.readonly` | Fetch selected newsletter senders and recent messages |
| Calendar | `https://www.googleapis.com/auth/calendar.events.readonly` | Read events on the selected calendar for the issue date |
| Tasks | `https://www.googleapis.com/auth/tasks.readonly` | Read selected lists and open tasks |

The connection flow requests offline access and implements one-time server-side state, PKCE, encrypted refresh-token storage and token refresh. Disconnect removes the stored connection and its token from Morning Press. Readers can revoke the app grant in their Google Account settings.

In Google Testing, the extra data scopes typically make refresh tokens expire after seven days. Gmail read access is restricted. Review Google's verification requirements before expanding beyond the test group.

## Edition generation

Replace fixture controls with actual server connection status. Pull only the selected newsletter senders and a bounded calendar/tasks window. Use the existing Vercel feed, market, and weather adapters as the starting point. Show missing sources on the edition and save the rest. Keep the prototype's four-page print design. Leave billing out of the friends beta.

Verify using two invited accounts and an uninvited account. Confirm separate profiles, archives, and Google connections, plus refusal to read another account's data. Generate and print an issue from real data and verify reconnect and disconnect behavior.

## Deployment configuration

Set these values on the private beta deployment. Add its exact origin to the Supabase Auth redirect allowlist and use the same origin in `PUBLIC_ORIGIN`.

| Value | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser sign-in and owner-scoped database requests |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Server-side verification of a reader's session |
| `PUBLIC_ORIGIN` | Exact HTTPS origin for redirects |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google data connection OAuth web client |
| `GOOGLE_TOKEN_ENCRYPTION_KEY` | Server-only Fernet key |
| `DATABASE_URL` | Server-only Supabase pooler connection string with SSL |

Register `PUBLIC_ORIGIN/api/google` as the data connection redirect in Google Cloud. Use stable credentials and callback URLs before inviting the group. The Google Connections panel previews data with the reader's credentials. Feeding the preview data into a generated paper and replacing the simulated news, markets, and weather pipeline are separate implementation steps.
