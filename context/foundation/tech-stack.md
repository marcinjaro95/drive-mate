---
starter_id: angular
package_manager: npm
project_name: drive-mate
hints:
  language_family: js
  team_size: solo
  deployment_target: cloudflare-workers-static-assets
  ci_provider: github-actions
  ci_default_flow: auto-deploy-on-merge
  bootstrapper_confidence: verified
  path_taken: custom
  quality_override: false
  self_check_answers:
    typed: true
    from_official_starter: true
    conventions: true
    docs_current: true
    can_judge_agent: true
  has_auth: true
  has_payments: false
  has_realtime: false
  has_ai: true
  has_background_jobs: false
---

## Why this stack

Ścieżka niestandardowa. Użytkownik wskazał początkowo Angular + Supabase + Cloudflare + Spring Boot; Spring Boot odrzucono po ujawnieniu tarcia związanego z podzielonym runtime przy profilu 3-tygodniowego projektu solo, po godzinach. Angular zalicza wszystkie cztery bramki jakości przyjazne agentom (typowany, oparty na konwencjach, popularny w danych treningowych JS, dobrze udokumentowany), a self-check wypadł czysto na wszystkich pięciu punktach. Supabase dostarcza PostgreSQL + auth (e-mail+hasło i OAuth) + Row Level Security, pokrywając bezpośrednio guardrail izolacji danych z PRD. SPA Angulara jest serwowane przez Cloudflare Workers Static Assets (binding `[assets]` w `wrangler.toml`); ten sam Worker obsługuje `POST /api/ai` (streamujący proxy OpenRouter) i `POST /api/vin` (wyszukiwanie VIN AutoRef EU → fallback NHTSA). To wzorzec Workers Static Assets, nie Cloudflare Pages — pojedyncze `npx wrangler deploy` wdraża atomowo zarówno SPA, jak i trasy API. CI działa na GitHub Actions; auto-deploy-on-merge jest zaplanowany, ale jeszcze niepodłączony.

## Forward: v2 architecture notes (2026-12-18)

Techniczna inicjatywa zgłoszona przy rozbudowie zakresu o funkcje v2 — nie jest wymaganiem produktowym (nie trafia do `prd.md`), ale wpływa na to, jak nowe slice'y z roadmapy będą implementowane.

- **Wersja Angulara:** projekt jest już na `^21.0.0` (najnowsza w momencie rozbudowy) — ten element jest spełniony, nie wymaga osobnej migracji.
- **Migracja z pobierania danych opartego na Promise do sygnałowego `resource()`/`rxResource`/`httpResource`:** obecny kod (`VehicleService`, `ServiceRecordService`, `AiScheduleService`) zwraca Promise'y i nie korzysta jeszcze z `resource()`. Rekomendacja: nie robić jednorazowego, horyzontalnego przepisania całej warstwy danych jako osobnego fundamentu — zamiast tego każdy nowy slice z v2 (FR-010 do FR-015), który dotyka pobierania danych, wdraża je od razu przez sygnałowe API `resource()`, a istniejące serwisy migrowane są przyrostowo, gdy są i tak modyfikowane przy okazji nowej funkcji. To podejście progresywnego ujawniania technicznych elementów, zgodne z konwencją `/10x-roadmap` (Foundations nie powinny z góry przebudowywać całej warstwy).
- Wpływ na `lessons.md`: jeśli migracja do `resource()` zmieni kontrakt błędów serwisów (np. `resource()` eksponuje błąd przez `.error()` zamiast rzuconego wyjątku), zasada "Two error contracts in core services" musi zostać jawnie zaktualizowana — nie wprowadzać trzeciego, nieudokumentowanego wzorca.
