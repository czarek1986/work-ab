# Stryker (.NET): lista sal i dostępność

## Cel

Sprawdź, czy zielone testy API wykrywają błędne wyposażenie sal oraz błędną dostępność. Stryker zmienia na chwilę kod produkcyjny. Jeśli test nie przejdzie, mutant jest zabity; jeśli testy nadal przechodzą, mutant przeżył.

## Plik

- Kod: [`RoomsController.cs`](../api/src/Rezerwo.Api/Rooms/RoomsController.cs)
- Testy: [`RoomsWeeklyBookingCountTests.cs`](../api/tests/Rezerwo.Api.Tests/RoomsWeeklyBookingCountTests.cs)

## Polecenie

Uruchom z katalogu głównego repozytorium. Potrzebujesz SDK .NET 10.

```sh
cd repos/rezerwo-app/api/tests/Rezerwo.Api.Tests
dotnet tool restore
dotnet stryker --mutate "Rooms/RoomsController.cs"
```

Po pierwszym uruchomieniu powtarzaj ostatnią komendę z katalogu projektu testów. Raporty znajdziesz w `StrykerOutput/<data-i-czas>/reports/`.

## Co zobaczysz

Pomiar przed zmianą: około 34 s, 15 zabitych, 6 przeżyło, 1 bez pokrycia. Wynik: 68,18%. Stryker pominął 4 mutanty w tym pliku.

- Linia 42: wymuszenie `null` zamiast listy wyposażenia przechodzi mimo testów filtrujących po wyposażeniu. Filtr sprawdza, które sale wrócą, a nie co zwróci pole `equipment`.
- Linia 102: usunięcie filtra po czasie zakończenia pozwala zwrócić rezerwacje zakończone przed początkiem dnia w strefie biura. Test sprawdzający tylko, że odpowiedź nie jest pusta, tego nie zauważa.

## Zadanie

1. Zanim uruchomisz Strykera, poproś Claude o ocenę istniejących testów. Niech wskaże zachowania, które mogą się zepsuć, choć testy nadal będą zielone. Na tym etapie nie zmieniaj plików.
2. Uruchom Strykera na wskazanym pliku. Zapisz wyniki i porównaj je z przewidywaniami Claude.
3. Popraw tylko testy. Sprawdź wartości w odpowiedzi dla sal z wyposażeniem i bez niego oraz wynik dostępności na granicy dnia.
4. Uruchom tę samą komendę ponownie. Wklej podsumowanie do opisu szkicu PR.

## Gotowe gdy

- Testy przechodzą, a oba opisane mutanty są zabite.
- PR zmienia tylko testy i pokazuje wyniki przed zmianą i po niej.

Skopiuj do opisu PR:

```markdown
## Czy testy coś sprawdzają?

- Plik i polecenie:
- Przed: zabite / przeżyły / bez pokrycia:
- Po: zabite / przeżyły / bez pokrycia:
- Jaki błąd przepuszczał stary test? Która nowa asercja go wykrywa?
```

## Dla prowadzącego

<details>
<summary>Pomiar rozwiązania referencyjnego</summary>

| Pomiar | Zabite | Przeżyły | Bez pokrycia | Wynik | Czas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Przed | 15 | 6 | 1 | 68,18% | 34 s |
| Po | 22 | 0 | 0 | 100% | 36 s |

Dwa testy wystarczą: porównaj wyposażenie i flagę aktywności w odpowiedzi, a przy sprawdzaniu dostępności odróżnij rezerwacje kończące się przed północą biura, dokładnie o północy oraz po niej. Nie zmieniaj kodu produkcyjnego.

</details>
