# Test Plan

> Strategia wdrożenia testów w fazach dla tego projektu. Strategia jest zamrożona na górze
> (§1–§5); wzorce cookbook na dole (§6) uzupełniają się w miarę wysyłania kolejnych faz.
> Przeczytaj przed napisaniem jakiegokolwiek nowego testu.
>
> Odświeżenie: uruchom ponownie `/10x-test-plan --refresh`, gdy nieaktualne (patrz §8).
>
> Ostatnia aktualizacja: 2026-06-21 (Faza 4 oznaczona jako ukończona; nota o Context7 zaktualizowana; dodano cookbook e2e §6.5)

---

## 1. Strategy

Testy w tym projekcie trzymają się trzech nienegocjowalnych zasad:

1. **Koszt × sygnał.** Wygrywa najtańszy test, który daje realny sygnał dla danego
   ryzyka. Nie awansuj do e2e tylko dlatego, że e2e "wydaje się bezpieczniejsze". Nie
   stawiaj modelu wizyjnego na deterministycznym diffie wizualnym, który już łapie regresję.
2. **Obawy zespołu są pełnoprawnym dowodem.** Ryzyka zakotwiczone w "zespół martwi się
   o X, a awaria ujawniłaby się gdzieś w obszarze <area>" mają taką samą wagę jak
   zapisy z PRD czy dane hot-spot.
3. **Ryzyka to scenariusze, nie lokalizacje w kodzie.** Ten plan dokumentuje _co może
   zawieść_ i _dlaczego sądzimy, że jest to prawdopodobne_ — na podstawie dokumentów,
   rozmów i sygnału z kodu (częstość zmian, struktura, baza testów). NIE twierdzi, że
   wie, która linia odpowiada za awarię. Tę wiedzę wytwarza `/10x-research` podczas
   każdej fazy wdrożenia. Jeśli plan i badania są niezgodne co do tego, gdzie leży
   awaria, badania są źródłem prawdy.

Zakres hot-spot użyty do ważenia prawdopodobieństwa: `src/app/` (38 commitów/30 dni).

---

## 2. Risk Map

Czołowe scenariusze awarii, przed którymi ten projekt musi się chronić, uporządkowane
według ryzyka = wpływ × prawdopodobieństwo. Ryzyka to scenariusze awarii w kategoriach
użytkownika/biznesu, nie nazwy testów. Kolumna Source cytuje _dowód, który ujawnił to
ryzyko_ — nigdy konkretny plik jako "miejsce, gdzie leży awaria" (to zadanie badań,
patrz §1 zasada #3).

| #   | Risk (failure scenario)                                                                                                                                                                   | Impact | Likelihood | Source (evidence — not anchor)                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Generowanie harmonogramu AI otrzymuje nieprawidłową lub nieoczekiwaną odpowiedź LLM → aplikacja się wywraca albo pokazuje zepsuty/pusty stan bez użytecznej informacji zwrotnej           | High   | High       | PRD §FR-005; wywiad Q1, Q3; katalog hot-spot `src/app/vehicles/schedule-view` (27 commitów/30 dni)                                                                      |
| 2   | Guardrail atrybucji źródła pominięty — co najmniej jedna wygenerowana przez AI pozycja harmonogramu bez możliwego do prześledzenia źródła renderuje się w widoku harmonogramu             | High   | High       | PRD §Guardrails ("halucynacje AI co do interwałów są gorsze niż brak informacji"); PRD §FR-005; wywiad Q1, Q4                                                           |
| 3   | Niezalogowany odwiedzający uzyskuje dostęp do chronionej trasy — guard uwierzytelniania jest nieobecny lub cicho zawodzi                                                                  | High   | Medium     | PRD §Access Control ("wszystkie trasy zabezpieczone uwierzytelnianiem"); wywiad Q4; katalogi hot-spot `src/app/auth/login` + `src/app/auth/signup` (9 commitów/30 dni)  |
| 4   | Polityki RLS nie egzekwują własności wiersza per użytkownik na poziomie bazy danych — jeden użytkownik może odczytać samochody lub rekordy serwisowe innego użytkownika                   | High   | Medium     | PRD §Guardrails ("pojedynczy błąd izolacji danych trwale niszczy zaufanie"); hard rule z AGENTS.md; wywiad Q4; RLS testowane dotąd tylko przez mocki po stronie klienta |
| 5   | Regeneracja harmonogramu wywołana dla pojazdu, którego nie posiada bieżący użytkownik — brak sprawdzenia własności na poziomie aplikacji, proxy AI wywołane dla nieautoryzowanego pojazdu | High   | Low        | PRD §Access Control; AGENTS.md "izolacja danych jest nienegocjowalna"; katalog hot-spot `src/app/vehicles/schedule-view` (27 commitów/30 dni)                           |

### Risk Response Guidance

| Risk | What would prove protection                                                                                                                                                                                                 | Must challenge                                                                                                                                                                                                                                                          | Context `/10x-research` must ground                                                                                                                                                        | Likely cheapest layer                                                                                                                                     | Anti-pattern to avoid                                                                                                                                                       |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #1   | Aplikacja pokazuje czytelny stan błędu (nie pustą stronę, nie awarię), gdy proxy AI zwróci status inny niż 2xx, zepsuty JSON, albo poprawny JSON o błędnym kształcie schematu; użytkownik może nawigować dalej              | "Istniejący test `rejects.toThrow()` dowodzi, że przepływ generowania jest chroniony" — pokrywa tylko HTTP 500 i błąd parsowania JSON; niedopasowania schematu i częściowe odpowiedzi są niepokryte                                                                     | Co renderuje `schedule-view`, gdy `AiScheduleService` rzuca wyjątek? Czy istnieje sygnał błędu w stanie komponentu?                                                                        | unit (rozszerzyć spec serwisu AI schedule) + component (zweryfikować, że schedule-view renderuje stan błędu przy rzuconym wyjątku)                        | Testowanie wyłącznie rzucania wyjątku na poziomie serwisu bez weryfikacji, co użytkownik faktycznie widzi na ekranie                                                        |
| #2   | Widok harmonogramu nigdy nie renderuje pozycji, gdzie `source` jest puste, null, undefined lub składa się wyłącznie z białych znaków, dla wszystkich kształtów odpowiedzi LLM                                               | "Istniejące testy filtra źródła dowodzą guardrail" — pokrywają pusty string i brak właściwości; null i wyłącznie białe znaki są niepokryte; brak zweryfikowanej ścieżki end-to-end przez komponent                                                                      | Jaki jest dokładny predykat filtra źródła? Czy pokrywa null i ciągi wyłącznie z białych znaków? Czy są ścieżki w szablonie, które go omijają?                                              | unit (dodać przypadki null/same białe znaki do istniejącego spec) + component (zweryfikować, że szablon nigdy nie renderuje pozycji z fałszywym `source`) | Lustrzane odbicie implementacji — asercja, że filtr zwraca to, co obecny kod już zwraca, zamiast asercji, że żadna pozycja bez źródła nigdy nie jest pokazana użytkownikowi |
| #3   | Bezpośrednia nawigacja do `/dashboard`, `/vehicles/:id` i dowolnej innej chronionej ścieżki przekierowuje niezalogowanego odwiedzającego do logowania; przekierowanie nie "miga" chronioną stroną podczas stanu `isLoading` | "Funkcja guard istnieje w kodzie, więc działa" — samo istnienie nie dowodzi, że jest zastosowana do każdej trasy w `app.routes.ts` ani że poprawnie obsługuje stan ładowania przed inicjalizacją                                                                        | Które trasy mają zastosowany guard? Czy guard obsługuje `isLoading`/`initialized` bez chwilowego wyrenderowania chronionej strony?                                                         | unit/integration (Angular TestBed z routerem — przetestować, że guard przekierowuje niezalogowaną nawigację i przepuszcza uwierzytelnioną)                | Testowanie funkcji guard w izolacji bez weryfikacji, że jest podłączona do każdej chronionej trasy                                                                          |
| #4   | Zapytanie Supabase wydane z sesją użytkownika A nie może zwrócić wierszy należących do użytkownika B dla `vehicles` ani `service_records` — pokryte SELECT, INSERT, UPDATE i DELETE                                         | "Testy z mockami dowodzą egzekwowania własności" — mocki asertują, że `.eq('user_id', ...)` zostało wywołane na kliencie; nie dowodzą, że polityki RLS faktycznie działają w bazie; brakująca lub błędnie skonfigurowana polityka przechodzi wszystkie istniejące testy | Jak wyglądają obecne definicje polityk RLS w plikach migracji? Czy pokrywają wszystkie cztery operacje dla obu tabel? Czy można użyć lokalnej instancji Supabase do testów integracyjnych? | integration na lokalnym Supabase — dwie sesje testowych użytkowników, zapytania między użytkownikami odrzucane na poziomie bazy                           | Dalsze poleganie na asercjach mock-buildera, które weryfikują tylko wzorce wywołań po stronie klienta, a nie faktyczne egzekwowanie w bazie danych                          |
| #5   | Żądanie regeneracji harmonogramu dla pojazdu nienależącego do bieżącego użytkownika jest odrzucane na poziomie aplikacji, zanim zostanie wywołane proxy AI                                                                  | "RLS i tak zapobiegnie zapisowi do bazy" — bez sprawdzenia na poziomie aplikacji złośliwy użytkownik może nadal wywołać kosztowne wywołanie proxy AI dla cudzego pojazdu, nawet jeśli zapis do bazy zostanie ostatecznie odrzucony                                      | Czy `AiScheduleService.generateAndSave` weryfikuje własność pojazdu przed wywołaniem proxy AI? Czy `ScheduleViewComponent` przekazuje ID pojazdów z trasy bez weryfikacji własności?       | unit (zweryfikować, że sprawdzenie własności istnieje przed wywołaniem proxy AI)                                                                          | Testowanie wyłącznie ścieżki odrzucenia przez bazę (RLS) bez testowania, czy warstwa aplikacji zapobiega zbędnemu wywołaniu proxy AI                                        |

---

## 3. Phased Rollout

Każdy wiersz to osobna faza wdrożenia, która otworzy własny folder zmiany przez
`/10x-new`. Status przesuwa się od lewej do prawej przez wartości poniżej;
orkiestrator aktualizuje Status, gdy artefakty pojawiają się na dysku.

| #   | Phase name                   | Goal (one line)                                                                                                                                                                                                  | Risks covered | Test types                                                | Status   | Change folder                      |
| --- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------- | -------- | ---------------------------------- |
| 1   | AI schedule flow hardening   | Udowodnić, że kluczowa pętla generowania jest odporna na zniekształcone odpowiedzi i zawsze egzekwuje atrybucję źródła                                                                                           | #1, #2        | unit + component                                          | complete | testing-ai-schedule-hardening      |
| 2   | Auth & ownership enforcement | Zweryfikować, że route guard pokrywa wszystkie chronione trasy; że RLS egzekwuje izolację per użytkownik na poziomie bazy; że istnieje sprawdzenie własności na poziomie aplikacji przy generowaniu harmonogramu | #3, #4, #5    | Angular router integration + Supabase integration (local) | complete | testing-auth-ownership-enforcement |
| 3   | CI test gate                 | Podłączyć `npm test` tak, by uruchamiał się przy każdym PR, żeby poziom osiągnięty w Fazach 1+2 nie mógł się cicho cofnąć                                                                                        | cross-cutting | CI gate                                                   | complete | testing-ci-test-gate               |
| 4   | E2E critical user journey    | Udowodnić, że pełny przepływ nowego użytkownika (rejestracja → dodanie pojazdu → wyrenderowanie harmonogramu AI z widoczną atrybucją źródła) działa na podglądzie Cloudflare Pages                               | #1, #2, #3    | Playwright e2e (staging + real Supabase)                  | complete | testing-e2e-critical-journey       |

---

## 4. Stack

Klasyczna baza testowa dla tego projektu. Narzędzia AI-native mają datę `checked:`,
żeby przyszli czytelnicy widzieli, które linie wymagają ponownej weryfikacji.
Rekomendacje poniżej są oparte na lokalnych manifestach/konfiguracjach oraz
narzędziach MCP faktycznie udostępnionych w bieżącej sesji.

| Layer                      | Tool                                         | Version  | Notes                                                                                                         |
| -------------------------- | -------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| unit + component           | Vitest (via Angular builder)                 | ^4.1.8   | Runner: `npm test`; Angular TestBed dla testów komponentów                                                    |
| Supabase integration       | `@supabase/supabase-js` + local Supabase CLI | ^2.107.0 | `supabase start` dla lokalnej bazy; dwie sesje testowych użytkowników do weryfikacji RLS między użytkownikami |
| Angular router integration | Angular TestBed + `provideRouter`            | ^21.0.0  | Testowanie route guard; nie wymaga osobnego runnera e2e                                                       |
| e2e                        | Playwright                                   | latest   | Tylko Faza 4; celuje w podgląd Cloudflare Pages + prawdziwy projekt Supabase (staging)                        |
| AI-native                  | none                                         | —        | Brak Playwright MCP ani przeglądu wizyjnego w zakresie tego wdrożenia                                         |

**Narzędzia bazowe do gruntowania stacku (bieżąca sesja):**

- Docs: Context7 (`mcp__context7__query-docs`) — dostępne; używać w fazach `/10x-research` do weryfikacji API Angular TestBed, wzorców lokatorów Playwright i kształtów API klienta Supabase; checked: 2026-06-21
- Search: Exa.ai (`mcp__exa__web_search_exa`) — dostępne; używać w fazach `/10x-research` do weryfikacji wzorców testowania RLS w Supabase i konfiguracji testów guard route'ów Angulara; checked: 2026-06-21
- Runtime/browser: brak — brak Playwright MCP w sesji; zestaw e2e Fazy 4 działa przez CLI (`npm run test:e2e`), nie przez MCP; checked: 2026-06-21
- Provider/platform: dostępny Linear MCP — przydatność do tworzenia issue dla śledzenia bramek jakości; brak Supabase MCP w sesji; checked: 2026-06-21

---

## 5. Quality Gates

Pełny zestaw bramek, które muszą przejść, zanim zmiana trafi na produkcję.
"Wymagane po §3 Faza N" oznacza, że bramka jest egzekwowana, gdy ta faza wdrożenia
zostanie ukończona; wcześniej jest zaplanowana.

| Gate                             | Where              | Required?                          | Catches                                                                       |
| -------------------------------- | ------------------ | ---------------------------------- | ----------------------------------------------------------------------------- |
| lint + typecheck                 | local + CI         | required                           | dryf składniowy / typów                                                       |
| unit + component                 | local + CI         | required after §3 Phase 1          | regresje logiki w przepływie harmonogramu AI i atrybucji źródła               |
| Supabase integration             | local              | required after §3 Phase 2          | błędna konfiguracja RLS i awarie izolacji danych między użytkownikami         |
| Angular router integration       | local + CI         | required after §3 Phase 2          | brak guard uwierzytelniania na trasie lub jego awaria podczas stanu ładowania |
| CI test runner gate (`npm test`) | CI on PR           | required after §3 Phase 3          | dowolna regresja w całym zestawie testów                                      |
| e2e                              | —                  | not in scope — see §7              | —                                                                             |
| post-edit hook                   | local (agent loop) | recommended (configure separately) | regresje w momencie edycji; nie jest deliverable fazy wdrożenia               |

---

## 6. Cookbook Patterns

Jak dodawać nowe testy w tym projekcie. Każda podsekcja jest uzupełniana, gdy
odpowiednia faza wdrożenia zostanie wysłana; wcześniej podsekcja brzmi
"TBD — see §3 Phase N."

### 6.1 Adding a unit or component test

**Service unit tests** (`src/app/core/ai-schedule/ai-schedule.service.spec.ts`)

Rozszerz istniejący blok `describe('AiScheduleService', ...)`. Użyj helperów
`vi.stubGlobal('fetch', ...)` + `makeEnvelope()`, które są już w pliku. Dla ścieżki
guard (rzuca wyjątek przy złym kształcie):

```ts
it('rejects when <shape>', async () => {
  vi.stubGlobal('fetch', () =>
    Promise.resolve({ ok: true, json: () => Promise.resolve(<envelope>) }),
  );
  await expect(service.generateAndSave('v1', makeVehicle())).rejects.toThrow(
    '<message substring>',
  );
});
```

Dla ścieżki filtra (zła pozycja jest odrzucana):

```ts
it('drops item when <condition>', async () => {
  vi.stubGlobal('fetch', makeFetch([makeItem(<bad props>), makeItem()]));
  const result = await service.generateAndSave('v1', makeVehicle());
  expect(result).toHaveLength(1);
  expect(result[0].item).toBe(makeItem().item); // valid item survives
});
```

**Component tests** (`src/app/vehicles/schedule-view/schedule-view.spec.ts`)

Plik używa **dwóch sąsiadujących bloków describe**:

- `describe('ScheduleViewComponent — delete flow', ...)` — istniejące testy; `detectChanges()` jest wywoływane w `beforeEach`, a testy działają synchronicznie.
- `describe('ScheduleViewComponent — generation flow', ...)` — asynchroniczne testy generowania; `detectChanges()` **nie** jest wywoływane w `beforeEach`. Każdy test konfiguruje spy `generateAndSave`, a następnie wyzwala ścieżkę asynchroniczną przez:

  ```ts
  fixture.detectChanges(); // triggers ngOnInit
  await fixture.whenStable(); // waits for all async resolution
  fixture.detectChanges(); // flushes signal changes to the DOM
  ```

Dla stanów pośrednich/synchronicznych (np. szkielet `isGenerating`), **nie**
wyzwalaj `ngOnInit`. Zmień sygnał bezpośrednio i wywołaj `detectChanges()` raz:

```ts
component.isGenerating.set(true);
fixture.detectChanges();
expect(fixture.nativeElement.querySelector('.skeleton-container')).not.toBeNull();
```

`beforeEach` dla przepływu generowania dostarcza: `provideRouter([])`,
`provideAnimationsAsync()`, stub `ActivatedRoute` z
`{ snapshot: { params: { id: 'v1' } } }`, mock `VehicleService` zwracający
`makeVehicle({ ai_schedule: null })` (wymusza generowanie) oraz mock
`AiScheduleService` z `generateAndSave: generateAndSaveSpy`.

### 6.2 Adding an Angular router / guard integration test

**File**: `src/app/core/auth/auth.guard.spec.ts` — rozszerz istniejący blok `describe('authGuard', ...)`.

**Setup** — dostarcz prawdziwą konfigurację tras i minimalny fake `AuthService`, z wyłączoną nawigacją początkową, by każdy test sam kontrolował nawigację:

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter, withDisabledInitialNavigation, Router } from '@angular/router';
import { signal } from '@angular/core';
import { routes } from '../../app.routes';
import { AuthService } from './auth.service';

function setupGuardTest(opts: { initialized: Promise<void>; authenticated: boolean }) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes, withDisabledInitialNavigation()),
      {
        provide: AuthService,
        useValue: {
          initialized: opts.initialized,
          isAuthenticated: signal(opts.authenticated),
        },
      },
    ],
  });
  return TestBed.inject(Router);
}
```

**Dlaczego `provideRouter(routes)`** (nie stub tylko-testowy): użycie prawdziwej konfiguracji tras oznacza, że test weryfikuje, że guard jest faktycznie podłączony do chronionych tras — stub przeszedłby nawet gdyby guard został usunięty z `app.routes.ts`.

**Dlaczego `withDisabledInitialNavigation()`**: zapobiega automatycznej nawigacji Angulara do `'/'` przy konfiguracji TestBed. Bez tego pierwsza nawigacja w teście z oczekującym `initialized` mogłaby kolidować z trwającą nawigacją początkową do trasy głównej.

**Kształt fake `AuthService`**: guard używa tylko dwóch właściwości — `initialized: Promise<void>` i `isAuthenticated: Signal<boolean>`. Fake potrzebuje tylko ich; pozostałe elementy `AuthService` nie są wymagane.

**Wzorzec asercji** — zawsze asertuj `router.url`, nigdy wyrenderowany komponent:

```ts
// Unauthenticated redirect
await router.navigateByUrl('/dashboard');
expect(router.url).toBe('/login');

// Authenticated pass-through
await router.navigateByUrl('/dashboard');
expect(router.url).toBe('/dashboard');
```

`router.url` jest niezawodne niezależnie od tego, czy komponenty ładowane leniwie instancjonują się poprawnie. Dla tras `loadComponent` guard uruchamia się, zanim zadziała dynamiczny `import()` — więc niezalogowany test nigdy w ogóle nie wyzwala leniwego ładowania.

**Testowanie zawieszenia przed inicjalizacją** (guard czeka na `auth.initialized`):

```ts
let resolveInit!: () => void;
const initialized = new Promise<void>((r) => {
  resolveInit = r;
});
const router = setupGuardTest({ initialized, authenticated: false });

const nav = router.navigateByUrl('/dashboard');
// Guard is suspended — initialized hasn't resolved yet.
expect(router.url).toBe('/'); // URL unchanged while guard waits
resolveInit();
await nav;
expect(router.url).toBe('/login');
```

Działa to dlatego, że wywołanie `await router.navigateByUrl(...)` nie jest oczekiwane przed `expect` — JavaScript jest synchroniczny między mikrozadaniami, więc `router.url` jest sprawdzane, zanim jakiekolwiek oczekujące callbacki Promise zdążą się wykonać.

### 6.3 Adding a Supabase RLS integration test

**File**: `tests/integration/rls.spec.ts` — rozszerz istniejące bloki `describe` lub dodaj nowy.

**Run command**: `npm run test:integration` (wymaga wcześniejszego `npm run supabase:start`).

**Jednorazowa konfiguracja** — utwórz `.env.test.local` w katalogu głównym repo (zignorowane przez `.env.*.local`):

```
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=<anon key from `supabase status`>
SUPABASE_SERVICE_ROLE_KEY=<service_role key from `supabase status`>
```

Vitest wczytuje ten plik automatycznie (tryb `test` → `.env.test.local`) przez `vitest.integration.config.ts`.

**Rozróżnienie klientów** — to krytyczna zasada:

| Client               | Key used                                                | RLS enforced? | Use for                                                  |
| -------------------- | ------------------------------------------------------- | ------------- | -------------------------------------------------------- |
| `serviceClient`      | `SUPABASE_SERVICE_ROLE_KEY`                             | **No**        | tylko provisioning i sprzątanie w `beforeAll`/`afterAll` |
| `clientA`, `clientB` | `SUPABASE_ANON_KEY` + JWT użytkownika w `Authorization` | **Yes**       | wszystkie zapytania asertujące                           |

Nigdy nie używaj `serviceClient` do zapytań asertujących — omija RLS i sprawiłby, że każdy test przechodziłby niezależnie od stanu polityk.

**Wzorzec provisioningu w `beforeAll`**:

```ts
// 1. Service-role client for admin operations
const serviceClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// 2. Create test users via admin API (email_confirm: true skips confirmation email)
const {
  data: { user: userA },
} = await serviceClient.auth.admin.createUser({
  email: 'user-a@rls-test.local',
  password: 'TestPass123!',
  email_confirm: true,
});

// 3. Sign in via anon client to get a user-scoped session token
const tempA = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const {
  data: { session },
} = await tempA.auth.signInWithPassword({
  email: 'user-a@rls-test.local',
  password: 'TestPass123!',
});

// 4. Build the RLS-enforced client — anon key as apikey, user JWT as Authorization
const clientA = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
  global: { headers: { Authorization: `Bearer ${session!.access_token}` } },
});
```

**Wzorce asercji**:

```ts
// Cross-user SELECT — RLS USING clause silently filters the row out
const { data } = await clientB.from('vehicles').select().eq('id', rowOwnedByA);
expect(data).toHaveLength(0);

// Cross-user INSERT — RLS WITH CHECK clause returns an error
const { error } = await clientB.from('vehicles').insert({ user_id: userA.id, ... });
expect(error).not.toBeNull();

// Cross-user UPDATE / DELETE — USING clause matches 0 rows; use .select() to get count
const { data } = await clientB.from('vehicles').update({ make: 'Hacked' }).eq('id', rowId).select();
expect(data).toHaveLength(0);

// Own-user SELECT — should succeed
const { data } = await clientA.from('vehicles').select().eq('id', rowOwnedByA);
expect(data).toHaveLength(1);

// Own-user INSERT — should succeed
const { error } = await clientA.from('vehicles').insert({ user_id: userA.id, ... });
expect(error).toBeNull();
```

**Sprzątanie w `afterAll`** — użyj `serviceClient`, by usunąć testowe wiersze po `user_id`, a następnie usuń testowych użytkowników:

```ts
await serviceClient.from('vehicles').delete().eq('user_id', userAId);
await serviceClient.auth.admin.deleteUser(userAId);
```

`service_records.vehicle_id` ma `ON DELETE CASCADE` — usunięcie pojazdu usuwa też jego rekordy.

**Plik konfiguracyjny** (`vitest.integration.config.ts`) używa `loadEnv('test', cwd, '')` z Vite, by wczytać `.env.test.local` i przekazać wynik do `test.env`, udostępniając zmienne w `process.env` dla workerów w środowisku node. Nie rozszerzaj ani nie scalaj z konfiguracją buildera Angulara — testy integracyjne muszą działać w izolacji przez `npm run test:integration`, nie przez `npm test`.

### 6.4 Adding a test for a new AI schedule response shape

**File**: `src/app/core/ai-schedule/ai-schedule.service.spec.ts`
**Block**: rozszerz istniejący `describe('AiScheduleService', ...)`.

Dwie kategorie wariantów kształtu:

**Na poziomie envelope** (zewnętrzny obiekt zwracany przez `fetch`): wewnętrzna
treść jest nieistotna, bo guard uruchamia się przed parsowaniem. Podstaw `fetch`
surowym kształtem i asertuj komunikat rzucanego wyjątku przez guard:

```ts
it('rejects when choices is <shape>', async () => {
  vi.stubGlobal('fetch', () =>
    Promise.resolve({ ok: true, json: () => Promise.resolve({ choices: <shape> }) }),
  );
  await expect(service.generateAndSave('v1', makeVehicle())).rejects.toThrow(
    'AI proxy returned unexpected response shape',
  );
});
```

Użyj tego dla: `choices: null`, `choices: []` (pusty), `choices: undefined`,
lub dowolnego przyszłego wariantu envelope OpenRouter, który psuje ścieżkę `choices[0]`.

**Na poziomie treści wewnętrznej** (JSON sparsowany z `choices[0].message.content`):
envelope jest poprawny; payload z pozycjami jest zniekształcony. Użyj
`makeEnvelope()`, by wyprodukować poprawny zewnętrzny envelope, i przekaż złą
wartość `items` jako jej argument:

```ts
it('rejects when items is <shape>', async () => {
  vi.stubGlobal('fetch', makeFetch(makeEnvelope(<bad-items>)));
  await expect(service.generateAndSave('v1', makeVehicle())).rejects.toThrow(
    'AI response missing items array',
  );
});
```

Użyj tego dla: `items: null`, `items: {}`, `items: 'string'`, lub dowolnego
przyszłego schematu, w którym `items` jest obecne, ale nie jest tablicą.

**Ścieżki filtra** (poprawny envelope + poprawne items, ale pojedyncze pozycje
mają złe pola): sparuj złą pozycję z fallbackiem `makeItem()` i asertuj ocalałą:

```ts
it('drops item with <bad field>', async () => {
  vi.stubGlobal('fetch', makeFetch([makeItem({ <field>: <bad value> }), makeItem()]));
  const result = await service.generateAndSave('v1', makeVehicle());
  expect(result).toHaveLength(1);
});
```

Użyj tego dla: `source: null`, `source: '   '`, `urgency: 'unknown'`, lub
dowolnego przyszłego pola, przed którym broni predykat filtra serwisu.

### 6.5 Adding a Playwright e2e test

**Directory**: `e2e/` — wszystkie specy pasujące do `*.spec.ts` (poza `seed.spec.ts`,
wykluczonym przez `playwright.config.ts`). Konfiguracja uruchamia tylko Chromium;
`baseURL` pochodzi z `PLAYWRIGHT_BASE_URL`.

**Run command**: `npm run test:e2e` (wymaga `.env.e2e.local` w katalogu głównym repo):

```
PLAYWRIGHT_BASE_URL=https://<preview-url>.pages.dev
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
E2E_USER_EMAIL=e2e-test@example.com
E2E_USER_PASSWORD=<test user password>
```

Testowy użytkownik musi już istnieć w projekcie Supabase (utworzyć przez dashboard
lub admin API, jednorazowo). Każdy test sprząta własne pojazdy przez klienta
service-role w `afterEach` — nigdy nie zostawiaj wierszy po nieudanym teście;
kolejne uruchomienie zaczyna się czysto.

**Podstaw `/api/ai` dla determinizmu** (wymagane dla każdego testu wyzwalającego generowanie harmonogramu AI):

```ts
await page.route('**/api/ai', (route) =>
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      choices: [{ message: { content: JSON.stringify({ items: [/* ... */] }) } }],
    }),
  }),
);
```

Zarejestruj podstawienie PRZED nawigacją, która wywołałaby żądanie. To utrzymuje
test deterministycznym niezależnie od dostępności LLM, limitów zapytań czy stanu
wdrożenia Workera.

**Konwencje lokatorów** (z `e2e/critical-journey.spec.ts`):

```ts
// Prefer accessible locators
page.getByLabel('Email');
page.getByRole('button', { name: /sign in/i });
page.getByRole('option', { name: 'Gasoline' }); // mat-select options appended to <body>

// Use data-testid for domain elements (schedule items, source attributions)
page.locator('[data-testid="schedule-item"]');
page.getByTestId('schedule-item-source');

// Navigation assertions
await page.waitForURL(/\/dashboard\/vehicles\/.+/); // wait for URL, not a timeout
```

**Wzorzec sprzątania** (skopiuj z `critical-journey.spec.ts`):

```ts
test.afterEach(async () => {
  const client = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: users } = await client.auth.admin.listUsers({ perPage: 1000 });
  const user = users?.users.find((u) => u.email === TEST_EMAIL);
  if (user) await client.from('vehicles').delete().eq('user_id', user.id);
});
```

**Kiedy dodać test e2e, a kiedy integracyjny**: dodawaj e2e tylko wtedy, gdy
scenariusz wymaga prawdziwego cyklu renderowania w przeglądarce (nakładki Angular
Material, nawigacja routera widoczna dla użytkownika, RPC Supabase przez
faktyczną granicę auth). Jeśli zachowanie da się zweryfikować przez Angular
TestBed lub test integracyjny Supabase, preferuj je — działają bez żywego wdrożenia.

---

## 7. What We Deliberately Don't Test

Wyłączenia uzgodnione podczas wdrożenia (wywiad Fazy 2, Q5). Przyszli
współtwórcy powinni je respektować, chyba że leżące u ich podstaw założenie się zmieni.

- **Wygląd wizualny** — brak testów snapshot ani pixel-diff dla wyglądu komponentów. Ponownie ocenić, jeśli produkt wprowadzi płatny design system z kontraktowymi wymaganiami wizualnymi. (Source: wywiad Fazy 2 Q5.)
- **Pliki konfiguracyjne** — brak testów weryfikujących poprawność wrangler.toml, angular.json czy tsconfig. Są one niejawnie walidowane przez udany build. Ponownie ocenić, jeśli rozjazd konfiguracji wieloœrodowiskowej spowoduje incydent produkcyjny. (Source: wywiad Fazy 2 Q5.)
- **End-to-end (Playwright/Cypress)** — ograniczone do testu critical-journey Fazy 4, wysłanego 2026-06-21 (`e2e/critical-journey.spec.ts`). Pokrywa jeden przepływ: rejestracja → dodanie pojazdu → wyrenderowanie harmonogramu AI z atrybucją, na podglądzie Cloudflare Pages. Wszystkie inne przepływy pozostają na poziomie testów integracyjnych. Dodawać nowe testy e2e tylko dla przepływów bez odpowiednika na poziomie integracyjnym — patrz §6.5 dla reguły decyzyjnej "e2e kontra integracyjny". (Source: wywiad Fazy 2 Q5; ponownie ocenione 2026-06-21.)
- **Przepływ wyszukiwania VIN (S-03)** — zablokowany przez nierozwiązane zewnętrzne API; wykluczony do czasu potwierdzenia dostawcy API. (Source: roadmap, S-03 status: blocked.)

---

## 8. Freshness Ledger

- Strategia (§1–§5) ostatnio przejrzana: 2026-06-21
- Wersje stacku ostatnio zweryfikowane: 2026-06-21
- Referencje narzędzi AI-native ostatnio zweryfikowane: 2026-06-21

Odśwież (`/10x-test-plan --refresh`), gdy:

- nowe top-3 ryzyko wyłoni się z roadmapy lub archiwum,
- data `checked:` rekomendowanego narzędzia jest starsza niż trzy miesiące,
- stack technologiczny projektu się zmieni (nowy framework, nowy test runner),
- §7 negatywny zakres przestaje odpowiadać temu, w co wierzy zespół.
