# Plan: ionic-design-foundation (migracja na Ionic Framework i nowy design)

## Odpowiedzi z ustaleń

- Znaczenie nazwy: pełna migracja z Angular Material na Ionic Framework (`@ionic/angular`).
- Design: odchodzimy od Material Design. Nowy design proponuję ja, makiety robimy razem w Figmie (plan darmowy) lub innym darmowym narzędziu.
- Tryb: jasny i ciemny od początku.
- Zakres ekranów: wszystkie naraz.

## Stan obecny

- Angular 21, standalone, Angular Material 21 (`mat.theme`, paleta blue, Roboto) w `src/styles.scss`.
- Zmienne CSS w `:root`: kolory pilności, odstępy, tekst. Kolory zapisane na sztywno, bez wariantu ciemnego.
- Ekrany: auth (login, signup), dashboard, lista pojazdów, dodawanie, edycja, widok harmonogramu, `confirm-dialog`.
- Testy: Vitest, Playwright e2e. Selektory e2e mogą zależeć od komponentów Material.

## Cel

- Wszystkie ekrany na komponentach Ionic, z nowym motywem jasnym i ciemnym opartym na zmiennych Ionic (`--ion-*`) i własnych tokenach.
- Brak zależności od `@angular/material` po migracji (CDK tylko jeśli nadal potrzebny).
- Bez zmian w logice, Supabase, RLS i workerze.

## Faza 0: Projekt designu (razem z Tobą)

- Zebrać inspiracje, ustalić ton marki i paletę. Ja przygotowuję propozycje.
- Makiety kluczowych ekranów robimy w Penpot (darmowy, open source). Figma odpada, bo MCP na planie darmowym ma limit około 20 wywołań miesięcznie.
- Podłączyć serwer MCP Penpot do Claude Code, żebym mógł czytać makiety bezpośrednio.
- Zatwierdzić tokeny: kolory jasne i ciemne, typografię, promienie, cienie, odstępy.
- Bramka: bez zatwierdzonych makiet nie zaczynam migracji ekranów.
- Status (2026-12-20): makiety gotowe w Penpot, plik "DriveMate – design", czekają na Twoje zatwierdzenie.
  - Tokeny: zestawy core, light, dark oraz motywy Light i Dark.
  - Mobilne (390 px), jasne i ciemne: logowanie, rejestracja, lista pojazdów, harmonogram, dodawanie i edycja auta, dialog usuwania.
  - Stany: błędy, ładowanie, puste listy, szkielety, baner przebiegu.
  - Desktop (1280 px), jasne i ciemne: logowanie, lista pojazdów, harmonogram, dodawanie auta.
  - Komponenty Penpot: przyciski, odznaki, pola, karta (w obu trybach). Ekrany jeszcze ich nie używają.
- Styl: Manrope, biało-czarne tła, obrysy i teksty bez szarości, kolory tylko dla akcentu i statusów. Wszystkie przyciski 44 px. Odznaki: białe tło, obrys `#D9DEE5`, kolorowy tekst.
- Znane luki makiet: brak desktopowej edycji auta i stanów desktopowych, kolory na ekranach są wartościami, a nie tokenami.

- Gradient: wybrany wariant B (gradientowy nagłówek na górze ekranu: jasny od `#0B6E75` do `#3CC4CE`, ciemny od `#0F4F57` do `#0E1217`, białe logo i tytuł, karty zachodzą na zaokrągloną krawędź). Pozostałe warianty (A, C, D) odrzucone. Nagłówek jest już na wszystkich 74 planszach mobilnych (jasny i ciemny). Wysokość zależy od ekranu (kończy się tuż pod tytułem), biały pasek aplikacji zniknął, logo i teksty w nagłówku są białe. Przyciski w nagłówku ("Delete car", "Sign out") mają biały obrys, więc "Delete car" traci czerwony kolor ostrzegawczy (do decyzji, czy zachować akcent). Ekrany logowania i rejestracji też mają nagłówek. Do zrobienia: tokeny gradientu, plansze desktopowe.

- Ramki w ciemnym motywie: karty i dolne menu mają obrys `#3A444F` (wariant B). Pola, przyciski i przełączniki zostają z jasnym `#EEF2F6`. W jasnym motywie karty i dolne menu mają obrys `#D9DEE5`. Kolor primary zostaje teal (`#0B6E75` jasny, `#3CC4CE` ciemny); warianty zieleni sprawdzone i odrzucone.

- Baner ostrzeżenia o przebiegu: zamiast przycisku "Dismiss" jest ikona krzyżyka (X). Implementacja: przycisk ikonowy `ion-button` z `aria-label="Dismiss"` i obszarem dotyku min. 44 px.

### Podział makiet w Penpot

- Układ w Penpot: cztery strefy z nagłówkami (od x=8000): "Migracja – mobile", "Migracja – desktop", "Przyszłe – mobile", "Przyszłe – desktop". Pary jasny/ciemny leżą obok siebie. Fundamenty i komponenty zostały w dawnym miejscu.
- Zakres migracji (ta zmiana): plansze z prefiksem `[Migracja]`. To dotychczasowe ekrany bez nowych funkcji: harmonogram jako jedna lista, bez zakładek i bez dolnej nawigacji. Na mobile przycisk "Sign out" zostaje w górnym pasku.
- Przyszłe slice (poza tą zmianą): plansze z prefiksem `[Przyszłe: zakładki]` i `[Przyszłe: nawigacja]`. Służą jako szkice, nie blokują migracji.
- Komponenty `Nav` (dolna nawigacja) zostają w bibliotece Penpot na potrzeby slice nawigacji.

## Slice po migracji (każdy z własną makietą i planem)

- Zakładki statusu w harmonogramie: Overdue, Due soon, Upcoming, z licznikami, linią w kolorze statusu i pustym stanem zakładki. Do domknięcia: puste stany Due soon i Upcoming, domyślna zakładka (proponuję pierwszą niepustą), zakładki w stanach generowania i błędu.
- Dolna nawigacja na mobile: unosząca się pigułka (290×56 px, 16 px od dołu, nie na całą szerokość), pięć pozycji: Cars, Schedule, History (historia serwisowa), Costs (kosztorys), Settings (ustawienia). Pozycji "Add" nie ma, bo dublowała przycisk dodawania auta na liście pojazdów; formularz dodawania ma w menu aktywne "Cars". Aktywna pozycja rozwija się z etykietą. Na desktopie nawigacja to stały panel po lewej (240 px): logo, te same pięć pozycji z ikonami, aktywna pozycja na tle w odcieniu teal, na dole dane konta ("Signed in as", e-mail) i "Sign out" (na desktopie sekcji Account nie ma już w Settings); nagłówek z gradientem zaczyna się za panelem, a treść jest wyśrodkowana w pozostałej części. Do domknięcia: ikony z Ionicons.
- Nowe ekrany z nawigacji (każdy to osobny slice z własnym planem, makiety w Penpot): History, Costs i Settings (motyw, przełącznik języka English / Polski, konto i wylogowanie; do ustalenia: czy aplikacja ma w ogóle wersję PL i skąd teksty). Jednostki nie są w Settings: użytkownik wybiera je przy dodawaniu samochodu (przełącznik "Distance units": Kilometres lub Miles, w formularzu dodawania auta; makieta gotowa w `[Przyszłe: nawigacja] Add car`; dojdzie też pole w modelu pojazdu). Costs zależy od zmiany service-cost-entry (koszt w rekordzie serwisowym).
- Konto na mobile: w nagłówku po prawej ikona konta (osoba w kółku), która otwiera stronę Account (sekcja Profile: "Signed in as", e-mail, "Sign out"). Z mobilnego Settings sekcję Account usunięto. Makiety: `[Przyszłe: nawigacja] Account`. Na stronie Account aktywna pozycja dolnego menu to Settings (do potwierdzenia), a ikona konta w nagłówku jest wypełniona.
- Dodawanie rekordu serwisowego jako osobna strona (dziś to rozwijany formularz "Mark as done" w karcie harmonogramu): pola Service (zablokowane, ze źródłem), Service date, Mileage, Cost (opcjonalny, zależy od service-cost-entry), Notes, przyciski Save record i Cancel. Makiety w Penpot: `[Przyszłe: nawigacja] Add service record` (domyślna i z błędami, jasny i ciemny), mobilne i desktopowe (`Desktop – Add service record`). Do ustalenia: skąd się tam wchodzi (z karty harmonogramu i z History).
- Kolejność: najpierw migracja (bez zmian funkcjonalnych), potem zakładki, potem nawigacja z History, Costs i Settings.

## Faza 1: Ionic i fundament

- Doinstalować `@ionic/angular`, skonfigurować `provideIonicAngular` w `app.config.ts`.
- Zaimportować style core Ionic i zmienne motywu w `src/styles.scss`.
- Zdefiniować tokeny jasne i ciemne (`prefers-color-scheme` lub klasa), kolory pilności z kontrastem WCAG AA.
- Zdecydować o trybie nawigacji (ion-router-outlet kontra obecny router) i zachować guardy.

## Faza 2: Komponenty współdzielone

- Przepisać `confirm-dialog` na `ion-alert` lub `ion-modal`.
- Wspólne elementy: nagłówek strony, karta, pusty stan, baner, odznaka statusu, skeleton.
- Reguła projektu: elementy harmonogramu AI muszą nadal pokazywać źródło pozycji.

## Faza 3: Migracja wszystkich ekranów

- Auth, dashboard, lista pojazdów, dodawanie, edycja, harmonogram.
- Formularze na `ion-input`, `ion-select`, `ion-button`; walidacja i obsługa błędów bez zmian (wzorce z `lessons.md`).
- Usunąć `@angular/material` i `mat.theme` po przejściu ostatniego ekranu.

## Faza 4: Testy i weryfikacja

- Poprawić selektory w testach jednostkowych i Playwright.
- `npx prettier --check .`, `npm run build`, `npm test`, `npm run test:e2e`.
- Ręcznie: wszystkie ekrany w trybie jasnym i ciemnym, telefon i desktop, kontrast.
- Kryterium: brak importów Material i brak hexów w `src/app/**/*.scss`.

## Ryzyka

- Zakres "wszystkie ekrany naraz" daje duży diff; proponuję commity per faza.
- Ionic jest mobile-first; układ desktopowy (`--content-max-width`) trzeba zaprojektować w makietach.
- Selektory e2e mogą masowo się zepsuć.

## Poza zakresem

- Logika, Supabase, RLS, `functions/worker.ts`, modele danych.
- Aplikacja natywna (Capacitor) i PWA.
- Nowe funkcje, w tym zakładki harmonogramu, dolna nawigacja i ekrany History, Costs i Settings (osobne slice, patrz wyżej).

## Decyzje Fazy 1

- `@ionic/angular` 9.1.1 i `ionicons` 8.1.1. W wersji 9 główny punkt wejścia `@ionic/angular` jest standalone (komponenty importujemy wprost z `@ionic/angular`, bez osobnego `/standalone`).
- `provideIonicAngular({ mode: 'md' })`: jeden wygląd na każdej platformie, bo design jest własny.
- Style: do `angular.json` dodano `core.css` Ionic oraz `src/theme/tokens.scss`. Pozostałe pliki CSS Ionic (`normalize`, `structure`, `typography`) dojdą razem z pierwszym użyciem `ion-app` w Fazie 3, żeby nie zmieniać wyglądu ekranów Material.
- Tokeny: `--dm-*` (źródło prawdy: Penpot) mapowane na `--ion-*`. Jasne na `:root`, ciemne na `.ion-palette-dark`. `primary-hover` w tokenach jest wartością wyliczoną (do porównania z Penpot).
- Motyw: `ThemeService` (light | dark | system, localStorage `drivemate.theme`, klasa `ion-palette-dark` na `<html>`), uruchamiany w `App`.
- Nawigacja: zostaje Angular Router i obecne guardy; w Fazie 3 `router-outlet` zamieniamy na `ion-router-outlet` w `ion-app`. Bez `ion-tabs` (menu dolne i panel boczny to osobny slice).
- Budżet bundla: początkowy rozmiar rośnie z 507 kB do 679 kB (warning budżetu 500 kB był już wcześniej). Spadnie po usunięciu Material w Fazie 3.

## Progress

### Faza 1: Ionic i fundament

- [x] 1.1 Zależności `@ionic/angular`, `ionicons`
- [x] 1.2 `provideIonicAngular` w `app.config.ts`
- [x] 1.3 `core.css` Ionic i `tokens.scss` w `angular.json`, font Manrope w `index.html`
- [x] 1.4 Tokeny jasne/ciemne zmapowane na `--ion-*`
- [x] 1.5 `ThemeService` + testy
- [x] 1.6 Decyzja o trybie nawigacji (Angular Router + `ion-router-outlet` w Fazie 3)
- [x] 1.7 `npm run build`, `npm test`, `eslint`: bez błędów
- [ ] 1.8 Ręczna weryfikacja w przeglądarce (ekrany Material bez regresji)

## Decyzje Fazy 2

- Nowe komponenty współdzielone w `src/app/shared/`: `page-header` (gradient, link wstecz, tytuł, podtytuł, slot akcji), `status-badge` (biała pigułka, szary obrys, kolorowy tekst), `empty-state`, `banner` (warning/error/info, opcjonalny krzyżyk 44 px), `skeleton-card`, `confirm-modal` (`ion-modal` + `ConfirmModalService`).
- Karta to klasa globalna `.dm-card`; przyciski `ion-button` mają globalnie 44 px, radius 12, 15 px bold; neutralny obrys przez klasę `dm-neutral` (`src/theme/components.scss`).
- Stary `confirm-dialog` (Material) zostaje do Fazy 3. Konsumenci (`vehicle-list`, `schedule-view`) i ich specyfikacje przechodzą na `ConfirmModalService` razem z migracją ekranów, żeby nie dotykać teraz `schedule-view.ts` (ma niezatwierdzone zmiany na `master`).
- Reguła źródła pozycji harmonogramu: komponenty nie renderują pozycji AI, więc reguła będzie egzekwowana w widoku harmonogramu (Faza 3); `status-badge` nie zastępuje podpisu "Source: …".

### Faza 2: Komponenty współdzielone

- [x] 2.1 `page-header`, `status-badge`, `empty-state`, `banner`, `skeleton-card` + testy
- [x] 2.2 `confirm-modal` + `ConfirmModalService` + testy (sukces, błąd, anulowanie)
- [x] 2.3 Globalne style `.dm-card` i `ion-button` (`components.scss`)
- [x] 2.4 `npm run build`, `npm test` (97 zaliczonych), eslint, tsc: bez błędów
- [ ] 2.5 Ręczna weryfikacja wizualna w przeglądarce (po podpięciu w Fazie 3)

## Decyzje Fazy 3

- `ion-app` + `ion-router-outlet` w `app.ts`; `DashboardComponent` to cienka powłoka (`ion-content` + zagnieżdżony `router-outlet`). Przycisk Sign out przeniesiony do nagłówka listy aut.
- Nowe komponenty: `app-field` (etykieta nad kontrolką, błąd/podpowiedź pod), `app-auth-layout` (mobile: gradient u góry, desktop: karta na gradiencie), `NotificationService` (toast zamiast snackbara).
- Pola: `ion-input`/`ion-select`/`ion-textarea` z `fill="outline"` i klasą `dm-field` (obrys 1px, promień 12px).
- Usunięte: `@angular/material`, `@angular/cdk`, `@angular/animations`, stary `confirm-dialog`, ikony i fonty Material, zmienne `--mat-*`/`--color-*`.
- Budżet bundla `initial` podniesiony z 500kB/1MB do 1.25MB/1.5MB: Ionic ma ok. 890 kB surowego JS (ok. 242 kB po kompresji; Material miał 507 kB surowego).

### Faza 3: Migracja ekranów

- [x] 3.1 Powłoka aplikacji, login, signup, lista aut, dodawanie, edycja, harmonogram
- [x] 3.2 Specyfikacje przepięte na `ConfirmModalService`/`NotificationService` (101 testów zaliczonych)
- [x] 3.3 Build, tsc, eslint (pliki zmienione): bez błędów
- [x] 3.4 Ekran logowania sprawdzony w przeglądarce (jasny/ciemny, mobile/desktop)
- [ ] 3.5 Ekrany po zalogowaniu sprawdzone w przeglądarce (wymaga backendu Supabase)
- [ ] 3.6 e2e `critical-journey` (selektor popovera `ion-select`) niezweryfikowany

### Faza 4: Weryfikacja

- [x] 4.1 e2e `critical-journey` przechodzi na lokalnym Supabase (select: klik w host `ion-select`, opcje `ion-select-popover ion-radio`); `seed.spec.ts` zaktualizowany
- [x] 4.2 Ekrany po zalogowaniu sprawdzone w przeglądarce (jasny/ciemny, mobile/desktop); poprawki: brak zawijania tekstu w przyciskach, kolor stanu valid pól, link Edit car pod gradientem
- [x] 4.3 Brak importów Material i kolorów hex w SCSS komponentów
- [x] 4.4 Build, tsc, eslint, 101 testów jednostkowych: bez błędów
- [ ] 4.5 Merge z `master` (konflikt w `schedule-view.ts` przez service-cost-entry)
