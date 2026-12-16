# agent-browser: dowód z przeglądarki

## Cel

Pokaż w szkicu PR, co użytkownik widział przed zmianą i co widzi po niej. Najpierw obejrzyj aplikację bez narzuconej ścieżki. Potem zacznij świeżą sesję Claude i sprawdź jawne scenariusze. Zobacz [gotowy przykład z listą sal](https://github.com/jploskonka/work-ab/pull/56).

## Przygotowanie

Użyj lokalnej kopii repozytorium i danych testowych. Potrzebujesz Node.js 22 lub nowszego, npm i SDK .NET 10. Wykonaj polecenia z katalogu `repos/rezerwo-app`:

```sh
npm install
npx agent-browser install
npm --prefix web install
```

W pierwszym terminalu uruchom API. Przy pierwszym starcie aplikacja tworzy bazę `dev.db` z danymi testowymi.

```sh
dotnet run --project api/src/Rezerwo.Api
```

Utwórz `web/apps/booking/.env.local` z ustawieniami pracownika testowego Anny Kowalskiej:

```dotenv
NEXT_PUBLIC_API_MODE=api
NEXT_PUBLIC_API_URL=http://localhost:5078
NEXT_PUBLIC_USER_ID=1
```

W drugim terminalu, również z `repos/rezerwo-app`, uruchom aplikację pracownika na porcie 3001:

```sh
npm --prefix web run dev --workspace @rezerwo/booking -- -p 3001
```

Jeśli port 3001 jest zajęty, użyj `-p 3000` i zmień adres we wszystkich poleceniach poniżej. API dopuszcza tylko te dwa porty frontendu. Jeżeli oba są zajęte, zatrzymaj własną aplikację korzystającą z jednego z nich.

W trzecim terminalu uruchom Claude z `repos/rezerwo-app`, żeby mógł użyć lokalnej umiejętności `agent-browser`. Z tego samego katalogu uruchamiaj `npx agent-browser` także bez Claude. Na koniec zatrzymaj API i frontend przez `Ctrl+C`.

## Krok 1: swobodna eksploracja

Przykładowy prompt do Claude:

> Użyj agent-browser bez okna przeglądarki. Otwórz http://localhost:3001 jako pracownik testowy. Obejrzyj listę sal z perspektywy osoby, która pierwszy raz rezerwuje salę. Spróbuj znaleźć coś mylącego. Nie zmieniaj kodu ani danych. Zapisz, gdzie to znalazłeś i co zobaczyłeś.

Przeczytaj opis obserwacji, zanim zlecisz zmianę. Jeśli Claude podaje tylko przypuszczenie, poproś o odtworzenie i wskazanie elementu na stronie.

## Krok 2: świeża sesja z jawnymi scenariuszami

Uruchom nową sesję Claude bez poprzedniego kontekstu. Podaj adres, rolę, dane, kroki i oczekiwania. Przykład:

> Użyj nowej sesji agent-browser bez okna przeglądarki. Na http://localhost:3001 otwórz stronę „Rezerwacja sali” jako Anna Kowalska (`NEXT_PUBLIC_USER_ID=1`). Zostaw filtr „Biuro” na „Wszystkie”. Na liście „Dostępne sale” sprawdź dwa przypadki: Pilica bez wyposażenia powinna pokazać „Wyposażenie: brak”, a Wisła powinna pokazać „Wyposażenie: projektor, wideokonferencja, tablica”. Dla każdej sali zapisz oczekiwany i faktyczny tekst. Nie twórz rezerwacji i nie zmieniaj kodu.

Sprawdź te same scenariusze przed poprawką i po niej. Jeśli pracujesz nad innym zadaniem, zamień oba scenariusze na przypadek, który poprawiasz, i przypadek, który ma działać tak jak dotąd.

## Krok 3: zrzuty i dowód w PR

Utwórz katalog `.agent-browser-shots` (`mkdir -p .agent-browser-shots` w Bash albo `New-Item -ItemType Directory -Force .agent-browser-shots` w PowerShell). Git ignoruje ten katalog. Poniżej są polecenia użyte w przykładzie. `snapshot` pokazuje tekst i strukturę strony. `screenshot body` zapisuje obraz pod podaną ścieżką. Nie pomijaj selektora `body`.

Przed poprawką:

```sh
npx agent-browser skills get core
npx agent-browser --session w3-przed open http://localhost:3001
npx agent-browser --session w3-przed wait --text 'Wyposażenie: undefined'
npx agent-browser --session w3-przed wait --text 'Wyposażenie: projektor, wideokonferencja, tablica'
npx agent-browser --session w3-przed snapshot > .agent-browser-shots/przed.txt
npx agent-browser --session w3-przed screenshot body .agent-browser-shots/przed.png
npx agent-browser --session w3-przed close
```

Po poprawce:

```sh
npx agent-browser --session w3-po open http://localhost:3001
npx agent-browser --session w3-po wait --text 'Wyposażenie: brak'
npx agent-browser --session w3-po wait --text 'Wyposażenie: projektor, wideokonferencja, tablica'
npx agent-browser --session w3-po snapshot > .agent-browser-shots/po.txt
npx agent-browser --session w3-po screenshot body .agent-browser-shots/po.png
npx agent-browser --session w3-po close
```

Sprawdź, czy oba PNG istnieją i nie są puste. Obejrzyj je i upewnij się, że pokazują właściwe miejsce i nie zawierają prywatnych danych. Wgraj je do opisu szkicu PR w GitHubie. Wklej poniższą sekcję, zastępując przykładowe pola i linki. Nie używaj ścieżek do plików z własnego komputera w opublikowanym opisie.

```markdown
## Dowód z przeglądarki

- Commit przed: `SHA_PRZED`. Commit po: `SHA_PO`.
- Rola i dane: pracownik testowy, lokalne API, sala Pilica i sala Wisła.

1. Otwórz stronę „Rezerwacja sali”.
2. Zostaw filtr „Biuro” na „Wszystkie”.
3. Porównaj tekst „Wyposażenie” na obu kartach.

| Scenariusz | Oczekiwane | Faktycznie przed | Faktycznie po |
| --- | --- | --- | --- |
| Pilica bez wyposażenia | Wyposażenie: brak | Wyposażenie: undefined | Wyposażenie: brak |
| Wisła z wyposażeniem | Lista elementów bez zmian | projektor, wideokonferencja, tablica | projektor, wideokonferencja, tablica |

![Przed zmianą](URL_ZRZUTU_PRZED)
![Po zmianie](URL_ZRZUTU_PO)
```

## Gotowe gdy

- [ ] Masz wynik swobodnej eksploracji i wynik jawnych scenariuszy z nowej sesji.
- [ ] Opis szkicu PR podaje commity, rolę, dane i kroki.
- [ ] Opis porównuje wynik oczekiwany z faktycznym dla zmienionego i niezmienionego przypadku.
- [ ] Oba zrzuty wyświetlają się w opisie bez pobierania plików z twojego komputera.
