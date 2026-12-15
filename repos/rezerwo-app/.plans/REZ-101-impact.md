# REZ-101: Mapa wpływu zmiany początku tygodnia

Ścieżki są podane względem katalogu `repos/` w klonie warsztatowym. Numery wierszy dotyczą stanu plików z chwili sporządzenia mapy.

## Co się zmienia

REZ-101 wprowadza w API tydzień biura liczony od poniedziałku 06:00 czasu lokalnego (źródło według planu: OpenWiki, wiki `workshop`, `openwiki/week-policy.md`, sekcja `finance-week`). Pozostałe miejsca w trzech repozytoriach, które definiują tydzień, używają dziś poniedziałku 00:00, tygodnia ISO albo granicy doby kalendarzowej. Poniżej opisuję, gdzie ta różnica ma skutek.

Treści reguły 06:00 w OpenWiki nie weryfikowałem w tym przeglądzie. Opieram się na tym, co zapisano w planie.

## Jak powstała mapa

Każde z trzech repozytoriów przejrzał osobny subagent (model haiku), tylko do odczytu. Nie uruchamiano testów ani buildów. Nie czytano `.env*`, `*.db` ani `backup/`. `api/lib/Rezerwo.Finance.Weeks.dll` nie był czytany ani dekompilowany.

Kolumna „Weryf." przy ustaleniach:

- **✔**: sam sprawdziłem w kodzie po raportach subagentów.
- **A**: ustalenie z raportu subagenta, którego nie sprawdzałem osobiście. Część z nich potwierdza też plan albo wcześniejsza wersja tej mapy.

## Ustalenia

### rezerwo-app

| Plik | Symbol | Skutek zmiany | Weryf. |
|---|---|---|---|
| `rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomsController.cs` (l. 11-44) | `RoomsController`, `List` | Jedyny kod produkcyjny, który REZ-101 zmienia. Konstruktor ma tylko `Db db`. Zapytanie czyta wyłącznie `rooms` (bez strefy biura). Wynik to leniwy `Select` zwracany z metody, w której połączenie `c` jest zamykane przez `await using`. Liczniki trzeba więc policzyć przed `return`, a nie wewnątrz `Select`. | ✔ |
| `rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomsController.cs` (l. 78-86) | `RoomRow` | Brak pola `time_zone`. Trzeba je dodać razem z `JOIN offices`. | ✔ |
| `rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomsController.cs` (l. 46-75, szczeg. 61-62) | `Availability` | Liczy dobę lokalną przez `FinanceWeek.LocalDay` i `FollowingMidnightUtc`. Nie używa tygodnia, więc zmiana jej nie dotyka, o ile nie zmieni się biblioteka `FinanceWeek`. | ✔ |
| `rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomModels.cs` (l. 3-11) | `Room` | Nowe pole zmienia kształt odpowiedzi `GET /rooms`. `new Room(` występuje tylko w `RoomsController.cs:35`. | A (konstruktor ✔) |
| `rezerwo-app/api/src/Rezerwo.Api/Rooms/OccupancyWindow.cs` (l. 5-12) | `OccupancyWindow.ForOffice` | Drugi, niezależny kod liczący tydzień biura: od poniedziałku 00:00 czasu lokalnego. Wywołują go tylko `OccupancyWindowTests` (l. 13-14). REZ-101 go nie dotyka, więc w projekcie będą dwie definicje tygodnia. | ✔ (wywołania) |
| `rezerwo-app/api/tests/Rezerwo.Api.Tests/OccupancyWindowTests.cs` | `Office_local_midnight_rotates_the_bucket` | Zakłada rotację tygodnia o północy w Warszawie (`2026-12-13T23:00:00Z`). Przestanie przechodzić tylko wtedy, gdy ktoś zmieni `ForOffice` na 06:00. Plan tego nie przewiduje. | ✔ (dane testu) |
| `rezerwo-app/api/src/Rezerwo.Api/Maintenance/OccupancyCacheKey.cs` | `OccupancyCacheKey.ForOffice` | Trzecia definicja tygodnia: poniedziałek liczony od epoki `2025-01-06`, bez strefy biura i bez godziny. Brak wywołań w trzech repozytoriach. Zmiana go nie dotyczy. | ✔ |
| `rezerwo-app/api/src/Rezerwo.Api/Billing/BookingExportKey.cs` | `BookingExportKey.Build` | Tydzień ISO (`ISOWeek`) dla lokalnej daty startu, czyli poniedziałek 00:00. Brak wywołań w trzech repozytoriach. Zmiana go nie dotyczy. | ✔ (brak wywołań) |
| `rezerwo-app/web/apps/admin/components/occupancy-caption.ts` | `occupancyCaption` | Tydzień od poniedziałku w UTC, bez strefy biura i bez 06:00. Brak wywołań w trzech repozytoriach. Zmiana go nie dotyka. | ✔ |
| `rezerwo-app/api/tests/Rezerwo.Api.Tests/HttpSmokeTests.cs` | `Seeded_http_endpoints_do_not_return_server_errors`, `Lisbon_room_availability_resolves_office_time_zone` | Sprawdzają status 200 dla `/rooms` i `/rooms?officeId=2`, nie treść JSON. Wyłapią błąd 500 na nowej ścieżce kodu (strefa, `TimeProvider`), ale nie złe liczniki. | A |
| `rezerwo-app/api/tests/Rezerwo.Api.Tests/ApiFactory.cs` (l. 16-18, 26-27) | `ApiFactory.Clock` | `FakeTimeProvider` z `2026-12-01T09:00:00Z` podmienia `TimeProvider`. Wywołań `AdjustTime` w repozytorium: 0 trafień. | A |
| `rezerwo-app/api/src/Rezerwo.Api/Program.cs` (l. 30-35) | rejestracja `TimeProvider`, `MigrateAsync`, `SeedAsync` | Seed uruchamia się przy budowie hosta i używa zegara z tej chwili. Zmiana `Clock` po utworzeniu klienta nie zmieni danych z seeda. | A |
| `rezerwo-app/api/src/Rezerwo.Api/Infrastructure/SqliteExtensions.cs` (l. 122-148) | `SeedAsync` | Przy zegarze `2026-12-01T09:00:00Z` dodaje 20 potwierdzonych rezerwacji dla sal 1-5 (po 4) na 2-6 grudnia o 9, 11, 13, 15 UTC. Wpadają do licznika tygodnia Warszawy zaczynającego się 2026-11-30. Granica 06:00 nie zmienia tych liczników względem 00:00, bo żadna rezerwacja seeda nie leży między 00:00 a 06:00 w poniedziałek. Seed nie sprawdza więc granicy. Rezerwacje historyczne (listopad) nie wpadają w ten tydzień. Sale 7-9 (Lizbona) nie mają rezerwacji w seedzie. | A (zgodne z planem) |
| `rezerwo-app/api/src/Rezerwo.Api/Bookings/BookingService.cs` (l. 40-44) | `Create` | Odrzuca rezerwacje poza godzinami pracy biura 08:00-20:00 (`outside_office_hours`). Rezerwacje na granicy 06:00 z planu nie przejdą przez `POST /bookings`. Testy muszą wstawiać wiersze bezpośrednio do SQLite. `InsertBooking` w `SqliteExtensions.cs` jest prywatne, a innego helpera subagent nie znalazł. | A |
| `rezerwo-app/web/packages/api-client/src/index.ts` (l. 51-53, 76) | `mapRoom`, `getRooms` | `mapRoom` kopiuje tylko znane pola, więc nowe pole z API jest ignorowane. `index.test.ts:22` sprawdza tylko URL. UI z licznikiem jest poza zakresem REZ-101. | A |
| `rezerwo-app/tickets/REZ-100.md` | Story 1, „Później w tym story" | Osobne zadanie ma zapewnić, że licznik i raport tygodniowy pokazują tę samą liczbę dla tej samej sali i tygodnia. Wskazuje `rezerwo-reports/definicje.md` jako definicję, a ta dziś mówi o 00:00. | A (z wcześniejszej wersji mapy) |
| `rezerwo-app/context/foundation/zlote-reguly.md` | reguła 3 | Nie definiuje początku tygodnia. Ogranicza rezerwacje do godzin pracy biura 08:00-20:00 w jego strefie. | A (z wcześniejszej wersji mapy) |
| `rezerwo-app/api/src/Rezerwo.Api/Bookings/RecurrenceSlot.cs`, `Billing/BillingService.cs` | `NextWeeklyOccurrence`, zapytania z `strftime('%Y-%m', ...)` | `AddDays(7)` bez pojęcia początku tygodnia oraz rozliczenie miesięczne. Zmiana ich nie dotyczy. | A (z wcześniejszej wersji mapy) |

Dodatkowo: w `rezerwo-app` nie znaleziono plików snapshotów (`.snap`, `__snapshots__`, `*.verified.*`) (A).

### rezerwo-e2e

| Plik | Symbol | Skutek zmiany | Weryf. |
|---|---|---|---|
| `rezerwo-e2e/tests/api-rooms.spec.ts` (l. 3-24, szczeg. 13-23) | test „GET /rooms zwraca uzgodniony zestaw pól sali" | Porównuje `Object.keys(room).sort()` z dokładną listą 7 pól (`capacity`, `equipment`, `hourly_rate_minor`, `id`, `is_active`, `name`, `office_id`). Dodanie `weekly_booking_count` (lub innej nazwy) sprawi, że `toEqual` zawiedzie dla każdej sali. Test nie sprawdza wartości pola, więc nie wykryje złego licznika ani złej granicy tygodnia. | A |
| `rezerwo-e2e/playwright.config.ts` (l. 6, 23-25) | warunek tworzący projekt `api` | Projekt `api` powstaje tylko, gdy ustawiono `REZERWO_API_URL`. Bez niej test kontraktu się nie uruchamia i rozbieżność nie wyjdzie. | A |
| `rezerwo-e2e/tests/booking.spec.ts`, `tests/admin-rooms.spec.ts` | oba pliki | Nie zawierają asercji na dni ani tygodnie ani wywołań API. `admin-rooms.spec.ts` sprawdza nagłówki Sala/Pojemność/Stawka/Wyposażenie, a REZ-101 nie dodaje kolumny w UI. Wpływu nie widać. | A |
| `rezerwo-e2e/tests/fixtures/occupancy-response.ts` | `occupancyAt`, `occupancyResponse` | Koduje granicę poniedziałku 00:00 w Warszawie (`2026-12-13T23:00:00Z`) i pole `bookings_in_week`. Brak importów w repozytorium. | A |
| `rezerwo-e2e/tests/fixtures/dashboard-calendar.ts`, `finance-csv.ts`, `recurring-booking.ts`, `admin-kpi.json`, `tests/support/booking-summary.ts` | `dashboardCalendar`, `financeCsv`, `weeklySeries`, `ledgerBucket` itd. | Opierają się na poniedziałku jako pierwszym dniu tygodnia i granicy doby (`ledgerBucket` liczy poniedziałek od północy). Brak importów, więc nie wpływają na wyniki. Jeśli ktoś je podłączy, mogą wprowadzić granicę 00:00. | A |
| `rezerwo-e2e` (całe repozytorium) | konfiguracja CI | Nie ma katalogu `.github` ani innej konfiguracji CI. | A |

### rezerwo-reports

| Plik | Symbol | Skutek zmiany | Weryf. |
|---|---|---|---|
| `rezerwo-reports/definicje.md` (l. 3, 7, 11, 23) | sekcje „Week" i „Bookings in a week" | Definiuje tydzień jako poniedziałek 00:00 do końca niedzieli w strefie biura. Dokument stwierdza też, że systemy pokazujące te liczby mają dawać te same wyniki. Jest to bezpośrednia sprzeczność z regułą 06:00. Ten sam plik każe nazywać pole w API i eksportach `bookings_in_week`, a plan REZ-101 używa `weekly_booking_count`. | A |
| `rezerwo-reports/raport_tygodniowy.py` (l. 20-25) | `_week_bounds` | Granice tygodnia to `datetime.combine(monday, time.min, ...)` (l. 22) i `datetime.combine(next_monday, time.min, ...)` (l. 24). Granica jest o 00:00. | ✔ |
| `rezerwo-reports/raport_tygodniowy.py` (l. 63-65) | `rows_for_report` | Dzień lokalny to `now_utc.astimezone(zone).date()`, więc od poniedziałku 00:00 raport uznaje już nowy tydzień. Porównanie `start <= booking < end` jest na poziomie chwili w UTC. | ✔ |
| `rezerwo-reports/raport_tygodniowy.py` (l. 72) | `rows_as_json` | Zapisuje pole `bookings_in_week`. | ✔ |
| `rezerwo-reports/tests/test_raport.py` (l. 65-75) | `test_boundary_and_dst_week_end_are_local_boundaries` | Asercje l. 70 i l. 75 zakładają rotację tygodnia o północy (22:59:59Z w tygodniu, 23:00:00Z poza nim, także w tygodniu zmiany czasu). Obie rezerwacje z każdej pary mieszczą się w oknie od 06:00, więc obie asercje przestałyby przechodzić po przestawieniu raportu na 06:00. Dziś przechodzą, bo REZ-101 nie dotyka tego repozytorium. | ✔ (dane i asercje) |
| `rezerwo-reports/tests/test_raport.py` (l. 43-54) | `test_report_shows_new_week_at_0030_on_monday_office_time` | Asercja l. 54 (`now` = poniedziałek 00:30 w Warszawie) oczekuje 2, czyli nowego tygodnia o 00:30. Pod regułą 06:00 ten moment należy jeszcze do poprzedniego tygodnia. | ✔ (dane i asercja) |
| `rezerwo-reports/tests/test_raport.py` (l. 91-98) | `test_json_export_uses_bookings_in_week` | Zakotwicza nazwę pola `bookings_in_week`. Zmiana nazwy w raporcie złamie ten test. | ✔ |
| `rezerwo-reports/tests/test_raport.py` (l. 36-40, 57-62, 78-88) | pozostałe testy | Nie zależą od granicy 00:00/06:00. Test `starts_not_created_at` przechodzi pod regułą 06:00 tylko dlatego, że rezerwacja jest o 09:00Z. | ✔ (dane) |
| `rezerwo-reports/sql/office_utilization.sql` (l. 3) | `date_trunc('week', starts_at_utc AT TIME ZONE office_time_zone)` | Tydzień od poniedziałku 00:00 lokalnie, składnia Postgresa i tabela `booking_fact`. `AGENTS.md` repozytorium dopuszcza tylko schemat SQLite aplikacji. | A |
| `rezerwo-reports/sql/manager_digest.sql`, `sql/room_history.sql` | CTE `cutoff` z `room_occupancy_day`; `strftime('%Y-P%W', booking_day_local)` | Tydzień liczony na danych dziennych (`booking_day_local`). Przy granularności doby granicy 06:00 nie da się odwzorować. | A |
| `rezerwo-reports/sql/*.sql` (cztery pliki) | wywołania | Żaden kod ani test w repozytorium ich nie wywołuje. Schemat testowy w `test_raport.py` (`offices`, `rooms`, `bookings`) nie zawiera ich tabel (`booking_fact`, `room_occupancy_day`, `room_source`). | A |
| `rezerwo-reports/sql/data_freshness.sql`, `exports/rolling_activity.py` | `datetime('now', '-7 days')`, `last_week_activity` | Okno kroczące 7 dni, niezależne od początku tygodnia. `last_week_activity` nie ma wywołań. Zmiana ich nie dotyczy. | A |
| `rezerwo-reports/exports/finance_partition.py`, `tests/test_export_contract.py` | `_EPOCH`, `partition_key` | Partycje 7-dniowe od poniedziałku 2025-01-06, przyjmują `date` bez godziny, więc granicy 06:00 nie wyrażą. Test sprawdza partycje na poziomie doby i nie zależy od reguły tygodnia raportu. | A |

## Przypuszczenia

Nie mam na nie potwierdzenia w kodzie.

1. **Skutki dla testów raportu zależą od sposobu przestawienia na 06:00.** Rachunek poniżej wykonano ręcznie, testów nie uruchamiano.
   - Zmiana samego `time.min` na `time(6)` w `_week_bounds` wystarczy, by przestały przechodzić asercje z `requested_day` (`test_raport.py` l. 70 i 75: oczekują 1, wychodzi 2).
   - Test z l. 54 (poniedziałek 00:30) przestanie przechodzić dopiero wtedy, gdy ktoś przesunie też wyznaczanie dnia w `rows_for_report` (l. 63), np. o 6 godzin wstecz. Samo `time(6)` zostawiłoby wynik 2, bo dzień lokalny dalej wskazywałby poniedziałek. To pułapka przy ewentualnej zmianie raportu.
2. **Rozbieżność 00:00 vs 06:00 w praktyce może być zerowa.** Reguła 3 z `zlote-reguly.md` oraz `BookingService.Create` ograniczają rezerwacje do godzin pracy 08:00-20:00, więc rezerwacja startująca w poniedziałek między 00:00 a 06:00 nie powinna istnieć. Dane z seeda startują o 9-15 UTC. Gdyby tak było, API (06:00) i raport (00:00) dałyby inne liczby tylko dla danych wstawionych bezpośrednio do bazy.
3. **`exports/finance_partition.py` może należeć do tej samej „finance week" co OpenWiki.** Przemawia za tym nazwa. Nic w kodzie tego nie potwierdza.
4. **Zgodność liczników z raportem (REZ-100) będzie wymagała decyzji.** Jeśli granicą pozostaje 06:00, trzeba zmienić `definicje.md`, `_week_bounds`, `rows_for_report` i testy raportu.
5. **Pliki `sql/` i eksporty mogą być używane poza tymi trzema repozytoriami** (harmonogram, ręcznie). Z grepa nie da się tego wykluczyć.
6. **Zachowanie `FakeTimeProvider.AdjustTime`.** Kryteria planu zakładają użycie `Clock.AdjustTime`, ale w repozytorium nie ma żadnego wywołania, a widoczność i zachowanie przy cofaniu czasu są niesprawdzone.
7. **Czy UI w `rezerwo-e2e` korzysta z danych przykładowych, czy z `GET /rooms`.** README e2e mówi, że scenariusze działają na danych przykładowych. Subagent nie mógł tego sprawdzić w `rezerwo-app/web`.

## Niepotwierdzone

- Jak `FinanceWeek.Bounds(DateOnly, TimeZoneInfo)` wyznacza tydzień i jaki ma typ zwracany. W kodzie źródłowym nie ma żadnego użycia `Bounds` (0 trafień). Biblioteka jest tylko w `api/lib/Rezerwo.Finance.Weeks.dll`, której nie dekompilowano. Zob. „Do potwierdzenia" w `REZ-101.md`.
- Czy `LocalDay` i `FollowingMidnightUtc` mają jakąkolwiek logikę 06:00. Z użycia w `Availability` wynika semantyka dobowa, ale to tylko sugestia.
- Treść reguły 06:00 w OpenWiki (nie weryfikowano w tym przeglądzie).

## Decyzje do podjęcia przed implementacją

1. **Nazwa pola:** `weekly_booking_count` (plan REZ-101) czy `bookings_in_week` (`rezerwo-reports/definicje.md`, `raport_tygodniowy.py`, test JSON).
2. **Która definicja tygodnia obowiązuje poza API:** 06:00 z OpenWiki czy 00:00 z `definicje.md`, `raport_tygodniowy.py` i `sql/`. Wpływa to na zgodność z REZ-100.
3. **Czy aktualizować `rezerwo-e2e/tests/api-rooms.spec.ts` w tym samym zadaniu:** test przestanie przechodzić po dodaniu pola (tylko z ustawionym `REZERWO_API_URL`). Wcześniejsza wersja mapy zauważała, że `rezerwo-e2e/AGENTS.md` zabrania zmian domenowych w tym repozytorium, a zmiana testu kontraktu nie jest zmianą domenową (nie sprawdzałem tego ponownie).
4. **Jak w testach wstawić rezerwacje na granicach 05:59 i 06:00:** `POST /bookings` je odrzuci (`outside_office_hours`), a `InsertBooking` jest prywatne. Potrzebny jest własny helper w nowym pliku testowym albo bezpośredni SQL.
