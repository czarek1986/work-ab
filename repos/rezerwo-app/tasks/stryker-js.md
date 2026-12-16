# Stryker (JS): daty w rezerwacjach

## Cel

Sprawdź, czy zielone testy wykrywają niepoprawne daty na ekranie rezerwacji. Stryker zmienia na chwilę kod produkcyjny. Jeśli test nie przejdzie, mutant jest zabity; jeśli testy nadal przechodzą, mutant przeżył.

## Plik

- Kod: [`packages/date-utils/src/index.ts`](../web/packages/date-utils/src/index.ts)
- Testy: [`date-utils.test.ts`](../web/apps/booking/__tests__/date-utils.test.ts)

## Polecenie

Uruchom z katalogu głównego repozytorium. Użyj Node.js 24, tak jak w CI.

```sh
cd repos/rezerwo-app/web
npm ci
npm run stryker -- --mutate packages/date-utils/src/index.ts
```

Po pierwszym uruchomieniu powtarzaj ostatnią komendę z `repos/rezerwo-app/web`. Skrypt ustawia strefę czasową UTC dla powtarzalnego wyniku. Raporty znajdziesz w `reports/mutation/`.

## Co zobaczysz

Pomiar przed zmianą: około 7 s, 18 zabitych, 2 przeżyły, 0 bez pokrycia. Wynik: 90%.

- Linia 2: usunięcie środka funkcji `formatDate` sprawia, że funkcja nie zwraca daty. Testy ekranu nadal przechodzą.
- Linia 2: zastąpienie `{ dateStyle: "long" }` pustym obiektem usuwa długi format z nazwą miesiąca. Istniejące testy nie sprawdzają formatu tej daty.

## Zadanie

1. Zanim uruchomisz Strykera, poproś Claude o ocenę istniejących testów. Niech wskaże zachowania, które mogą się zepsuć, choć testy nadal będą zielone. Na tym etapie nie zmieniaj plików.
2. Uruchom Strykera na wskazanym pliku. Zapisz wyniki i porównaj je z przewidywaniami Claude.
3. Popraw tylko testy. Sprawdź datę, jaką użytkownik ma zobaczyć, a nie to, jak funkcja ją formatuje.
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
| Przed | 18 | 2 | 0 | 90% | 7 s |
| Po | 20 | 0 | 0 | 100% | 5 s |

Jedna asercja na pełnej dacie z polską nazwą miesiąca zabija oba mutanty. Nie zmieniaj kodu produkcyjnego.

</details>
