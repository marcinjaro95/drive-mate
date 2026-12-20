# Lessons Learned

> Append-only register of recurring rules and patterns. Re-read at start by /10x-frame, /10x-research, /10x-plan, /10x-plan-review, /10x-implement, /10x-impl-review.

## Two error contracts in core services

**Context**: src/app/core/ — AuthService vs VehicleService / ServiceRecordService

**Problem**: AuthService.signIn/signUp zwraca błąd jako wartość (AuthError | null); serwisy danych rzucają wyjątek przy błędzie. Osoby wywołujące oba muszą obsługiwać błędy na dwa różne sposoby, co tworzy ciche rozjeżdżanie się konwencji, które narasta z czasem.

**Rule**: Serwisy danych (VehicleService, ServiceRecordService) rzucają wyjątek przy błędzie; AuthService zwraca AuthError | null; komponenty łapią rzucone błędy i ustawiają sygnały Angulara. Nie wprowadzać trzeciego wzorca (ciche połykanie błędu, łańcuch promise'ów, callback).

**Applies to**: Każdy nowy serwis dodany pod src/app/core/ oraz każdy komponent pod src/app/vehicles/ lub src/app/shared/, który wywołuje te serwisy.
