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

## Architecture
- All app data goes through `src/lib/store.ts` (localStorage prototype store) — swap this layer for a backend without touching pages.
- Seating and duty rules live only in `src/lib/seating.ts` and `src/lib/duties.ts` — keep business rules out of route files.
- Route files export only `Route`; shared UI lives in `src/components/app/` — route-file exports break code splitting.
- Role layouts (`admin.tsx`, `faculty.tsx`, `student.tsx`) gate access client-side via `RoleLayout` — demo auth only.
