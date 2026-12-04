# tuskersrfc

### Player seasons and gallery albums

- **Admin → Players:** choose the squad and Season / Year when saving a player. Existing untagged rosters are shown under 2025; new entries default to 2026. The public Players page filters by year and team. Seasons use the existing `team` field (`senior:2026`, `development:2026`, `touch:2026`), so no database migration is required.
- **Admin → Gallery Albums** (`/admin/gallery`): enter a new or existing album name and select multiple photos. Albums appear publicly once photos are saved. Select an album to rename it or remove individual photos. JPG, PNG, WebP and GIF are supported, up to 10 MB each.
- Album management is available to `admin@dubaituskers.com`. The API verifies the existing Supabase access token server-side; it never stores the admin password.

The album API source is `server/gallery/`, deployed to `/home/user/web/mobile.dubaituskers.com/public_html/api/gallery/` on `76.13.221.75`. Its private configuration and catalogue are in `/home/user/web/mobile.dubaituskers.com/private/gallery/`. Copy `server/gallery/config.example.php` there as `config.php` and supply the existing Supabase URL/public anon key when setting up a new server. Uploaded photos live in `api/gallery/uploads/`; back up that directory and the private catalogue together. Deploy code without replacing uploads or private data. The main Vercel website reads this API, and legacy Supabase gallery photos remain visible.

`npm test` checks season handling, album grouping/merging, preservation of legacy photos, supplied result-logo mappings and banner assets. `npm run build`, `npm run typecheck` and `npm run lint` remain the normal project checks.
