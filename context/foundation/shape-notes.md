---
project: 'DriveMate'
context_type: greenfield
created: 2026-05-23
updated: 2026-05-23
checkpoint:
  current_phase: 8
  phases_completed: [1, 2, 3, 4, 5, 6, 7]
  gray_areas_resolved:
    - topic: 'pain type'
      decision: "data trapped in PDFs/manuals + decision paralysis (don't know what to prioritise)"
    - topic: 'differentiator insight'
      decision: 'AI that speaks to a non-mechanic — translates raw service data into approachable, human-readable guidance'
    - topic: 'primary persona'
      decision: 'everyday private car owner, one or two cars, non-mechanic'
    - topic: 'auth model'
      decision: 'email + password or OAuth; server-side account; cross-device sync'
    - topic: 'role model'
      decision: 'flat — every user sees only their own cars; no sharing, no admin for MVP'
    - topic: 'MVP scope'
      decision: 'VIN lookup + AI-generated schedule + service tracking; AI chat moved to v2'
    - topic: 'timeline'
      decision: '3 weeks after-hours; within threshold, no acknowledgment block needed'
    - topic: 'product type'
      decision: 'web-app'
    - topic: 'target scale'
      decision: 'medium (dozens to ~100 users at launch)'
    - topic: 'deadline'
      decision: 'no hard deadline; after-hours work only'
  frs_drafted: 8
  quality_check_status: accepted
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

- FR-002: Użytkownik może dodać samochód ręcznie (marka, model, rok, pojemność silnika, rodzaj paliwa). Priority: must-have

  > Socrates: Counter-argument considered: "5 fields adds friction; make/model/year alone might be enough." Resolution: kept. Pojemność i rodzaj paliwa mają kluczowe znaczenie dla trafności harmonogramu — ogólny harmonogram dla 2.0 benzyna jest błędny dla 1.6 diesla.

- FR-003: Użytkownik może usunąć samochód wraz z całą powiązaną historią serwisową. Priority: must-have

  > Socrates: Counter-argument considered: "Delete is one-way — accidental delete loses all history; soft-delete is safer." Resolution: kept as must-have (RODO i autonomia użytkownika tego wymagają). Implementation note: krok potwierdzenia jest nienegocjowalny; soft-delete kontra hard-delete to otwarte pytanie do projektowania na dalszym etapie.

- FR-004: Aplikacja pobiera podstawowe dane pojazdu na podstawie wyszukiwania VIN. Priority: must-have
  > Socrates: Counter-argument considered: "VIN data quality varies by market; EU/Polish VINs may return incomplete data from free APIs." Resolution: kept. Wyszukiwanie VIN to kluczowy wyróżnik produktu. Niezawodność API dla pojazdów z rynku polskiego powinna zostać zweryfikowana przed zobowiązaniem się do konkretnego dostawcy — patrz Open Questions.

### Maintenance schedule

- FR-005: Użytkownik może zobaczyć wygenerowany przez AI harmonogram konserwacji dla swojego samochodu. Priority: must-have
  > Socrates: Counter-argument considered: "AI may hallucinate intervals, leading to real maintenance harm; a static manufacturer table has higher credibility." Resolution: kept. Guardrail "żadna czynność serwisowa nie jest pokazywana bez możliwego do prześledzenia źródła" jest tu zabezpieczeniem — ryzyko halucynacji jest realne, ale możliwe do opanowania dzięki atrybucji źródła, a nie przez rezygnację z AI.

### Service tracking

- FR-006: Użytkownik może oznaczyć zaplanowaną czynność serwisową jako wykonaną, zapisując datę i przebieg. Priority: must-have

  > Socrates: Counter-argument considered: "Requiring both date AND mileage adds friction — users often don't know exact mileage at service time." Resolution: kept. Oba pola mają kluczowe znaczenie dla przeliczenia harmonogramu (następny termin). Jedno z nich mogłoby być opcjonalne — odłożone do etapu implementacji.

- FR-007: Użytkownik może przeglądać swoje rekordy serwisowe jako listę posortowaną według daty. Priority: nice-to-have

  > Socrates: Counter-argument accepted: "A visual timeline is v2; a simple date-sorted list is sufficient for MVP and faster to build." Resolution: downgraded to nice-to-have and FR reworded from 'chronological timeline' to 'date-sorted list'.

- FR-008: Użytkownik może edytować wcześniej zapisany rekord serwisowy. Priority: nice-to-have
  > Socrates: Counter-argument considered: "Edit creates mutable history, complicating future audit trails." Resolution: kept as nice-to-have. Usunięcie i ponowne dodanie jest akceptowalnym obejściem, jeśli zabraknie czasu.

## Non-Functional Requirements

- Użytkownik postrzega harmonogram konserwacji jako w pełni załadowany dopiero po zakończeniu dodawania samochodu (bez limitu czasu).
- Aplikacja pozostaje w pełni funkcjonalna na dwóch najnowszych głównych wersjach Chrome, Firefox, Safari i Edge.
- Rekordy samochodów i historia serwisowa jednego użytkownika nigdy nie są odczytywalne ani możliwe do wyliczenia przez żadne inne konto użytkownika.
- Wszystkie ekrany dostępne dla użytkownika są użyteczne na przeglądarce mobilnej średniej klasy przy szerokości widoku 375 px, bez przewijania poziomego.

## Business Logic

Na podstawie specyfikacji samochodu (marka, model, rok, pojemność silnika, rodzaj paliwa) oraz zarejestrowanej historii serwisowej, DriveMate ustala, które czynności konserwacyjne są zaległe, wkrótce wymagane lub nadchodzące — i przedstawia je w kolejności pilności.

Reguła korzysta z trzech kategorii danych wejściowych widocznych dla użytkownika: pól identyfikacyjnych samochodu (zapisanych przy dodawaniu samochodu), dziennika zdarzeń serwisowych oznaczonych przez użytkownika jako wykonane (każde opatrzone datą i przebiegiem) oraz aktualnie podanego przez użytkownika przebiegu lub bieżącej daty jako punktu odniesienia "teraz". Wynikiem jest uszeregowana lista czynności konserwacyjnych, w której każda pozycja ma etykietę pilności (zaległa / wkrótce wymagana / nadchodząca) oraz szacowaną datę lub przebieg następnego terminu. Użytkownik napotyka ten wynik od razu po dodaniu samochodu (harmonogram "na zimno", bez historii) oraz przy każdej kolejnej sesji, gdy zarejestrowano już zdarzenia serwisowe (harmonogram przelicza się na podstawie historii).

## Access Control

Uwierzytelnianie: e-mail + hasło lub OAuth. Użytkownicy zakładają konto; ich rekordy samochodów i historia serwisowa są przechowywane po stronie serwera i dostępne z dowolnego urządzenia.

Model ról: płaski. Każdy uwierzytelniony użytkownik widzi tylko samochody, które sam dodał. Brak współdzielenia, brak poziomu administratora, brak podziału na widza/właściciela w MVP.

Stan niezalogowany: wszystkie trasy są zabezpieczone uwierzytelnianiem. Niezalogowany odwiedzający jest przekierowywany do logowania/rejestracji.

## Non-Goals

- Brak interfejsu czatu AI w v1. Pytania i odpowiedzi w języku naturalnym ("jaki olej do mojego samochodu?") są odłożone do v2. MVP ma najpierw udowodnić sens rdzenia harmonogram + śledzenie serwisów.
- Brak natywnej aplikacji mobilnej. Responsywna aplikacja webowa wystarcza dla MVP; buildy iOS/Android są poza zakresem.
- Brak integracji OBD. Brak diagnostyki na żywo przez czytniki Bluetooth lub USB. Całe wprowadzanie danych jest ręczne.
- Brak kalkulatora kosztów lub OCR faktur. Parsowanie paragonów za naprawy lub zdjęć faktur jest poza zakresem.
- Brak współdzielenia wieloużytkownikowego ani zarządzania flotą. Brak udostępniania rekordu samochodu mechanikowi lub członkowi rodziny. Tylko model jednoużytkownikowy, płaski.
- Brak panelu administracyjnego ani kont wielorolowych. Brak interfejsu back-office do zarządzania użytkownikami w v1.
- Brak gwarancji działania offline-first. Aplikacja wymaga aktywnego połączenia z internetem; brak strategii local-first ani synchronizacji.
- Brak certyfikacji zgodności poza podstawowym RODO. Brak certyfikacji SOC 2, ISO 27001 ani dostępności (accessibility) w v1.

## Open Questions

1. **Które API do wyszukiwania VIN niezawodnie obsługuje pojazdy z rynku polskiego (UE)?** — Owner: user. Block: yes (FR-001 i FR-004 od tego zależą; zweryfikować przed zobowiązaniem się do integracji z konkretnym API). Kompletność danych w darmowych planach dla VIN-ów z UE różni się znacząco.
2. **Soft-delete czy hard-delete dla FR-003 (usuwanie samochodu)?** — Owner: user. Block: no (okno dialogowe z potwierdzeniem wystarcza na v1; strategię przechowywania danych można ustalić na etapie implementacji). Soft-delete jest bezpieczniejszy przy przypadkowym usunięciu; hard-delete jest prostszy.
3. **Czy data lub przebieg jest opcjonalny przy oznaczaniu serwisu jako wykonanego (FR-006)?** — Owner: user. Block: no (szczegół implementacyjny; można ustalić na etapie projektowania UI). Uczynienie przebiegu opcjonalnym zmniejsza tarcie, ale osłabia dokładność przeliczania harmonogramu.

## Quality cross-check

Wszystkie pięć elementów greenfield obecnych przy przekazaniu:

| Element                            | Status                                  |
| ------------------------------------ | ------------------------------------------ |
| Access Control                     | obecny                                     |
| Business Logic (one-sentence rule) | obecna                                     |
| Project artifacts                  | obecne                                     |
| Timeline-cost acknowledged         | obecne (3 tygodnie — w granicach progu)    |
| Non-Goals                          | obecne                                     |

quality_check_status: accepted

## Forward: tech-stack

- Przy ~10 000 użytkowników, wywołania harmonogramu AI dla każdej kombinacji modelu/rocznika mocno by się powtarzały — warstwa cache per model/wariant stałaby się istotna w tej skali. Warto to odnotować przy wyborze stacku.
- Niezawodność wyszukiwania VIN dla rynku polskiego (UE): darmowe opcje API różnią się znacząco kompletnością danych. Weryfikacja konkretnego API to warunek wstępny przed zobowiązaniem się do niej; patrz Open Questions.
