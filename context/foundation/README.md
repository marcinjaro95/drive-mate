# Foundation Docs

Żywe dokumenty międzyzmianowe, obejmujące wiele zmian. Każdy projekt wybiera, których dokumentów foundation potrzebuje (np. wymagania produktowe, tech-stack, roadmapa, słowniczek, test-stack). Dokumenty foundation są własnością skilli, które je czytają i zapisują; ten README opisuje konwencje wspólne dla wszystkich z nich.

## Konwencja aktualizacji

**Edytuj w miejscu.** Dokumenty foundation ewoluują przez cały cykl życia projektu. Gdy coś zmienia się przyrostowo (nowa zależność, doprecyzowany cel produktowy, przesunięty kamień milowy), edytuj istniejący plik. Nie twórz kopii z datami w nazwie.

## Konwencja archiwizacji

Gdy dokument foundation zostaje w całości zastąpiony — nowym podejściem, a nie doprecyzowany — przenieś go do `foundation/archive/YYYY-MM-DD-<doc>.md` i zapisz zastępnik pod oryginalną ścieżką. Folder archiwum jest zapisem historycznym; nic nie czyta z niego rutynowo.

## Anti-pattern

**Nie** umieszczaj tu dokumentów przypisanych do pojedynczej zmiany. Wszystko związane z jedną zmianą (jej plan, badania, przegląd) należy do `context/changes/<change-id>/`. Foundation jest dla tego, co przetrwa dłużej niż pojedyncza zmiana.
