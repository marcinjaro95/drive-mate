---
project: DriveMate
version: 3
status: active
created: 2026-06-01
updated: 2026-12-20
prd_version: 3
main_goal: quality
top_blocker: decisions
---

# Roadmap: DriveMate

> Pochodzi z `context/foundation/prd.md` (v3) + automatycznie zbadanego stanu bazowego kodu.
> Edytuj w miejscu; archiwizuj gdy nieaktualne.
> Poniższe kamienie milowe (slices) są wymienione w kolejności zależności. Tabela "At a glance" to indeks.
>
> **Aktualizacja 2026-12-18:** v1 (F-01–F-02, S-01–S-06, T-01–T-03) jest w całości ukończone — pętla north star została zweryfikowana. Czas pracy nad projektem przestał być ograniczony, więc zakres PRD rozszerzono o v2 (FR-010–FR-015); `main_goal` zmieniono ze `speed` na `quality`, bo presja czasowa, która wcześniej spychała fundamenty w stronę minimalnego zakresu, już nie obowiązuje. `top_blocker` to teraz `decisions` — sześć otwartych pytań w PRD (biblioteka i18n, strategia cache'owania harmonogramu dwujęzycznego, dostawca OCR, zakres przełącznika pojazdu) dotyczy nowych slice'ów poniżej.

> **Aktualizacja 2026-12-20:** (1) Redesign: zamiast Angular Material aplikacja przechodzi na **Ionic** (nowoczesny, minimalistyczny, przyjazny UX), projektowany **mobile-first — telefon jest domyślnym urządzeniem**, nawigacja: dolny pasek kart. Dodane F-04 i S-15; slice'y z nowym UI (S-08, S-10, S-11, S-13, S-14) zależą od F-04. (2) Harmonogram w zakładkach Zaległe / Nadchodzące / Wykonane + osobny widok rekordu serwisowego (S-16, FR-016). (3) Język: przełącznik wraca jako opcja w nowej zakładce **Ustawienia** (S-17, FR-017) — polski domyślny, angielski drugi (F-03 i S-09 przywrócone); w Ustawieniach także motyw jasny/ciemny. (4) **Waluta jest wybierana per samochód przy jego dodawaniu** (FR-002, realizowane w S-11), nie jako ustawienie globalne. `prd.md` v3 zsynchronizowany.

## Vision recap

Prywatny właściciel samochodu wie, że auto wymaga serwisu, ale nie wie co, kiedy i dlaczego — odpowiedź jest ukryta w instrukcjach PDF albo w głowie mechanika. Wyróżnik DriveMate — ta jedna cecha, bez której aplikacja byłaby nie do odróżnienia od zwykłej aplikacji-przypominajki — to warstwa AI, która tłumaczy harmonogram producenta i historię serwisową samochodu na jasną, praktyczną odpowiedź w zwykłym języku. MVP dowodzi tej kluczowej pętli: dodaj samochód, otrzymaj harmonogram z podanym źródłem, zapisz co zostało zrobione.

## North star

**S-01: użytkownik może ręcznie dodać samochód i zobaczyć wygenerowany przez AI harmonogram konserwacji** — najmniejszy kompletny przepływ (end-to-end), którego powodzenie potwierdza centralną propozycję wartości produktu (harmonogramy AI z podanym źródłem są bardziej użyteczne dla właściciela niebędącego mechanikiem niż surowa tabela serwisowa); umieszczony jako pierwszy, ponieważ każdy kolejny kamień milowy ma znaczenie tylko wtedy, gdy ten zadziała.

> "North star" (gwiazda przewodnia) oznacza tutaj: najmniejszy kompletny przepływ, którego udane dostarczenie potwierdza centralną propozycję wartości produktu. S-02 (oznaczenie serwisu jako wykonany) następuje bezpośrednio po nim i zamyka pełny cykl weryfikacji.

## At a glance

| ID    | Change ID                          | Outcome (user can …)                                                                                      | Prerequisites     | PRD refs               | Status   |
| ----- | ---------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------- | ---------------------- | -------- |
| F-01  | auth-scaffold                      | (fundament) uwierzytelnianie Supabase podłączone; route guard aktywny                                     | —                 | Access Control         | done     |
| F-02  | data-schema-rls                    | (fundament) schemat vehicles + service_records z działającym RLS                                          | —                 | FR-002, FR-005, FR-006 | done     |
| S-01  | car-add-ai-schedule                | dodać samochód ręcznie i zobaczyć wygenerowany przez AI harmonogram konserwacji                           | F-01, F-02        | FR-002, FR-005, US-01  | done     |
| S-01a | schedule-item-identity             | (usprawnienie) pozycje harmonogramu mają stabilne UUID; stan "wykonane" przetrwa między sesjami           | S-01              | FR-005, FR-006         | done     |
| S-02  | service-tracking                   | oznaczyć pozycję serwisową jako wykonaną, podając datę i przebieg                                         | S-01, S-01a       | FR-006                 | done     |
| S-03  | vin-car-add                        | dodać samochód przez VIN z automatycznie uzupełnionymi polami                                             | S-01              | FR-001, FR-004, US-01  | done     |
| S-04  | car-deletion                       | usunąć samochód wraz z całą jego historią serwisową                                                       | S-01              | FR-003                 | done     |
| S-05  | ui-improvements                    | korzystać z aplikacji przy spójnym, przemyślanym wyglądzie wizualnym                                      | S-01              | —                      | done     |
| S-06  | vehicle-edit                       | edytować pola identyfikacyjne samochodu (marka, model, rok, silnik, rodzaj paliwa)                        | S-01              | FR-009                 | done     |
| T-01  | testing-ai-schedule-hardening      | (jakość) testy jednostkowe serwisu harmonogramu AI + testy przepływu komponentu                           | S-01              | —                      | done     |
| T-02  | testing-auth-ownership-enforcement | (jakość) testy guard'a uwierzytelniania, RLS i egzekwowania własności na poziomie aplikacji               | F-01, F-02        | —                      | done     |
| T-03  | testing-ci-test-gate               | (jakość) bramka CI w GitHub Actions uruchamia wszystkie testy przy każdym pushu                           | T-01, T-02        | —                      | done     |
| F-03  | i18n-infrastructure                | (fundament) infrastruktura i18n (biblioteka runtime, klucze tłumaczeń PL/EN, zapisany wybór języka)       | F-04              | FR-011                 | ready    |
| F-04  | ionic-design-foundation            | (fundament) Ionic zastępuje Angular Material; mobile-first motyw, tokeny designu i powłoka nawigacji      | —                 | —                      | ready    |
| S-07  | pwa-install                        | zainstalować DriveMate na ekranie głównym telefonu jako aplikację (PWA)                                   | S-01              | FR-010                 | ready    |
| S-08  | vehicle-switcher-nav               | przełączać się między swoimi samochodami bezpośrednio z menu nawigacji                                    | S-01, F-04        | FR-012                 | ready    |
| S-09  | language-switcher                  | zmienić język (PL domyślny / EN) w Ustawieniach, łącznie z harmonogramem AI                               | F-03, S-17, S-01  | FR-011                 | proposed |
| S-10  | ai-chat-assistant                  | zadać pytanie w języku naturalnym o swój samochód i dostać odpowiedź AI z podanym źródłem                 | S-01, S-01a, F-04 | FR-013                 | ready    |
| S-11  | service-cost-entry                 | wybrać walutę samochodu i zapisać koszt przy oznaczaniu serwisu jako wykonanego, budując historię kosztów | S-02, F-04        | FR-002, FR-009, FR-014 | ready    |
| S-12  | receipt-ocr-cost                   | zeskanować zdjęcie paragonu/faktury, by automatycznie uzupełnić koszt serwisu                             | S-11              | FR-015                 | proposed |
| S-13  | service-history-list               | przeglądać historię serwisową jako listę posortowaną wg daty                                              | S-02, F-04        | FR-007                 | ready    |
| S-14  | service-record-edit                | edytować wcześniej zapisany rekord serwisowy bez usuwania i dodawania go od nowa                          | S-02, F-04        | FR-008                 | ready    |
| S-16  | schedule-status-tabs               | przeglądać harmonogram w zakładkach wg statusu i dodawać rekord serwisowy w osobnym widoku                | S-15              | FR-016                 | ready    |
| S-17  | settings-tab                       | otworzyć zakładkę Ustawienia i zmienić motyw (jasny/ciemny); miejsce na przełącznik języka                | F-04              | FR-017                 | ready    |
| S-15  | ionic-screens-redesign             | korzystać na telefonie ze wszystkich dotychczasowych ekranów w nowym, minimalistycznym designie Ionic     | F-04              | —                      | ready    |

## Streams

Pomoc nawigacyjna — grupuje pozycje dzielące ten sam łańcuch Prerequisites. Kanoniczna kolejność nadal wynika z grafu zależności poniżej; ta tabela to proponowana kolejność czytania dla równoległych ścieżek.

| Stream | Theme                                         | Chain                                               | Note                                                                                                                                                                                                               |
| ------ | --------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A      | Pętla auth i harmonogramu                     | `F-01` → `S-01` → `S-01a` → `S-02` → `S-03`         | Kluczowa ścieżka szybkości; dowodzi north star. Wszystko gotowe.                                                                                                                                                   |
| B      | Fundament danych i cykl życia                 | `F-02` → `S-01` (łączy się z A) / `S-04` / `S-06`   | Fundament danych + cykl życia samochodu (usuwanie, edycja). Wszystko gotowe.                                                                                                                                       |
| C      | Dopracowanie UI                               | `S-01` → `S-05`                                     | Spójność wizualna na kluczowych ekranach. Gotowe.                                                                                                                                                                  |
| T      | Testy                                         | `T-01` → `T-02` → `T-03`                            | Wszystkie trzy fazy gotowe; bramka CI aktywna. Nowe funkcje rozszerzają zestaw testów.                                                                                                                             |
| D      | Mobilność i nawigacja (v2)                    | `S-07` / `F-04` → `S-08`                            | Instalowalność PWA jest niezależna; przełącznik pojazdu czeka na powłokę nawigacji z F-04.                                                                                                                         |
| E      | Redesign Ionic, ustawienia i asystent AI (v2) | `F-04` → `S-15` → `S-16` / `S-17` → `S-09` / `S-10` | F-04 wprowadza Ionic (z motywem jasnym/ciemnym); S-15 migruje ekrany; S-16 przebudowuje harmonogram; S-17 to zakładka Ustawienia (motyw), do której S-09 (po F-03) dodaje język; AI chat powstaje od razu w Ionic. |
| F      | Koszty i historia serwisowa (v2)              | `F-04` → `S-11` → `S-12` / `S-13` / `S-14`          | Ręczny koszt jest warunkiem OCR; FR-007/FR-008 niezależne od siebie, UI budowany po F-04.                                                                                                                          |

## Baseline

Co już jest w kodzie na dzień 2026-06-21 (zbadane automatycznie + potwierdzone przez użytkownika).
Poniższe fundamenty zakładają, że to jest już obecne i NIE scaffoldują tego ponownie.

- **Frontend:** obecny — Angular 21 SPA z route guard (`src/app/core/auth/auth.guard.ts`), komponentem vehicle-edit (`src/app/vehicles/vehicle-edit/vehicle-edit.ts`) i trasami: `/login`, `/signup`, `/dashboard`, `/dashboard/vehicles/new`, `/dashboard/vehicles/:id`, `/dashboard/vehicles/:id/edit`
- **Backend / API:** obecny — Cloudflare Worker (`functions/worker.ts`) z `/api/vin` (AutoRef.eu / fallback NHTSA) i `/api/ai` (proxy LLM OpenRouter)
- **Data:** obecna — `@supabase/supabase-js` w `package.json`; 6 plików migracji; tabele `vehicles` i `service_records` z politykami RLS ograniczonymi do `auth.uid()`; `VehicleService.updateVehicle()` w `src/app/core/vehicles/vehicle.service.ts:47`
- **Auth:** obecne — integracja Supabase auth (`src/app/core/auth/auth.service.ts`); route guard Angulara (`src/app/core/auth/auth.guard.ts`)
- **Deploy / infra:** obecne — `.github/workflows/ci.yml` (format + typecheck + Vitest + E2E przy pushu na master); Cloudflare Pages + Worker przez `wrangler.toml`
- **UI:** Angular Material (`@angular/material` w login, signup, dashboard, vehicle-list/add/edit, schedule-view, confirm-dialog) — do zastąpienia przez Ionic (F-04/S-15). Docelowe urządzenie: telefon.
- **Observability:** częściowa — `console.warn()` w `worker.ts`; brak monitoringu produkcyjnego ani usługi śledzenia błędów

Dodatkowo zbadane 2026-12-18 pod kątem zakresu v2 — wszystkie poniższe warstwy są **nieobecne**, więc F-03 oraz slice'y S-07/S-09/S-12 nie scaffoldują niczego, co już istnieje:

- **PWA / instalowalność:** nieobecna — brak `manifest.webmanifest`, brak `@angular/service-worker` w `package.json`, `public/` zawiera tylko `favicon.ico`.
- **i18n:** nieobecne — brak `@angular/localize`, `ngx-translate` lub `transloco` w zależnościach; wszystkie napisy są zahardkodowane w szablonach.
- **OCR / skan paragonów:** nieobecne — brak zależności OCR i brak pola na koszt w schemacie `service_records`.

## Foundations

### F-01: Auth scaffold

- **Outcome:** (fundament) uwierzytelnianie Supabase podłączone do aplikacji Angular; ekrany logowania i rejestracji obecne; route guard Angulara przekierowuje niezalogowanych odwiedzających do logowania; token sesji uwierzytelnionego użytkownika dostępny dla wszystkich komponentów poniżej.
- **Change ID:** auth-scaffold
- **PRD refs:** Access Control
- **Unlocks:** S-01, S-02, S-03, S-04, S-06 — każdy widoczny dla użytkownika kamień milowy wymaga uwierzytelnionej sesji
- **Prerequisites:** —
- **Parallel with:** F-02
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Auth to główna brama dla każdego widocznego dla użytkownika kamienia milowego; zsekwencjonowane równolegle z F-02, by zminimalizować całkowity czas do S-01; jeśli niekompletne, żaden kamień milowy nie może zostać zweryfikowany end-to-end.
- **Status:** done

### F-02: Data schema + RLS

- **Outcome:** (fundament) zainstalowany `@supabase/supabase-js`; zdefiniowane tabele `vehicles` i `service_records`; zastosowane polityki Row Level Security ograniczone do `auth.uid()`; migracje zastosowane na lokalnej instancji Supabase.
- **Change ID:** data-schema-rls
- **PRD refs:** FR-002, FR-003, FR-005, FR-006
- **Unlocks:** S-01, S-02, S-03, S-04, S-06 — wszystkie kamienie milowe, które odczytują lub zapisują dane samochodu lub serwisu
- **Prerequisites:** —
- **Parallel with:** F-01
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Polityki RLS to jedyna warstwa egzekwowania guardrailu izolacji danych ("pojedynczy błąd izolacji danych trwale niszczy zaufanie" wg PRD Guardrails); projekt schematu może przebiegać równolegle z auth scaffold, ale oba muszą być gotowe przed pełną weryfikacją S-01 end-to-end.
- **Status:** done

### F-03: i18n infrastructure

- **Outcome:** (fundament) wybrana biblioteka i18n działająca w czasie wykonania (nie build-time `@angular/localize`); klucze tłumaczeń PL (domyślny) i EN ustalone dla jednego ekranu pilotażowego; preferencja językowa jest zapisywana i odczytywana przy starcie aplikacji; polski ładowany, gdy brak zapisanej preferencji.
- **Change ID:** i18n-infrastructure
- **PRD refs:** FR-011
- **Unlocks:** S-09
- **Prerequisites:** F-04 (nowe szablony Ionic od razu z kluczami tłumaczeń, bez podwójnej pracy)
- **Parallel with:** S-07, S-17
- **Blockers:** —
- **Unknowns:** Którą bibliotekę i18n przyjąć (`ngx-translate`/`transloco` — przełączanie bez przeładowania — vs `@angular/localize`)? — Owner: team. Block: no (PRD Open Question #4; decyzja w `/10x-plan`).
- **Risk:** Wybór build-time `@angular/localize` uniemożliwiłby zmianę języka w Ustawieniach bez przeładowania; twarde kryterium wyboru. Teksty w szablonach powstających w F-04/S-15 warto od razu wyciągać do kluczy, inaczej migracja napisów zostanie powtórzona.
- **Status:** ready

### F-04: Ionic design foundation

- **Outcome:** (fundament) `@ionic/angular` zastępuje Angular Material; motyw mobile-first z wariantem jasnym i ciemnym (zmienne CSS Ionic: paleta, typografia, odstępy, zaokrąglenia) w nowoczesnym, minimalistycznym stylu; powłoka aplikacji (`ion-app`, dolny pasek kart jako domyślna nawigacja na telefonie, nagłówki, safe-area) i wspólne komponenty (formularze, karta, dialog potwierdzenia) gotowe; desktop działa poprawnie, ale nie jest punktem wyjścia projektu.
- **Change ID:** ionic-design-foundation
- **PRD refs:** — (NFR: mobile 375 px, cross-browser)
- **Unlocks:** S-15, S-08, S-10, S-11, S-13, S-14 — każdy nowy ekran powstaje już w Ionic
- **Prerequisites:** —
- **Parallel with:** S-07
- **Blockers:** —
- **Unknowns:** ~~Dolny pasek kart czy boczne menu?~~ — rozstrzygnięte 2026-12-20: dolny pasek kart. Pozostaje PRD Open Question #7 (czy przełącznik pojazdu zastępuje listę samochodów) — Owner: user. Block: no.
- **Risk:** Współistnienie Material i Ionic w jednym buildzie rozdyma bundle i powoduje konflikty stylów — migrować ekran po ekranie (S-15), Material usunąć na końcu. Testy selekcjonujące elementy Material (np. `vehicle-list.spec.ts`, `schedule-view.spec.ts`) trzeba przepisać; guardraile (RLS, atrybucja źródła) pozostają nienaruszone, bo zmiana dotyczy tylko warstwy prezentacji. Weryfikować na viewporcie 375 px i na realnym telefonie, nie tylko w oknie desktopowym.
- **Status:** ready

## Slices

### S-01: Manual car add + AI schedule

- **Outcome:** użytkownik może wpisać markę, model, rok, pojemność silnika i rodzaj paliwa oraz zobaczyć wygenerowany przez AI harmonogram konserwacji z co najmniej 5 nadchodzącymi czynnościami serwisowymi, każda z podanym źródłem (harmonogram producenta).
- **Change ID:** car-add-ai-schedule
- **PRD refs:** FR-002, FR-005, US-01
- **Prerequisites:** F-01, F-02
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** ~~Czy istniejący Worker `POST /api/ai` obsługuje odpowiedzi AI bez przekraczania limitu treści 6 MB na Cloudflare?~~ — rozwiązane podczas implementacji; nie napotkano problemu z limitem.
- **Risk:** Guardrail atrybucji źródła musi być tu egzekwowany — jeśli odpowiedź AI nie zawiera możliwego do prześledzenia źródła dla każdej czynności serwisowej, ta pozycja nie może zostać wyrenderowana; to twarde ograniczenie produktowe od dnia pierwszego, nie element dopieszczania.
- **Status:** done

### S-01a: Schedule item identity + traceability

- **Outcome:** każdy ScheduleItem w `ai_schedule` JSONB ma stabilny UUID; `service_records.schedule_item_id` odwołuje się do tego UUID, dzięki czemu stan "wykonane" jest trwały; sygnał `savedItems` jest zasilany z bazy danych przy ładowaniu, zachowując stan "wykonane" między sesjami.
- **Change ID:** schedule-item-identity
- **PRD refs:** FR-005, FR-006
- **Prerequisites:** S-01
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Generowanie UUID musi odbywać się w momencie tworzenia harmonogramu (po stronie serwera lub deterministycznie w proxy), nie w momencie zapisu, aby zapobiec zmianom kluczy przy regeneracjach.
- **Status:** done

### S-02: Service tracking

- **Outcome:** użytkownik może oznaczyć zaplanowaną czynność serwisową jako wykonaną, zapisując datę i aktualny przebieg, a harmonogram przelicza się, odzwierciedlając wykonany serwis.
- **Change ID:** service-tracking
- **PRD refs:** FR-006
- **Prerequisites:** S-01, S-01a
- **Parallel with:** S-04, S-05, S-06
- **Blockers:** —
- **Unknowns:** ~~Czy przebieg jest wymagany, czy może być opcjonalny przy oznaczaniu serwisu jako wykonanego?~~ — rozwiązane podczas implementacji.
- **Risk:** Zarówno data, jak i przebieg zasilają regułę przeliczania harmonogramu z PRD Business Logic; politykę opcjonalności trzeba ustalić przed implementacją formularza, by uniknąć późniejszej przeróbki.
- **Status:** done

### S-03: VIN car add

- **Outcome:** użytkownik może wpisać VIN i mieć automatycznie uzupełnione markę, model, rok, pojemność silnika i rodzaj paliwa na podstawie wyszukiwania, następnie potwierdzić i otrzymać harmonogram konserwacji.
- **Change ID:** vin-car-add
- **PRD refs:** FR-001, FR-004, US-01
- **Prerequisites:** S-01
- **Parallel with:** S-02, S-04, S-05, S-06
- **Blockers:** —
- **Unknowns:** ~~Które API do wyszukiwania VIN niezawodnie obsługuje pojazdy z rynku polskiego/UE?~~ — rozwiązane 2026-06-13: wybrano **AutoRef.eu** (19,99 €/miesiąc, 5000 zapytań, natywne dla UE, pokrywa wszystkich pięć wymaganych pól). Vincario/vindecoder.eu to udokumentowany fallback na wypadek niewystarczającego trafienia dla polskich VIN-ów. Patrz `context/changes/vin-car-add/research.md`.
- **Risk:** Walidację darmowego planu (50 zapytań/miesiąc w AutoRef) należy przeprowadzić na prawdziwej próbce polskich VIN-ów przed zobowiązaniem się do płatnego planu.
- **Status:** done

### S-04: Car deletion

- **Outcome:** użytkownik może usunąć samochód wraz ze wszystkimi powiązanymi rekordami serwisowymi, z obowiązkowym krokiem potwierdzenia, a usunięty samochód znika z jego listy.
- **Change ID:** car-deletion
- **PRD refs:** FR-003
- **Prerequisites:** S-01
- **Parallel with:** S-02, S-05, S-06
- **Blockers:** —
- **Unknowns:**
  - ~~Soft-delete czy hard-delete?~~ — rozwiązane podczas implementacji S-04.
- **Risk:** Usunięcie musi kaskadowo obejmować `service_records` — potwierdzić zachowanie kaskady względem schematu z F-02 przed implementacją; hard-delete bez kaskady zostawia osierocone rekordy.
- **Status:** done

### S-05: UI improvements

- **Outcome:** użytkownik może nawigować i korzystać z aplikacji przy spójnym wyglądzie wizualnym — jednolita paleta kolorów, skala typografii, system odstępów i styl komponentów zastosowane spójnie na wszystkich ekranach.
- **Change ID:** ui-improvements
- **PRD refs:** — (odnosi się do NFR z PRD: mobile 375 px, cross-browser; NFR nie mają formalnych ID FR-NNN w tym PRD)
- **Prerequisites:** S-01
- **Parallel with:** S-02, S-04, S-06
- **Blockers:** —
- **Unknowns:** ~~Który design system lub biblioteka komponentów (jeśli jakakolwiek) ma zostać przyjęta?~~ — rozwiązane podczas implementacji.
- **Risk:** Szeroki zakres; musi być ograniczony czasowo, by uniknąć nieskończonego dopieszczania — ograniczyć zakres do ekranów dostarczonych przez S-01 do S-04.
- **Status:** done

### S-06: Vehicle edit

- **Outcome:** użytkownik może edytować pola identyfikacyjne samochodu (marka, model, rok, pojemność silnika, rodzaj paliwa i aktualny przebieg); VIN jest niezmienny po ustawieniu i nieobecny w formularzu edycji.
- **Change ID:** vehicle-edit
- **PRD refs:** FR-009
- **Prerequisites:** S-01
- **Parallel with:** S-02, S-03, S-04, S-05
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Niezmienność VIN musi być egzekwowana zarówno na warstwie UI (pole VIN nieobecne w formularzu), jak i na warstwie bazy danych (brak UPDATE na kolumnie `vin`); pominięcie którejkolwiek z nich tworzy cichą lukę w integralności danych.
- **Status:** done

### S-07: PWA installability

- **Outcome:** użytkownik może zainstalować DriveMate na ekranie głównym smartfona (manifest + ikona + launch w trybie standalone) i otworzyć podstawową powłokę aplikacji nawet przy chwilowym braku sieci.
- **Change ID:** pwa-install
- **PRD refs:** FR-010
- **Prerequisites:** S-01
- **Parallel with:** S-08, F-03, S-10, S-11, S-13, S-14
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Zła strategia cache'owania service workera może serwować nieaktualny, zbuforowany harmonogram AI albo wyniki wyszukiwania VIN; `/api/ai` i `/api/vin` muszą być jawnie wykluczone z cache'a lub skonfigurowane jako network-first, inaczej PWA zacznie pokazywać nieaktualne dane bez ostrzeżenia.
- **Status:** ready

### S-08: Vehicle switcher in navigation

- **Outcome:** użytkownik może przełączyć się na inny swój samochód bezpośrednio z głównego menu nawigacji, bez wracania do listy "moje samochody"; kontekst bieżącego ekranu (np. widok harmonogramu) zostaje zachowany dla nowo wybranego samochodu.
- **Change ID:** vehicle-switcher-nav
- **PRD refs:** FR-012
- **Prerequisites:** S-01
- **Parallel with:** S-07, F-03, S-10, S-11, S-13, S-14
- **Blockers:** —
- **Unknowns:** Czy przełącznik w menu zastępuje ekran listy "moje samochody", czy współistnieje z nim? — Owner: user. Block: no (patrz PRD Open Question #7; nie blokuje planowania, tylko zakres zmiany UI).
- **Risk:** Przełącznik musi używać tej samej ścieżki sprawdzania własności (RLS + warstwa aplikacji z T-02), co bezpośrednia nawigacja do `/dashboard/vehicles/:id` — jeśli zbuduje własny skrót pomijający tę weryfikację, otwiera lukę w izolacji danych, której guardrail PRD wprost zabrania.
- **Status:** ready

### S-09: Language switcher (PL/EN) + bilingual AI schedule

- **Outcome:** użytkownik może w zakładce Ustawienia (S-17) zmienić język interfejsu między polskim (domyślny) a angielskim; statyczny UI, harmonogram AI i odpowiedzi czatu są dostępne w wybranym języku, a wybór jest zapamiętany.
- **Change ID:** language-switcher
- **PRD refs:** FR-011
- **Prerequisites:** F-03, S-17, S-01
- **Parallel with:** S-10
- **Blockers:** —
- **Unknowns:** Czy harmonogram w drugim języku generowany jest od razu przy dodaniu samochodu, czy leniwie przy pierwszym przełączeniu? — Owner: team. Block: no (PRD Open Question #5).
- **Risk:** Bez decyzji o parametryzacji locale w prompcie AI i cache'owaniu per język, naiwna implementacja podwoi liczbę wywołań proxy AI; atrybucja źródła musi działać w obu językach.
- **Status:** proposed

### S-10: AI chat assistant

- **Outcome:** użytkownik może zadać dowolne pytanie w języku naturalnym o swój samochód (np. "jaki olej pasuje do mojego auta?") i otrzymać odpowiedź AI opartą na harmonogramie producenta i historii serwisowej, z podanym źródłem przy każdym konkretnym zaleceniu.
- **Change ID:** ai-chat-assistant
- **PRD refs:** FR-013
- **Prerequisites:** S-01, S-01a
- **Parallel with:** S-07, S-08, F-03, S-09, S-11, S-13, S-14
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Guardrail atrybucji źródła z FR-005/S-01 musi zostać świadomie rozszerzony na czat — każda odpowiedź podająca konkretny interwał lub czynność musi cytować źródło tym samym mechanizmem, co widok harmonogramu; nowa ścieżka kodu łatwo mogłaby pominąć ten filtr, jeśli zbudowana od zera zamiast reużywać istniejący wzorzec z S-01a.
- **Status:** ready

### S-11: Manual service cost entry (+ vehicle currency)

- **Outcome:** użytkownik wybiera walutę kosztów samochodu przy jego dodawaniu spośród PLN, EUR i USD (domyślnie PLN; zmiana możliwa w edycji samochodu) i może zapisać kwotę kosztu przy oznaczaniu serwisu jako wykonanego lub przy dodawaniu rekordu serwisowego; kwota jest wyświetlana w walucie samochodu; pole kosztu jest opcjonalne i nie blokuje zapisu.
- **Change ID:** service-cost-entry
- **PRD refs:** FR-002, FR-009, FR-014
- **Prerequisites:** S-02, F-04
- **Parallel with:** S-07, S-08, F-03, S-10, S-13, S-14
- **Blockers:** —
- **Unknowns:** ~~Jakie waluty?~~ — rozstrzygnięte 2026-12-20: PLN, EUR, USD. Do potwierdzenia w `/10x-plan`: zmiana waluty w edycji przy istniejących kosztach — dozwolona bez przeliczania, z ostrzeżeniem — Owner: user. Block: no (PRD Open Question #8).
- **Risk:** Migracja musi dodać opcjonalną kolumnę kosztu do `service_records` oraz kolumnę waluty do `vehicles` (domyślnie PLN dla istniejących samochodów) z zachowaniem polityk RLS z F-02 i kompatybilności z zapytaniem listy z S-13 — nie traktować jako trywialnej zmiany schematu. Zmiana waluty nie może po cichu zmieniać interpretacji zapisanych kwot bez ostrzeżenia w UI. W working tree jest już rozpoczęta migracja kosztu (`20261220000000_add_service_record_cost.sql`) — uwzględnić ją w `/10x-plan`, nie dublować.
- **Status:** ready

### S-12: Receipt/invoice OCR for cost entry

- **Outcome:** użytkownik może dołączyć zdjęcie paragonu lub faktury do rekordu serwisowego, a aplikacja automatycznie odczyta kwotę i datę (OCR), wstępnie uzupełniając pole kosztu z S-11; użytkownik może poprawić odczytaną wartość ręcznie.
- **Change ID:** receipt-ocr-cost
- **PRD refs:** FR-015
- **Prerequisites:** S-11
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** Który dostawca/biblioteka OCR obsłuży polskie paragony i faktury wystarczająco dokładnie? — Owner: user. Block: no (patrz PRD Open Question #6; FR-015 jest nice-to-have, S-11 działa samodzielnie bez OCR).
- **Risk:** Jakość OCR dla polskich paragonów z drukarek fiskalnych bywa niska u ogólnych dostawców OCR — wysłać i zwalidować S-11 (ręczny wpis) na prawdziwych danych przed zobowiązaniem się do płatnego dostawcy OCR, zamiast zgadywać dokładność z góry.
- **Status:** proposed

### S-13: Service history list (date-sorted)

- **Outcome:** użytkownik może przeglądać swoje rekordy serwisowe jako listę posortowaną wg daty.
- **Change ID:** service-history-list
- **PRD refs:** FR-007
- **Prerequisites:** S-02
- **Parallel with:** S-07, S-08, F-03, S-10, S-11, S-14
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Niski — to w większości odczyt istniejących `service_records`; upewnić się, że zapytanie listy respektuje tę samą granicę RLS/własności co każde inne zapytanie w aplikacji, zamiast dodawać nową ścieżkę zapytania, która ją pomija.
- **Status:** ready

### S-14: Edit service record

- **Outcome:** użytkownik może edytować wcześniej zapisany rekord serwisowy (datę, przebieg, koszt) bez konieczności usuwania go i dodawania od nowa.
- **Change ID:** service-record-edit
- **PRD refs:** FR-008
- **Prerequisites:** S-02
- **Parallel with:** S-07, S-08, F-03, S-10, S-11, S-13
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Edycja rekordu może rozsynchronizować powiązanie `service_records.schedule_item_id` albo przebieg użyty do przeliczenia harmonogramu z S-01a — edycja musi wywoływać to samo przeliczenie harmonogramu, co dziś robi tylko ścieżka usuń-i-dodaj-ponownie, inaczej harmonogram pokaże nieaktualne dane po edycji.
- **Status:** ready

### S-15: Ionic screens redesign

- **Outcome:** użytkownik na telefonie korzysta z logowania, rejestracji, dashboardu, listy samochodów, dodawania/edycji samochodu, widoku harmonogramu i dialogu potwierdzenia w nowym designie Ionic — minimalistycznym, nowoczesnym, z jasną hierarchią, dużymi celami dotykowymi i obsługą jedną ręką; zero zależności od Angular Material.
- **Change ID:** ionic-screens-redesign
- **PRD refs:** —
- **Prerequisites:** F-04
- **Parallel with:** S-07, S-10
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Przy zmianie szablonów łatwo zgubić egzekwowanie atrybucji źródła w widoku harmonogramu albo potwierdzenie usuwania — migracja zachowuje logikę 1:1 (tylko prezentacja) i przechodzi testy T-01/T-02 po aktualizacji selektorów. Zakres ograniczony do istniejących ekranów.
- **Status:** ready

### S-16: Schedule status tabs + separate service-record view

- **Outcome:** użytkownik widzi harmonogram samochodu w trzech zakładkach według statusu — Zaległe / Nadchodzące / Wykonane (zakładki Ionic, `ion-segment`) — zamiast jednej listy; dodanie rekordu serwisowego (oznaczenie pozycji jako wykonanej: data, przebieg, notatki) otwiera osobny widok z własną trasą (np. `/dashboard/vehicles/:id/schedule/:itemId/done`) i po zapisie wraca do harmonogramu z odświeżonymi zakładkami.
- **Change ID:** schedule-status-tabs
- **PRD refs:** FR-016
- **Prerequisites:** S-15
- **Parallel with:** S-10
- **Blockers:** —
- **Unknowns:** ~~Jakie statusy i zakładki?~~ — rozstrzygnięte 2026-12-20: Zaległe / Nadchodzące / Wykonane. Do ustalenia w `/10x-plan`: czy "zaległe" wynika z daty, przebiegu, czy obu (PRD Business Logic) — Owner: user. Block: no.
- **Risk:** Status pozycji jest dziś wyliczany nie tylko wizualnie (`savedItems` zasilane z bazy, S-01a) — przeniesienie formularza do osobnej trasy musi zachować przeliczanie harmonogramu i egzekwowanie własności samochodu (guard/RLS) także przy bezpośrednim wejściu na URL; guardrail atrybucji źródła obowiązuje w każdej zakładce. S-13 (historia) i S-14 (edycja rekordu) powinny reużyć ten sam widok formularza, nie tworzyć drugiego — rozważyć kolejność względem nich.
- **Status:** ready

### S-17: Settings tab (theme)

- **Outcome:** w dolnym pasku kart jest zakładka Ustawienia; użytkownik zmienia w niej motyw (jasny / ciemny), a preferencja jest zapamiętywana między sesjami; ekran ma gotowe miejsce na przełącznik języka dodawany w S-09. Waluta nie jest tu ustawieniem — wybiera się ją per samochód (S-11).
- **Change ID:** settings-tab
- **PRD refs:** FR-017
- **Prerequisites:** F-04
- **Parallel with:** F-03, S-07, S-10
- **Blockers:** —
- **Unknowns:** Gdzie przechowywać preferencje: tabela Supabase per użytkownik (RLS) czy `localStorage`? — Owner: team. Block: no (do `/10x-plan`).
- **Risk:** Zapis preferencji w bazie wymaga RLS ograniczonego do `auth.uid()` jak każda inna tabela. Motyw ciemny trzeba sprawdzić na każdym ekranie z S-15/S-16, nie tylko na ekranie ustawień.
- **Status:** ready

## Testing

### T-01: AI schedule hardening

- **Outcome:** (jakość) serwis harmonogramu AI ma testy jednostkowe pokrywające parsowanie odpowiedzi, egzekwowanie atrybucji źródła i ścieżki błędów; komponent schedule-view ma testy integracyjne przepływu generowania.
- **Change ID:** testing-ai-schedule-hardening
- **Prerequisites:** S-01
- **Status:** done

### T-02: Auth + ownership enforcement

- **Outcome:** (jakość) testy integracyjne route guard Angulara dowodzą, że niezalogowani odwiedzający są przekierowywani z każdej chronionej trasy; testy integracyjne Supabase dowodzą, że RLS blokuje SELECT/INSERT/UPDATE/DELETE między użytkownikami dla vehicles i service_records; sprawdzenie własności na poziomie aplikacji jest przetestowane, by zapobiec zbędnym wywołaniom proxy AI dla nienależących do użytkownika samochodów.
- **Change ID:** testing-auth-ownership-enforcement
- **Prerequisites:** F-01, F-02
- **Status:** done

### T-03: CI test gate

- **Outcome:** (jakość) workflow GitHub Actions uruchamia pełny zestaw testów Vitest przy każdym pushu i pull requeście; wersja Node jest zablokowana zgodnie z lokalnym środowiskiem developerskim; merge jest niemożliwy, jeśli testy są czerwone.
- **Change ID:** testing-ci-test-gate
- **Prerequisites:** T-01, T-02
- **Status:** done

## Backlog Handoff

| Roadmap ID | Change ID                          | Suggested issue title                                                  | Ready for `/10x-plan` | Notes                      |
| ---------- | ---------------------------------- | ---------------------------------------------------------------------- | --------------------- | -------------------------- |
| F-01       | auth-scaffold                      | Auth scaffold: Supabase + Angular route guard                          | no                    | Gotowe                     |
| F-02       | data-schema-rls                    | Data schema: vehicles + service_records with RLS                       | no                    | Gotowe                     |
| S-01       | car-add-ai-schedule                | Manual car add + AI maintenance schedule (north star)                  | no                    | Gotowe                     |
| S-01a      | schedule-item-identity             | Schedule item identity: stable UUIDs + session-persisted               | no                    | Gotowe                     |
| S-02       | service-tracking                   | Service tracking: mark item done with date + mileage                   | no                    | Gotowe                     |
| S-03       | vin-car-add                        | VIN car add: AutoRef.eu lookup + field auto-populate                   | no                    | Gotowe                     |
| S-04       | car-deletion                       | Car deletion with cascade confirmation                                 | no                    | Gotowe                     |
| S-05       | ui-improvements                    | UI polish: consistent design across core screens                       | no                    | Gotowe                     |
| S-06       | vehicle-edit                       | Vehicle edit: identity fields; VIN immutable                           | no                    | Gotowe                     |
| T-01       | testing-ai-schedule-hardening      | Tests: AI schedule service + component flow                            | no                    | Gotowe                     |
| T-02       | testing-auth-ownership-enforcement | Tests: auth guard + RLS + ownership enforcement                        | no                    | Gotowe                     |
| T-03       | testing-ci-test-gate               | Tests: GitHub Actions CI gate                                          | no                    | Gotowe                     |
| F-03       | i18n-infrastructure                | i18n infrastructure: runtime library + PL/EN translation keys          | yes                   | Po F-04; odblokowuje S-09  |
| F-04       | ionic-design-foundation            | Ionic foundation: replace Angular Material, mobile-first theme + shell | yes                   | Odblokowuje S-15 i nowe UI |
| S-07       | pwa-install                        | PWA installability: manifest + service worker + home-screen install    | yes                   | —                          |
| S-08       | vehicle-switcher-nav               | Vehicle switcher in main navigation menu                               | yes                   | —                          |
| S-09       | language-switcher                  | Language switcher (PL/EN) in Settings + bilingual AI schedule          | no                    | Czeka na F-03, S-17        |
| S-10       | ai-chat-assistant                  | AI chat assistant: natural-language Q&A with source attribution        | yes                   | —                          |
| S-11       | service-cost-entry                 | Manual service cost entry + per-vehicle currency                       | yes                   | Po F-04                    |
| S-12       | receipt-ocr-cost                   | Receipt/invoice OCR auto-fill for cost entry                           | no                    | Czeka na S-11              |
| S-13       | service-history-list               | Service history list, date-sorted (unparked FR-007)                    | yes                   | —                          |
| S-14       | service-record-edit                | Edit service record (unparked FR-008)                                  | yes                   | Po F-04                    |
| S-17       | settings-tab                       | Settings tab: dark/light theme (language slot for S-09)                | yes                   | Po F-04                    |
| S-15       | ionic-screens-redesign             | Ionic redesign: migrate existing screens off Angular Material          | yes                   | Po F-04                    |
| S-16       | schedule-status-tabs               | Schedule status tabs + service-record on separate route                | no                    | Po S-15                    |

## Open Roadmap Questions

1. ~~**Które API do wyszukiwania VIN niezawodnie obsługuje pojazdy z rynku polskiego (UE)?**~~ — Rozwiązane 2026-06-13: wybrano AutoRef.eu. Patrz `context/changes/vin-car-add/research.md`.
2. ~~**Soft-delete czy hard-delete przy usuwaniu samochodu (FR-003)?**~~ — Rozwiązane podczas implementacji S-04.
3. ~~**Czy przebieg jest opcjonalny przy oznaczaniu serwisu jako wykonanego (FR-006)?**~~ — Rozwiązane podczas implementacji S-02.
4. **Którą bibliotekę i18n przyjąć (`@angular/localize` vs runtime jak `ngx-translate`/`transloco`)?** — Owner: team. Block: F-03, S-09.
5. **Czy harmonogram AI w drugim języku generowany jest eagerly czy leniwie?** — Owner: team. Block: S-09.
6. **Który dostawca/biblioteka OCR obsłuży polskie paragony i faktury?** — Owner: user. Block: S-12.
7. **Czy przełącznik pojazdu w menu (S-08) zastępuje listę "moje samochody", czy z nią współistnieje?** — Owner: user. Block: S-08 (nie blokuje startu planowania, tylko doprecyzowuje zakres UI).
8. ~~**Nawigacja Ionic na telefonie: dolny pasek kart czy boczne menu?**~~ — Rozstrzygnięte 2026-12-20: dolny pasek kart.
9. ~~**Statusy i zakładki harmonogramu (S-16)?**~~ — Rozstrzygnięte 2026-12-20: Zaległe / Nadchodzące / Wykonane; kryterium "zaległe" (data vs przebieg) do `/10x-plan`.
10. ~~**Jakie waluty przy dodawaniu samochodu?**~~ — Rozstrzygnięte 2026-12-20: PLN, EUR, USD. Pozostaje do `/10x-plan` (S-11): zmiana waluty w edycji przy istniejących kosztach (propozycja: dozwolona z ostrzeżeniem, bez przeliczania).

## Parked

- **Natywna aplikacja mobilna (sklepy iOS/Android)** — Why parked: PRD §Non-Goals — instalowalna PWA (S-07/FR-010) pokrywa potrzebę "ikony na telefonie" bez buildu natywnego ani procesu publikacji w sklepach.
- **Integracja OBD** — Why parked: PRD §Non-Goals — całe wprowadzanie danych jest ręczne.
- **Współdzielenie wieloużytkownikowe / zarządzanie flotą** — Why parked: PRD §Non-Goals — tylko model jednoużytkownikowy, płaski.
- **Panel administracyjny / konta wielorolowe** — Why parked: PRD §Non-Goals — brak UI back-office.
- **Pełna gwarancja działania offline-first** — Why parked: PRD §Non-Goals — PWA (S-07) daje ikonę i powłokę startową offline, ale odczyt/zapis danych nadal wymaga sieci; brak strategii local-first/sync w tle.
- **Certyfikacja zgodności poza podstawowym RODO** — Why parked: PRD §Non-Goals — brak certyfikacji SOC 2 / ISO 27001 / dostępności.
- **Dodatkowe języki poza PL/EN** — Why parked: brak konkretnego sygnału popytu; FR-011 obejmuje tylko polski (domyślny) i angielski.
- **Globalna zmiana waluty w Ustawieniach i przeliczanie po kursie** — Why parked: decyzja 2026-12-20 — waluta jest wybierana per samochód; kwoty nie są przeliczane między walutami.

## Done

| Date       | Change ID                          | Roadmap ID | Summary                                                                                      |
| ---------- | ---------------------------------- | ---------- | -------------------------------------------------------------------------------------------- |
| 2026-06-04 | auth-scaffold                      | F-01       | Wdrożone i zweryfikowane Supabase auth + Angular route guard                                 |
| 2026-06-04 | data-schema-rls                    | F-02       | Zastosowany schemat vehicles + service_records z RLS; migracje wykonane                      |
| 2026-06-07 | car-add-ai-schedule                | S-01       | Ręczne dodanie samochodu + harmonogram konserwacji AI — wysłany kamień milowy north star     |
| 2026-06-07 | service-tracking                   | S-02       | Oznaczanie pozycji serwisowej jako wykonanej z datą i przebiegiem; harmonogram się przelicza |
| 2026-06-07 | ui-improvements                    | S-05       | Spójny design na wszystkich kluczowych ekranach                                              |
| 2026-06-11 | schedule-item-identity             | S-01a      | Stabilny UUID dla każdego ScheduleItem; stan "wykonane" przetrwa między sesjami przez bazę   |
| 2026-06-13 | vin-car-add                        | S-03       | Wyszukiwanie VIN przez AutoRef.eu; proxy Cloudflare Worker + UI formularza Angular           |
| 2026-06-13 | testing-ai-schedule-hardening      | T-01       | Zestaw testów serwisu harmonogramu AI + testy przepływu generowania komponentu               |
| 2026-06-13 | testing-auth-ownership-enforcement | T-02       | Testy guard'a uwierzytelniania, RLS i egzekwowania własności na poziomie aplikacji           |
| 2026-06-14 | car-deletion                       | S-04       | Usuwanie samochodu z oknem potwierdzenia; kaskadowo usuwa service_records                    |
| 2026-06-14 | testing-ci-test-gate               | T-03       | Bramka CI w GitHub Actions; zablokowana wersja Node                                          |
| 2026-06-21 | vehicle-edit                       | S-06       | Edycja pól identyfikacyjnych samochodu; VIN niezmienny na warstwie UI i bazy danych          |
