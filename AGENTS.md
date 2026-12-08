<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep VPS deployment opt-in through vite.vps.config.ts; the managed preview must remain usable before cutover.
- Manual FileZilla releases use encrypted SFTP into a separate release directory and the existing Node build/activation flow; never serve source as static files or overwrite the active release, to preserve deep links and rollback.
- Application-owned browser and server adapters use the same external backend in preview and VPS; never edit generated integrations or fall back on failed writes, to prevent split content and identities.
- Add external schema changes as checked-in SQL under deploy/migrations and apply before dependent releases, because managed schema tools target a different database.
- Keep homepage-selection and kicker-validation rules in a shared news-rules module with tests, so editor and public behavior stay consistent.
- Keep article URL collision handling and mutation confirmation in the tested article-write module; never overwrite another article or report a zero-row write as success.
- Share photo fitting and metadata rendering across news cards; keep stable photo frames and avoid duplicating homepage credit markup.
- Derive latest-news rails from the shared published article query using tested news-rules; refresh visible article queries periodically so edits from either host converge.
- Bundle historical static asset bytes and resolve legacy read URLs through the shared media resolver without rewriting database records; new newsroom uploads stay in external storage.
- Use the native Vite/TanStack/Nitro stack only in vite.vps.config.ts, reading explicit environment configuration and rejecting backend mismatches; keep the managed preview stack separate.
- Refresh YouTube through a standalone scheduled script into durable JSON in external storage; visitor requests must never call the YouTube API.
- Reporter access is enforced by database policies (user_roles 'reporter' + staff_permissions via reporter_can); the reporter panel only hides controls, so never rely on UI alone.
- Small site-wide switches (registration, retention, home layout/menus) live as JSON/text in dedicated site_settings rows' footer_text, avoiding schema changes for settings.
- Admin English view is a display-only translation of known Hindi labels (src/lib/admin-i18n.ts) scoped to the admin root; add new admin labels to that dictionary instead of duplicating components.
- Article body markup is limited to **bold** and photo-only paragraphs ![caption](url), parsed in src/lib/rich-body.ts, so existing plain bodies keep rendering unchanged.
- Password changes for other accounts go only through the admin-checked admin_set_password database function; there is no self-service reset.
- POC releases build only with JHB_BACKEND_TARGET=poc against the self-hosted backend (deploy/backend-target.ts) and deploy only via deploy-poc.yml to /srv/jhb-poc, service jhb-poc, /etc/jhb-poc/site.env and POC_* secrets; never share production paths, service, secrets or data, so POC work cannot reach production.
