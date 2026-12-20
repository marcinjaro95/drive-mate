---
project: DriveMate
researched_at: 2026-05-23
last_updated: 2026-06-21
recommended_platform: Cloudflare Workers + Pages
actual_platform: Cloudflare Workers (Static Assets)
runner_up: Vercel
context_type: mvp
tech_stack:
  language: TypeScript
  framework: Angular 21 (static SPA)
  runtime: Browser + Cloudflare Workers (AI proxy + VIN proxy)
  database: Supabase (external, PostgreSQL + RLS)
  ai_gateway: OpenRouter (external)
  vin_api: AutoRef EU (primary), NHTSA (fallback)
---

## Recommendation

**Wdrożenie na Cloudflare Workers + Pages.**

SPA Angulara jest serwowane jako pliki statyczne z Cloudflare Pages (darmowe, nieograniczony transfer, automatyczny CDN). Proxy API OpenRouter — jedyny komponent po stronie serwera — działa jako Cloudflare Pages Function (Worker współumieszczony w tym samym projekcie Pages), dzięki czemu całe wdrożenie sprowadza się do jednej komendy `wrangler pages deploy`. Przy 10k–100k zapytań miesięcznie ten stack kosztuje 0 USD. Użytkownik ma już doświadczenie z Cloudflare, Wrangler CLI pokrywa pełny cykl operacyjny, a Cloudflare publikuje najbardziej kompletną dokumentację czytelną dla agentów spośród wszystkich ocenianych platform (`llms.txt`, adresy URL ograniczone do produktu, negocjacja treści markdown na każdej stronie). Wszystkie pięć kryteriów przyjazności dla agentów jest spełnionych.

### Actual Implementation (as of 2026-06-21)

Projekt używa **Workers Static Assets** zamiast Cloudflare Pages. `wrangler.toml` ustawia `main = "functions/worker.ts"` z bindingiem `[assets]` wskazującym na `dist/drive-mate/browser`. Worker (`functions/worker.ts`) serwuje SPA i obsługuje dwie trasy API: `POST /api/ai` (streamujący proxy OpenRouter) i `POST /api/vin` (AutoRef EU → fallback NHTSA). Komenda wdrożenia: `npx wrangler deploy`. Adres produkcyjny: `https://drive-mate.marcinjaro95.workers.dev`.

Kluczowe różnice względem rekomendacji Pages:

- Brak automatycznych adresów podglądowych per branch (funkcja wyłącznie Pages).
- SPA i proxy wdrażane są atomowo w jednej komendzie `wrangler deploy` (odpowiednik atomowego wdrożenia Pages Function).
- Rollback przez `wrangler rollback` (wersjonowanie Workers), nie przez dashboard Pages.
- Brak jeszcze kroku deploy w CI — trzeba dodać (patrz Getting Started).

Wrangler jest przypięty na `^4.94.0` w `devDependencies`.

---

## Platform Comparison

### Scoring Matrix

| Platform                       | CLI-first | Managed / Serverless | Agent-readable docs | Stable deploy API | MCP / Integration   | Total     |
| ------------------------------- | ---------- | ---------------------- | --------------------- | -------------------- | ---------------------- | ----------- |
| **Cloudflare Workers + Pages** | Pass       | Pass                    | Pass                   | Pass                   | Pass                     | **5 / 5** |
| Vercel                          | Pass       | Pass                    | Pass                   | Pass                   | Partial (beta)           | 4½ / 5     |
| Netlify                         | Partial    | Pass                    | Pass                   | Pass                   | Pass (GA)                | 4½ / 5     |
| Railway                         | Partial    | Partial                 | Pass                   | Pass                   | Partial (beta)           | 3½ / 5     |
| Render                          | Partial    | Pass                    | Partial                | Partial                | Pass (GA)                | 3½ / 5     |
| Fly.io                          | Pass       | Partial                 | Partial                | Pass                   | Fail (experimental)      | 3 / 5      |

Zastosowano korekty wag miękkich: znajomość Cloudflare (Q3) przełamuje remis z Vercel/Netlify. Brak wymogu połączeń trwałych (Q1) utrzymuje wszystkie platformy w grze. Preferencja jednoregionowa (Q4) oraz zewnętrzne Supabase + OpenRouter (Q5) są neutralne dla wszystkich kandydatów.

---

### Shortlisted Platforms

#### 1. Cloudflare Workers + Pages (Recommended)

5/5 spełnionych kryteriów. Pages hostuje SPA Angulara na globalnym CDN za 0 USD z nieograniczonym transferem. Workers (lub Pages Functions) uruchamiają proxy OpenRouter na brzegu sieci z darmowym limitem 100k zapytań/dzień (~3M/miesiąc). Wrangler CLI pokrywa deploy, rollback (`wrangler rollback`) i podgląd logów (`wrangler tail`) w jednym narzędziu. Dokumentacja dostępna jako `llms.txt`, markdown ograniczony do produktu i markdown z negocjacją treści na każdej stronie dokumentacji — najlepsze w swojej klasie dla konsumpcji przez agentów. Pakiet GA `mcp-server-cloudflare` udostępnia ponad 2500 endpointów API Cloudflare klientom MCP. Użytkownik ma już praktyczne doświadczenie z Cloudflare; brak czasu rozruchowego.

#### 2. Vercel

4½/5. Deploy i rollback są w pełni sterowane z CLI (`vercel --prod`, `vercel rollback`). Publikowane są `llms.txt` i `llms-full.txt`. Wdrożenie SPA Angulara jest bezkonfiguracyjne poza jedną wymaganą regułą przepisywania w `vercel.json` (`/* → /index.html`). Plan Hobby jest darmowy przy tym wolumenie ruchu. Serwer MCP Vercel (`mcp.vercel.com`) jest w **publicznej becie** — działa, ale nie jest GA. Brak przewagi wynikającej ze znajomości platformy przez użytkownika. Wynik identyczny jak Netlify, ale większa dojrzałość MCP faworyzuje Vercel na ten moment (ogólna powierzchnia narzędziowa Vercel jest większa).

#### 3. Netlify

4½/5. GA serwer MCP (`netlify-mcp`) to najmocniejsza historia MCP spośród trzech platform na krótkiej liście. Publikowany jest `llms.txt`; komenda `netlify logs` dodana w maju 2026. Rollback z poziomu CLI **nie jest dostępny** — wymaga dashboardu lub API. Domyślny timeout funkcji to **10 sekund** (26s w planie płatnym), co ukończenie AI przez OpenRouter może przekroczyć; wymaga starannej obsługi timeoutów. Płatność oparta na kredytach (twardy limit 300 kredytów/miesiąc w planie Free) może **zawiesić wszystkie strony** do końca cyklu rozliczeniowego po przekroczeniu — znaczące ryzyko przy aktywnej pętli deweloperskiej. Plan Personal (9 USD/miesiąc) to bezpieczne minimum produkcyjne.

---

## Anti-Bias Cross-Check: Cloudflare Workers + Pages

### Devil's Advocate — Weaknesses

1. **Przestarzała komenda CLI jest wszędzie.** `wrangler pages publish` (usunięta w Wrangler v4) dominuje w tutorialach, odpowiedziach na StackOverflow i danych treningowych AI. Agent generujący workflow CI bez wyraźnej wskazówki sięgnie po złą komendę. Poprawna komenda: `wrangler pages deploy`.
2. **Pułapka ścieżki wyjściowej Angulara.** Angular 17+ generuje build do `dist/drive-mate/browser`. Domyślny dashboard Cloudflare i wiele przewodników nadal odwołuje się do `dist/drive-mate`. Zła ścieżka = udany deploy, pusta strona, brak błędu.
3. **Limit 10ms czasu CPU na darmowym planie Workers.** Proxy to głównie oczekiwanie na I/O (poprawnie), ale jakakolwiek synchroniczna transformacja JSON, która skumuluje się powyżej 10ms CPU na wywołanie, zawiedzie cicho na darmowym planie. Niewidoczne w `wrangler dev` (tylko czas rzeczywisty, wall-clock).
4. **Workers ≠ Node.js.** SDK JS OpenRouter może polegać na modułach Node.js `http`/`https`, które nie istnieją w runtime Workers. Trzeba zweryfikować zgodność SDK z Web Platform przed integracją, albo przejść na surowy `fetch`.
5. **Trzy nakładające się wzorce wdrożeniowe.** Workers Static Assets, Pages Functions i osobny Worker proxy mają różne kształty `wrangler.toml` i różnie się ze sobą komponują. Wybór złego wzorca na wczesnym etapie oznacza refaktor w połowie projektu.

### Pre-Mortem — How This Could Fail

Wdrożenie DriveMate wystartowało czysto: Pages serwowało SPA Angulara natychmiast, Worker proxy poprawnie przekazywał odpowiedzi OpenRouter w testach. Problemy narastały na produkcji.

Sześć tygodni później generowanie harmonogramu konserwacji zaczęło zwracać ucięte odpowiedzi dla pojazdów o wysokim przebiegu. Przyczyna źródłowa: Cloudflare Workers egzekwuje limit 6 MB na ciało odpowiedzi; rozbudowane odpowiedzi AI z OpenRouter były cicho ucinane na tej granicy. Naprawa wymagała przejścia z buforowanego proxy na streaming (`ReadableStream` / `TransformStream`) — nietrywialny refaktor, odkryty dzięki forom społecznościowym, a nie oficjalnej dokumentacji.

Trzy miesiące później opóźnienia Supabase gwałtownie wzrosły bez wyjaśnienia. Worker kierował ruch do węzłów brzegowych w USA mimo polskich użytkowników — Cloudflare umieszcza Workery najbliżej _użytkownika_, nie _origin_. Supabase było w eu-central-1. Włączenie Smart Placement (`[placement] mode = "smart"` w `wrangler.toml`) naprawiło to po dwóch tygodniach zdezorientowanego dochodzenia wydajnościowego.

Cztery miesiące później duży bump wersji Wranglera zmienił format tokena uwierzytelniania CI. Pipeline zepsuł się cicho przy kolejnym deployu; odzyskanie zajęło dwa dni. Platforma Cloudflare rozwija się szybko — komendy CLI i przepływy uwierzytelniania zmieniają się pod nogami.

### Unknown Unknowns

1. **Limit 6 MB na ciało odpowiedzi.** Odpowiedzi OpenRouter dla szczegółowych harmonogramów konserwacji mogą go przekroczyć. Streaming musi być zaprojektowany od początku — dorabianie go później jest bolesne.
2. **Smart Placement musi być jawnie włączony.** Bez tego Worker działa najbliżej użytkownika, dodając 150–200ms opóźnienia w obie strony do Supabase (Frankfurt). Jedna linia w `wrangler.toml` to naprawia; ryzykiem jest niewiedza, że jest potrzebna.
3. **Projekt Pages musi istnieć przed wdrożeniem przez CI.** Pierwszy deploy musi zostać uruchomiony ręcznie (`wrangler pages deploy --project-name=drive-mate`), by utworzyć projekt. CI będzie zawodzić, dopóki ten jednorazowy krok nie zostanie wykonany.
4. **Supabase Realtime nie będzie działać ze standardowego Workera.** Zapytania Supabase oparte na `fetch` działają w Workers; subskrypcje WebSocket Realtime wymagają Durable Objects. Aplikacja nie potrzebuje teraz Realtime — ale to istotne ograniczenie, jeśli roadmapa kiedykolwiek je doda.
5. **Użycie Pages Functions zamiast osobnego Workera eliminuje ryzyko podzielonego deployu.** Jeśli proxy jest Pages Function (wewnątrz `functions/` w projekcie Pages), wdraża się atomowo razem z SPA — jedna komenda, jedno wdrożenie. Osobny, samodzielny Worker wymaga dwóch komend deploy w CI i ryzykuje rozjazd wersji frontend/backend.

---

## Operational Story

- **Preview deploys**: Workers Static Assets nie zapewnia automatycznych adresów podglądowych per branch. By przetestować branch, wdróż ręcznie przez `npx wrangler deploy --env preview` (wymaga bloku `[env.preview]` w `wrangler.toml`) albo uruchom lokalnie przez `npx wrangler dev`.
- **Secrets**: `OPENROUTER_API_KEY` i `AUTOREF_API_KEY` są przechowywane jako Workers Secrets (`wrangler secret put <NAME>`). CI GitHub Actions używa `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` jako sekretów repozytorium — nigdy nie osadzać ich w `wrangler.toml`.
- **Rollback**: `wrangler rollback [version-id]` cofa do dowolnej wcześniejszej wersji Workera (domyślnie poprzedni deploy, kończy się w sekundy). Migracje bazy danych Supabase nie cofają się automatycznie — migracje danych wymagają ręcznej interwencji.
- **Approval**: Agent może wyzwalać wdrożenia produkcyjne przez `npx wrangler deploy` bez nadzoru. Rotacja sekretu (`wrangler secret put`) lub usunięcie Workera wymaga działania człowieka. Usuwanie tabel Supabase i zmiany polityk RLS zawsze wymagają przeglądu przez człowieka.
- **Logs**: `wrangler tail` streamuje logi żądań Workera w czasie rzeczywistym (`--format json` dla wyjścia strukturalnego). Historia logów poza buforem czasu rzeczywistego wymaga skonfigurowanego celu Cloudflare Logpush (funkcja płatna).

---

## Risk Register

| Risk                                                                                | Source            | Likelihood | Impact | Status / Mitigation                                                                                                                      |
| ------------------------------------------------------------------------------------ | -------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Agent używa `wrangler pages deploy` (komenda Pages) zamiast `wrangler deploy`         | Actual deviation      | H            | M        | **Mitigated**: projekt używa Workers Static Assets; poprawna komenda to `npx wrangler deploy`.                                              |
| Źle skonfigurowana ścieżka wyjściowa Angulara (`dist/drive-mate` vs `dist/drive-mate/browser`) | Research finding      | H            | H        | **Mitigated**: `wrangler.toml` zapisuje na stałe `dist/drive-mate/browser` w `[assets] directory`.                                           |
| Odpowiedzi OpenRouter przekraczają limit 6 MB ciała odpowiedzi Workers                | Unknown unknowns      | M            | H        | **Mitigated**: `handleAI` streamuje przez `upstream.body` (przejście ReadableStream), bez buforowania.                                       |
| Worker kieruje ruch do brzegu użytkownika, nie regionu Supabase, dodając 150–200ms opóźnienia | Unknown unknowns      | H            | M        | **Mitigated**: `[placement] mode = "smart"` ustawione w `wrangler.toml`.                                                                      |
| SDK OpenRouter używa API Node.js niedostępnych w runtime Workers                      | Devil's advocate      | M            | H        | **Mitigated**: proxy używa surowego `fetch` + bezpośrednio REST API OpenRouter, bez SDK.                                                      |
| Duży bump wersji Wranglera psuje uwierzytelnianie CI                                  | Pre-mortem            | M            | M        | **Mitigated**: przypięte na `"wrangler": "^4.94.0"` w `devDependencies`; nie używać `@latest` w CI.                                           |
| Brak kroku deploy w CI — wdrożenie produkcyjne jest ręczne                            | Actual gap            | H            | M        | **Open**: `.github/workflows/ci.yml` nie ma joba deploy. Trzeba dodać krok `npx wrangler deploy` z sekretem `CLOUDFLARE_API_TOKEN`.          |
| CORS `ALLOWED_ORIGINS` zahardkodowane do domeny `workers.dev`                         | Actual gap            | L            | M        | **Open**: jeśli dodana zostanie własna domena, `functions/worker.ts:2` trzeba zaktualizować, by zawierał nowe origin.                        |
| Brakujący lub wygasły klucz API AutoRef cicho psuje wyszukiwanie VIN                  | Operational           | M            | M        | `handleVin` zwraca `500`, gdy `AUTOREF_API_KEY` nie jest ustawiony; fallback NHTSA aktywuje się przy wyniku `null` z AutoRef — nie przy 5xx z proxy. |

---

## Getting Started

_Ta sekcja odzwierciedla konfigurację Workers Static Assets faktycznie używaną w projekcie._

1. **Install Wrangler:** już w `devDependencies` jako `"wrangler": "^4.94.0"`. Używać lokalnego binarnego pliku (`npx wrangler`) — nie instalować globalnie.
2. **Authenticate:** `npx wrangler login` — otwiera przeglądarkę do autoryzacji konta Cloudflare.
3. **Local dev:** `npx wrangler dev` — serwuje Worker + SPA lokalnie, czyta sekrety z `.dev.vars` (niecommitowane).
4. **Deploy (najpierw ręcznie, potem przez CI):** `npm run build && npx wrangler deploy` — buduje SPA Angulara i wdraża Worker wraz ze statycznymi assetami. Nazwa Workera (`drive-mate`) jest ustawiona w `wrangler.toml`.
5. **Set secrets:** `npx wrangler secret put OPENROUTER_API_KEY` i `npx wrangler secret put AUTOREF_API_KEY` — wpisać każdy klucz na żądanie.
6. **Wire up GitHub Actions CI (pending):** dodać `CLOUDFLARE_API_TOKEN` i `CLOUDFLARE_ACCOUNT_ID` jako sekrety repozytorium, następnie dodać job deploy do `.github/workflows/ci.yml`:
   ```yaml
   deploy:
     if: github.ref == 'refs/heads/master'
     needs: test
     runs-on: ubuntu-latest
     steps:
       - uses: actions/checkout@v4
       - uses: actions/setup-node@v4
         with: { node-version: '22', cache: 'npm' }
       - run: npm ci
       - run: npm run build
       - run: npx wrangler deploy
         env:
           CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
           CLOUDFLARE_ACCOUNT_ID: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
   ```

---

## Out of Scope

Poniższe nie zostało ocenione w tym badaniu:

- Konfiguracja obrazu Docker
- Konfiguracja pipeline'u CI/CD poza krokiem deploy
- Architektura skalowalna produkcyjnie (multi-region, HA, DR)
