# REZ-101: Lista zmian w plikach

Ścieżki są podane względem katalogu głównego klonu warsztatowego.

## Zmień `repos/rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomsController.cs`

Dodaj `TimeProvider time` do konstruktora głównego `RoomsController(Db db)`. `TimeProvider` jest zarejestrowany w `Program.cs`, a testy podmieniają go na `ApiFactory.Clock`.

W `List` dołącz `offices` (`JOIN`) i dodaj `time_zone` do `RoomRow`. Zapytanie czyta dziś tylko `rooms`, więc `RoomRow` nie ma strefy. Użyj aliasów, bo `id` i `name` istnieją w obu tabelach. Strefę zamień na `TimeZoneInfo` przez `FindSystemTimeZoneById`, jak w `Availability`.

`FinanceWeek.LocalDay(DateTimeOffset instant, TimeZoneInfo zone)` zwraca `DateOnly` (lokalny dzień), a nie chwilę `DateTime` w UTC. Nie jest to więc początek tygodnia. `FollowingMidnightUtc(DateOnly, TimeZoneInfo)` zwraca `DateTimeOffset` (północ), nie 06:00. Granice tygodnia (poniedziałek 06:00, włącznie, do następnego poniedziałku 06:00, wyłącznie) trzeba potwierdzić w bibliotece albo policzyć w aplikacji (patrz „Do potwierdzenia" w `REZ-101.md`). Do SQL przekaż je jako UTC przez `DateTimeOffset.UtcDateTime` i porównaj z `starts_at_utc` (`>= @start AND < @end`, `status='confirmed'`). Zaktualizuj istniejący typ odpowiedzi `Room` zwracany przez `List`. Nie używaj `OccupancyWindow.ForOffice` (tydzień od 00:00).

## Zmień `repos/rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomModels.cs`

Dodaj `weekly_booking_count` (`int`) jako kolejny parametr rekordu `Room`, w stylu snake_case jak pozostałe pola. `Room` jest używany tylko w `RoomsController.List`, więc to jedyne miejsce do dostosowania konstruktora. Nie zmieniaj typów używanych przez pozostałe trasy.

## Dodaj `repos/rezerwo-app/api/tests/Rezerwo.Api.Tests/WeeklyRoomCountTests.cs`

Użyj stałego zegara dla Warszawy i Lizbony. Sprawdź obie granice tygodnia, anulowane rezerwacje, liczniki zerowe i oba filtry sal.
