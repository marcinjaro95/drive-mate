---
project: 'DriveMate'
version: 3
status: draft
created: 2026-05-23
updated: 2026-12-20
context_type: greenfield
product_type: web-app
target_scale:
  users: medium
  qps: low
  data_volume: small
timeline_budget:
  mvp_weeks: null
  hard_deadline: null
  after_hours_only: true
---

## Vision & Problem Statement

Prywatny właściciel samochodu wie, że auto wymaga serwisu — po prostu nie wie _czego_, _kiedy_ ani _dlaczego_. Odpowiedź istnieje: jest ukryta w instrukcji PDF, rozproszona po forach dotyczących konkretnego modelu albo zamknięta w głowie mechanika, do którego jeszcze nie zadzwonił. Problemem nie jest brak informacji — tylko brak dostępu do niej w momencie, gdy jest potrzebna.

Spostrzeżenie DriveMate: istniejące aplikacje-przypominajki dają właścicielowi surową tabelę czynności serwisowych. To wciąż odczyt dla mechanika. DriveMate idzie o krok dalej — mówi do człowieka, nie do samochodu. Warstwa AI w języku naturalnym tłumaczy harmonogram producenta i historię serwisową auta na jasną, praktyczną odpowiedź: "twoje najbliższe zadanie to X, oto dlaczego, oto czego się spodziewać."

## User & Persona

**Persona główna: właściciel samochodu niebędący mechanikiem**

Nazwa: zwykła dorosła osoba, posiadająca jeden lub dwa samochody osobowe.
Rola: jedyna osoba decydująca o utrzymaniu swojego pojazdu.
Kontekst: nie jest mechanikiem-amatorem; w kwestii faktycznych napraw polega na warsztacie; samodzielnie zarządza swoim czasem i budżetem.
Moment, w którym sięga po DriveMate: stojąc przy ladzie warsztatu i słysząc wycenę serwisu, albo dostając roczne przypomnienie o przeglądzie i zastanawiając się "czy jest coś jeszcze, co powinienem/powinnam zrobić przy okazji?" — nie wiedząc, gdzie szukać odpowiedzi.

## Success Criteria

### Primary

- Użytkownik dodaje samochód (przez VIN lub ręcznie) i w mniej niż 2 minuty otrzymuje spersonalizowany harmonogram konserwacji.

### Secondary

- Historia serwisowa narasta w prosty, czytelny zapis w miarę jak użytkownik oznacza serwisy jako wykonane — dając przedsmak długoterminowej wartości prowadzenia takiej dokumentacji.

### Guardrails

- Użytkownik nigdy nie może zobaczyć ani uzyskać dostępu do danych samochodu innego użytkownika. Pojedynczy błąd izolacji danych trwale niszczy zaufanie.
- Aplikacja nigdy nie może wyświetlić czynności serwisowej bez możliwego do prześledzenia źródła (harmonogram producenta lub rekord serwisowy). Halucynacje AI co do interwałów są gorsze niż brak informacji.

## User Stories

### US-01: Użytkownik dodaje swój samochód i otrzymuje harmonogram konserwacji

- **Given** zalogowany użytkownik, który nie dodał jeszcze żadnego samochodu
- **When** wprowadzi VIN (albo wypełni markę, model, rok, pojemność silnika, rodzaj paliwa)
- **Then** w ciągu 2 minut widzi spersonalizowany harmonogram konserwacji dla tego samochodu

#### Acceptance Criteria

- Harmonogram zawiera co najmniej 5 najbliższych czynności serwisowych z szacowanym przebiegiem lub datą
- Ścieżka VIN automatycznie uzupełnia markę, model, rok, pojemność silnika i rodzaj paliwa, jeśli wyszukiwanie się powiedzie
- Ścieżka ręczna wymaga wypełnienia wszystkich 5 pól przed kontynuacją
- W przypadku braku danych z wyszukiwania VIN wyświetlany jest komunikat o pustym stanie (nie awaria ani pusta strona)

## Functional Requirements

### Vehicle management

- FR-001: Użytkownik może dodać samochód, wpisując jego VIN. Priority: must-have

  > Socrates: Counter-argument considered: "VIN lookup depends on an external API that may be unreliable or costly for MVP." Resolution: kept. VIN to kluczowy wyróżnik produktu — bez niego harmonogram jest tak dokładny, jak to, co użytkownik pamięta o swoim samochodzie.

- FR-002: Użytkownik może dodać samochód ręcznie (marka, model, rok, pojemność silnika, rodzaj paliwa) i wybrać walutę kosztów tego samochodu spośród PLN, EUR i USD (domyślnie PLN). Priority: must-have

  > Socrates: Counter-argument considered: "5 fields adds friction; make/model/year alone might be enough." Resolution: kept. Pojemność i rodzaj paliwa mają kluczowe znaczenie dla trafności harmonogramu — ogólny harmonogram dla 2.0 benzyna jest błędny dla 1.6 diesla.

- FR-003: Użytkownik może usunąć samochód wraz z całą powiązaną historią serwisową. Priority: must-have

  > Socrates: Counter-argument considered: "Delete is one-way — accidental delete loses all history; soft-delete is safer." Resolution: kept as must-have (RODO i autonomia użytkownika tego wymagają). Krok potwierdzenia jest nienegocjowalny; strategia przechowywania danych to otwarte pytanie — patrz Open Questions.

- FR-004: Aplikacja pobiera podstawowe dane pojazdu na podstawie wyszukiwania VIN. Priority: must-have

  > Socrates: Counter-argument considered: "VIN data quality varies by market; EU/Polish VINs may return incomplete data from free APIs." Resolution: kept. Wyszukiwanie VIN to kluczowy wyróżnik produktu. Niezawodność API dla pojazdów z rynku polskiego musi zostać zweryfikowana przed podjęciem decyzji — patrz Open Questions.

- FR-009: Użytkownik może edytować pola samochodu (marka, model, rok, pojemność silnika, rodzaj paliwa, waluta kosztów). Zmiana waluty nie przelicza już zapisanych kwot. Priority: must-have

  > Socrates: Counter-argument considered: "Users can delete and re-add a car to correct mistakes, avoiding the complexity of an edit flow." Resolution: kept. Usunięcie i ponowne dodanie niszczy całą powiązaną historię serwisową — niedopuszczalne ryzyko utraty danych przy korekcie literówki. Edycja musi być nieniszcząca i ograniczona do pięciu pól identyfikacyjnych; VIN jest niezmienny po ustawieniu.

### Maintenance schedule

- FR-005: Użytkownik może zobaczyć wygenerowany przez AI harmonogram konserwacji dla swojego samochodu. Priority: must-have
  > Socrates: Counter-argument considered: "AI may hallucinate intervals, leading to real maintenance harm; a static manufacturer table has higher credibility." Resolution: kept. Guardrail "żadna czynność serwisowa nie jest pokazywana bez możliwego do prześledzenia źródła" jest tu zabezpieczeniem — ryzyko halucynacji jest realne, ale możliwe do opanowania dzięki atrybucji źródła, a nie przez rezygnację z AI.

### Service tracking

- FR-006: Użytkownik może oznaczyć zaplanowaną czynność serwisową jako wykonaną, zapisując datę i przebieg. Priority: must-have

  > Socrates: Counter-argument considered: "Requiring both date AND mileage adds friction — users often don't know exact mileage at service time." Resolution: kept. Oba pola mają kluczowe znaczenie dla przeliczenia harmonogramu. Czy któreś z nich może być opcjonalne, zostaje odłożone do etapu implementacji.

- FR-007: Użytkownik może przeglądać swoje rekordy serwisowe jako listę posortowaną według daty. Priority: nice-to-have

  > Socrates: Counter-argument accepted: "A visual timeline is v2; a simple date-sorted list is sufficient for MVP and faster to build." Resolution: downgraded to nice-to-have and FR reworded from 'chronological timeline' to 'date-sorted list'.

- FR-008: Użytkownik może edytować wcześniej zapisany rekord serwisowy. Priority: nice-to-have
  > Socrates: Counter-argument considered: "Edit creates mutable history, complicating future audit trails." Resolution: kept as nice-to-have. Usunięcie i ponowne dodanie jest akceptowalnym obejściem, jeśli zabraknie czasu.

### Mobile & installability (v2)

- FR-010: Użytkownik może zainstalować DriveMate na ekranie głównym smartfona jako Progressive Web App (ikona aplikacji, launch w trybie standalone, podstawowa powłoka dostępna offline). Priority: must-have

  > Socrates: Counter-argument considered: "A PWA wymaga service workera i manifestu — dodatkowa złożoność, skoro aplikacja jest już responsywna." Resolution: kept. Instalowalność na telefonie to jawne wymaganie użytkownika; Angular ma oficjalny schemat `@angular/pwa`, więc koszt wdrożenia jest niski względem budowy natywnej aplikacji. Nie zmienia to Non-Goals dot. natywnych aplikacji iOS/Android (patrz Non-Goals) — PWA pozostaje instalowalną stroną webową, nie buildem na store.

### Vehicle navigation (v2)

- FR-012: Użytkownik może przełączać się między swoimi zapisanymi samochodami bezpośrednio z głównej nawigacji (na telefonie: dolny pasek kart), bez konieczności powrotu do listy samochodów; kontekst wybranego samochodu (np. widok harmonogramu) utrzymuje się po przełączeniu. Priority: must-have

  > Socrates: Counter-argument considered: "Istniejąca lista 'moje samochody' już pozwala wybrać samochód — osobny przełącznik w menu duplikuje tę funkcję." Resolution: kept. Przy więcej niż jednym samochodzie obecny przepływ wymaga powrotu do listy za każdym razem, co jest tarciem przy codziennym użyciu; przełącznik w menu skraca tę ścieżkę do jednego kliknięcia i zachowuje kontekst aktualnie przeglądanego ekranu.

### Internationalization (v2)

- FR-011: Użytkownik może zmienić język interfejsu w zakładce Ustawienia (FR-017) między polskim (domyślny) a angielskim; cała statyczna treść UI oraz wygenerowany przez AI harmonogram konserwacji i odpowiedzi czatu są dostępne w wybranym języku. Wybór jest zapamiętywany. Priority: must-have

  > Socrates: Counter-argument considered: "Tłumaczenie treści generowanej przez AI podwaja koszt/liczbę wywołań AI i dokłada obowiązek synchronizacji dwóch katalogów tłumaczeń w projekcie solo." Resolution: kept. Dwujęzyczność jest jawnym wymaganiem; wybrany język staje się parametrem promptu AI (harmonogram generowany bezpośrednio w języku docelowym, bez osobnego tłumaczenia maszynowego już wygenerowanej treści), a statyczne UI korzysta ze standardowej biblioteki i18n z jednym źródłem kluczy tłumaczeń.

### AI assistant (v2)

- FR-013: Użytkownik może zadać dowolne pytanie w języku naturalnym dotyczące swojego samochodu (np. "jaki olej pasuje do mojego auta?") i otrzymać odpowiedź wygenerowaną przez AI, opartą na harmonogramie producenta i historii serwisowej tego samochodu. Priority: must-have

  > Socrates: Counter-argument considered: "Swobodny czat ponownie otwiera ryzyko halucynacji, które pierwotny guardrail PRD miał wykluczyć — odpowiedzi czatu są trudniejsze do atrybucji źródłowej niż ustrukturyzowana pozycja harmonogramu." Resolution: kept, z nowym guardrailem rozszerzającym PRD §Guardrails: każda odpowiedź czatu, która podaje konkretny interwał lub czynność serwisową, musi wskazać źródło (harmonogram producenta lub rekord serwisowy) tak samo jak w FR-005; pytania wykraczające poza zakres utrzymania pojazdu (np. porady prawne, bezpieczeństwa) aplikacja grzecznie odrzuca lub przekierowuje, zamiast zgadywać.

### Cost tracking (v2)

- FR-014: Użytkownik może zapisać kwotę kosztu przy oznaczaniu serwisu jako wykonanego lub przy dodawaniu rekordu serwisowego, budując historię kosztów dla danego samochodu; kwota jest wyrażona w walucie wybranej dla tego samochodu (FR-002). Priority: must-have

  > Socrates: Counter-argument considered: "Ręczne wpisywanie kwoty to dodatkowe pole w formularzu, które część użytkowników pominie." Resolution: kept jako must-have, ale pole jest opcjonalne przy zapisie (brak kosztu nie blokuje oznaczenia serwisu jako wykonanego) — spójne z podejściem do daty/przebiegu w FR-006.

- FR-015: Użytkownik może dołączyć zdjęcie paragonu lub faktury do rekordu serwisowego, a aplikacja automatycznie odczyta z niego kwotę i datę (OCR), by wstępnie uzupełnić koszt z FR-014. Priority: nice-to-have

  > Socrates: Counter-argument considered: "Dokładność OCR dla polskojęzycznych paragonów/faktur jest zmienna; samo ręczne wpisanie kosztu (FR-014) jest prostsze i bardziej niezawodne." Resolution: downgraded to nice-to-have. FR-014 (ręczny wpis kosztu) jest ścieżką must-have i działa samodzielnie; OCR to wzbogacenie wygody, wdrażane po ustabilizowaniu ręcznego wpisu — rozpoznany tekst zawsze trafia do tego samego pola, które użytkownik może poprawić ręcznie.

- FR-016: Harmonogram konserwacji samochodu jest prezentowany w trzech zakładkach według statusu pozycji — Zaległe, Nadchodzące, Wykonane — zamiast jednej płaskiej listy; użytkownik przełącza zakładki jednym dotknięciem, a każda pozycja nadal pokazuje źródło. Dodanie rekordu serwisowego (oznaczenie pozycji jako wykonanej) odbywa się w osobnym widoku (własna trasa), a nie w formularzu osadzonym w liście. Priority: must-have

- FR-017: Główna nawigacja zawiera zakładkę Ustawienia, w której użytkownik zmienia: (a) język (FR-011; domyślnie polski, drugi: angielski), (b) motyw wyglądu — jasny / ciemny. Preferencje są zapamiętywane i stosowane przy kolejnym uruchomieniu. Waluta nie jest ustawieniem globalnym — wybiera się ją per samochód przy jego dodawaniu (FR-002). Priority: must-have

## Non-Functional Requirements

- Użytkownik postrzega harmonogram konserwacji jako w pełni załadowany dopiero po zakończeniu dodawania samochodu (bez limitu czasu).
- Aplikacja pozostaje w pełni funkcjonalna na dwóch najnowszych głównych wersjach Chrome, Firefox, Safari i Edge.
- Rekordy samochodów i historia serwisowa jednego użytkownika nigdy nie są odczytywalne ani możliwe do wyliczenia przez żadne inne konto użytkownika.
- Wszystkie ekrany dostępne dla użytkownika są użyteczne na przeglądarce mobilnej średniej klasy przy szerokości widoku 375 px, bez przewijania poziomego.
- Aplikacja jest projektowana mobile-first: telefon jest domyślnym urządzeniem, desktop jest drugorzędny. Główna nawigacja to dolny pasek kart (obsługa jednym kciukiem), cele dotykowe są odpowiednio duże, a interfejs uwzględnia safe-area.
- Interfejs buduje się na bibliotece Ionic (zastępuje Angular Material) w nowoczesnym, minimalistycznym stylu zorientowanym na UX; zmiana dotyczy wyłącznie warstwy prezentacji i nie osłabia guardraili izolacji danych ani atrybucji źródła.
- Język interfejsu i treści generowanych przez AI: domyślnie polski, opcjonalnie angielski (zmiana w Ustawieniach). Motyw jasny i ciemny muszą spełniać czytelność tekstu we wszystkich ekranach.

## Business Logic

Na podstawie specyfikacji samochodu (marka, model, rok, pojemność silnika, rodzaj paliwa) oraz zarejestrowanej historii serwisowej, DriveMate ustala, które czynności konserwacyjne są zaległe, wkrótce wymagane lub nadchodzące — i przedstawia je w kolejności pilności.

Reguła korzysta z trzech kategorii danych wejściowych widocznych dla użytkownika: pól identyfikacyjnych samochodu (zapisanych przy dodawaniu samochodu), dziennika zdarzeń serwisowych oznaczonych przez użytkownika jako wykonane (każde opatrzone datą i przebiegiem) oraz aktualnie podanego przez użytkownika przebiegu lub bieżącej daty jako punktu odniesienia "teraz". Wynikiem jest uszeregowana lista czynności konserwacyjnych, w której każda pozycja ma etykietę pilności (zaległa / wkrótce wymagana / nadchodząca) oraz szacowaną datę lub przebieg następnego terminu. Użytkownik napotyka ten wynik od razu po dodaniu samochodu (harmonogram "na zimno", bez historii) oraz przy każdej kolejnej sesji, gdy zarejestrowano już zdarzenia serwisowe (harmonogram przelicza się na podstawie historii).

## Access Control

Uwierzytelnianie: e-mail + hasło lub OAuth. Użytkownicy zakładają konto; ich rekordy samochodów i historia serwisowa są przechowywane po stronie serwera i dostępne z dowolnego urządzenia.

Model ról: płaski. Każdy uwierzytelniony użytkownik widzi tylko samochody, które sam dodał. Brak współdzielenia, brak poziomu administratora, brak podziału na widza/właściciela w MVP.

Stan niezalogowany: wszystkie trasy są zabezpieczone uwierzytelnianiem. Niezalogowany odwiedzający jest przekierowywany do logowania/rejestracji.

## Non-Goals

- Brak natywnej aplikacji mobilnej na sklepy iOS/Android. Instalowalna aplikacja webowa (PWA, FR-010) pokrywa potrzebę "ikony na telefonie" bez buildu natywnego ani procesu publikacji w sklepach.
- Brak integracji OBD. Brak diagnostyki na żywo przez czytniki Bluetooth lub USB. Całe wprowadzanie danych jest ręczne.
- Brak współdzielenia wieloużytkownikowego ani zarządzania flotą. Brak udostępniania rekordu samochodu mechanikowi lub członkowi rodziny. Tylko model jednoużytkownikowy, płaski.
- Brak panelu administracyjnego ani kont wielorolowych. Brak interfejsu back-office do zarządzania użytkownikami.
- Brak gwarancji działania offline-first. Instalowalność PWA (FR-010) daje ikonę i powłokę startową offline, ale aplikacja nadal wymaga aktywnego połączenia z internetem do odczytu/zapisu danych; brak pełnej strategii local-first ani synchronizacji w tle.
- Brak certyfikacji zgodności poza podstawowym RODO. Brak certyfikacji SOC 2, ISO 27001 ani formalnej certyfikacji dostępności (accessibility).
- Brak języków innych niż polski i angielski (FR-011). Rozszerzenie na kolejne języki jest poza zakresem, dopóki nie pojawi się konkretny sygnał popytu. Brak globalnej zmiany waluty (waluta jest per samochód) oraz brak automatycznego przeliczania kosztów między walutami po kursie.

> Zmiana względem v1: "brak interfejsu czatu AI" oraz "brak kalkulatora kosztów / OCR faktur" były tu wymienione jako odłożone do v2 — teraz są w zakresie jako FR-013 (AI assistant) oraz FR-014/FR-015 (cost tracking). Historia tej decyzji zostaje w `context/foundation/archive/` (poprzednia wersja PRD).

## Open Questions

1. **Które API do wyszukiwania VIN niezawodnie obsługuje pojazdy z rynku polskiego (UE)?** — Owner: user. Block: yes (FR-001 i FR-004 od tego zależą; zweryfikować przed zobowiązaniem się do integracji z konkretnym API). Kompletność danych w darmowych planach dla VIN-ów z UE różni się znacząco między dostawcami.
2. **Soft-delete czy hard-delete przy usuwaniu samochodu (FR-003)?** — Owner: user. Block: no (okno dialogowe z potwierdzeniem wystarcza na v1; strategię przechowywania danych można ustalić na etapie implementacji). Soft-delete jest bezpieczniejszy przy przypadkowym usunięciu; hard-delete jest prostszy.
3. **Czy przebieg jest opcjonalny przy oznaczaniu serwisu jako wykonanego (FR-006)?** — Owner: user. Block: no (szczegół implementacyjny; można ustalić na etapie projektowania UI). Uczynienie przebiegu opcjonalnym zmniejsza tarcie, ale osłabia dokładność przeliczania harmonogramu.
4. **Którą bibliotekę i18n przyjąć dla Angulara (wbudowane `@angular/localize` vs biblioteka runtime jak `ngx-translate`/`transloco`)?** — Owner: team. Block: no (wybór należy do `/10x-plan`). Przełączanie języka w Ustawieniach bez przeładowania strony przemawia za biblioteką runtime.
5. **Czy harmonogram AI w drugim języku jest generowany równolegle przy dodaniu samochodu, czy leniwie przy pierwszym przełączeniu języka?** — Owner: team. Block: no (FR-011/FR-005; wpływa na koszt wywołań AI i responsywność).
6. **Który dostawca/biblioteka OCR obsłuży polskie paragony i faktury dla FR-015?** — Owner: user. Block: no (FR-015 jest nice-to-have i można ją zaplanować po walidacji FR-014; wybór dostawcy to zadanie dla `/10x-research` przy planowaniu tej konkretnej zmiany). Jakość OCR dla polskich paragonów drukarek fiskalnych bywa niska u ogólnych dostawców OCR.
7. **Czy przełącznik pojazdu w nawigacji (FR-012) zastępuje obecny ekran listy "moje samochody", czy współistnieje z nim?** — Owner: user. Block: no (nie blokuje planowania FR-012, ale wpływa na zakres zmiany UI). Rozstrzygnięte 2026-12-20: nawigacja główna to dolny pasek kart.
   7a. ~~**Jakie statusy i zakładki ma mieć harmonogram (FR-016)?**~~ — Rozstrzygnięte 2026-12-20: trzy zakładki — Zaległe, Nadchodzące, Wykonane. Pozostaje do ustalenia w `/10x-plan`, czy "zaległe" liczone jest z daty, przebiegu czy obu (Business Logic).
8. **Jakie waluty są dostępne przy dodawaniu samochodu i czy zmiana waluty jest dozwolona przy istniejących kosztach?** — Owner: user. Block: no. Rozstrzygnięte 2026-12-20: dostępne PLN, EUR, USD (domyślnie PLN). Do potwierdzenia w `/10x-plan`: zmiana waluty w edycji dozwolona bez przeliczania, z ostrzeżeniem w UI.
