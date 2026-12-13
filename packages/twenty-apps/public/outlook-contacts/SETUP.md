# Outlook Contacts setup

The server admin does this once per Twenty server. Workspace members then only
connect their Microsoft account.

## Microsoft Entra app

1. In the [Microsoft Entra admin center](https://entra.microsoft.com), open
   **App registrations → New registration**.
2. Under **Supported account types**, pick **Accounts in any organizational
   directory and personal Microsoft accounts**, so personal Outlook.com
   accounts can connect too.
3. Add a **Web** redirect URI: `https://<your-twenty-host>/auth/apps/callback`.
4. Under **API permissions**, add the delegated Microsoft Graph permissions
   `Contacts.Read`, `offline_access`, `openid`, `profile` and `email`.
   None of them needs admin consent.
5. Under **Certificates & secrets**, create a client secret.

## Twenty server variables

Set these on the Outlook Contacts application registration under
**Settings → Applications**:

- `MICROSOFT_CLIENT_ID`: the **Application (client) ID** of the Entra app.
- `MICROSOFT_CLIENT_SECRET`: the client secret **Value**, not its ID.
