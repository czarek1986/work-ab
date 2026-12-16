# agent-browser | Pokaż wynik

Otwórz terminale w `repos/rezerwo-app`. Na Windows użyj PowerShell. Jeśli system blokuje `npm.ps1` lub `npx.ps1`, wpisz `npm.cmd` lub `npx.cmd` zamiast `npm` lub `npx`.

**Ćw. 2, terminal 1:** uruchom API na porcie 5078.

```sh
dotnet run --project api/src/Rezerwo.Api
```

**Ćw. 2, terminal 2:** uruchom panel managera na porcie 3001.

PowerShell:

```powershell
$env:NEXT_PUBLIC_API_MODE = 'api'
$env:NEXT_PUBLIC_USER_ID = '7'
npm.cmd --prefix web run dev --workspace '@rezerwo/admin' -- -p 3001
```

Bash:

```bash
NEXT_PUBLIC_API_MODE=api NEXT_PUBLIC_USER_ID=7 npm --prefix web run dev --workspace @rezerwo/admin -- -p 3001
```

## REZ-206 | Panel managera

1. Uruchom `claude`. Poproś: „Użyj agent-browser. Obejrzyj tabelę sal na http://localhost:3001. Co może zmylić managera? Nie zmieniaj kodu ani danych”.
2. Zacznij nową sesję Claude. Podaj poniższe polecenie:

> Otwórz http://localhost:3001 w nowej sesji agent-browser. W Warszawie porównaj termin sali Wisła z tabelą rezerwacji. Przełącz biuro na Lizbonę. Sprawdź każdą salę. Porównaj wyniki z tickets/REZ-206.md. Utwórz katalog .agent-browser-shots/. W każdym biurze zapisz zrzut samej tabeli sal, np. `screenshot '.grid > :first-child table' .agent-browser-shots/warszawa.png`. Sprawdź oba pliki. Nie zmieniaj danych.

3. Na świeżej bazie w Warszawie Wisła ma jutro rezerwację od 10:00 do 11:00 czasu biura. W Lizbonie każda sala ma wartość „brak”. Jeśli wynik jest inny, opisz różnicę.
4. Na GitHubie dopisz do opisu PR-a sekcję **Dowód z przeglądarki**. Podaj rolę, kroki, oczekiwany wynik i wynik rzeczywisty. Przeciągnij oba obrazy do opisu. Sprawdź podgląd.

## REZ-210 | Tytuły kart

Zatrzymaj API i panel z ćw. 2 (`Ctrl+C`). Do sprawdzenia tytułów nie potrzebujesz API. Otwórz dwa nowe terminale. W każdym uruchom jeden widok:

```sh
npm --prefix web run dev --workspace '@rezerwo/booking' -- -p 3000
```

```sh
npm --prefix web run dev --workspace '@rezerwo/admin' -- -p 3001
```

W trzecim terminalu sprawdź tytuły przed zmianą i po niej. Jeśli port 3000 jest zajęty, użyj 3002 w poleceniach i podaj ten port Claude. Zrzut strony nie pokazuje tytułu karty.

```sh
npx agent-browser open http://localhost:3000
npx agent-browser get title
npx agent-browser open http://localhost:3001
npx agent-browser get title
npx agent-browser close
```

Po ćwiczeniu zatrzymaj serwery przez `Ctrl+C`.
