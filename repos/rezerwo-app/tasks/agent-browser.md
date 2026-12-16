# agent-browser | Pokaż wynik

Uruchom każde polecenie w osobnym terminalu Bash z `repos/rezerwo-app`. Do REZ-206 wystarczą API i panel. Do REZ-210 uruchom też widok pracownika.

```bash
# API - port 5078, dane testowe
dotnet run --project api/src/Rezerwo.Api
```

```bash
# Panel managera - port 3001
NEXT_PUBLIC_API_MODE=api NEXT_PUBLIC_USER_ID=7 npm --prefix web run dev --workspace @rezerwo/admin -- -p 3001
```

```bash
# Widok pracownika - port 3000
NEXT_PUBLIC_API_MODE=api NEXT_PUBLIC_USER_ID=1 npm --prefix web run dev --workspace @rezerwo/booking -- -p 3000
```

## REZ-206 | Panel managera

1. Uruchom `claude`. Poproś: „Użyj agent-browser. Obejrzyj tabelę sal na http://localhost:3001. Co może zmylić managera? Nie zmieniaj kodu ani danych”.
2. Zacznij nową sesję Claude. Podaj poniższe polecenie:

> Otwórz http://localhost:3001 w nowej sesji agent-browser. W Warszawie porównaj termin sali Wisła z tabelą rezerwacji. Przełącz biuro na Lizbonę. Sprawdź każdą salę. Porównaj wyniki z tickets/REZ-206.md. Utwórz katalog .agent-browser-shots/. W każdym biurze zapisz zrzut samej tabeli sal, np. `screenshot '.grid > :first-child table' .agent-browser-shots/warszawa.png`. Sprawdź oba pliki. Nie zmieniaj danych.

3. Na świeżej bazie w Warszawie Wisła ma jutro rezerwację od 10:00 do 11:00 czasu biura. W Lizbonie każda sala ma wartość „brak”. Jeśli wynik jest inny, opisz różnicę.
4. W GitHubie edytuj opis pierwszego PR-a. Dodaj sekcję **Dowód z przeglądarki**. Podaj rolę, kroki, oczekiwany wynik i wynik rzeczywisty. Przeciągnij oba obrazy do opisu. Sprawdź podgląd.

## REZ-210 | Tytuły kart

Przed uruchomieniem workflow sprawdź, czy obie strony działają. Po zmianie porównaj `get title` z tabelą w zadaniu. Zrzut strony nie pokazuje tytułu karty.

Jeśli port 3000 jest zajęty, do sprawdzenia samych tytułów uruchom `npm --prefix web run dev --workspace @rezerwo/booking -- -p 3002` bez API. Użyj portu 3002 w poleceniach i podaj go Claude.

```bash
npx agent-browser open http://localhost:3000
npx agent-browser get title
npx agent-browser open http://localhost:3001
npx agent-browser get title
npx agent-browser close
```

Po ćwiczeniu zatrzymaj serwery przez `Ctrl+C`.
