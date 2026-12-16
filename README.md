# W3 A/B | Od zadania do decyzji o PR-ze

Pracujesz samodzielnie. **Jedna gałąź, jeden szkic PR-a przez cały warsztat.** Kontynuuj od wyniku poprzedniego ćwiczenia. Jeśli czegoś brakuje, uzupełnij tylko ten krok z [backup/](backup/README.md). Nie scalaj PR-a.

## Start

**Windows:** otwórz PowerShell w krótkiej ścieżce, np. `C:\dev`. Zainstaluj Git for Windows z Git Bash. Nie potrzebujesz WSL. **macOS/Linux:** użyj Bash.

Potrzebujesz GitHub CLI (`gh`), `jq`, Node.js 24 z npm, .NET SDK 10 i Claude Code z [Dynamic workflows](https://code.claude.com/docs/en/workflows). Na planie Pro włącz tę opcję w `/config`.

[Utwórz fork](https://github.com/jploskonka/work-ab/fork) albo użyj forka z W2. Jeśli fork ma inną nazwę, zmień `work-ab.git` w `git clone`. Pobierz stan warsztatu bez zmiany swojej gałęzi `main`:

Wykonaj raz w PowerShell lub Bash:

```sh
gh auth login
gh auth setup-git
git clone "https://github.com/$(gh api user --jq .login)/work-ab.git" work-ab-w3
cd work-ab-w3
git fetch https://github.com/jploskonka/work-ab.git main
git switch -c w3 FETCH_HEAD
cd repos/rezerwo-app
```

**Windows (PowerShell):**

```powershell
npm.cmd ci
npm.cmd --prefix web ci
npx.cmd agent-browser install
.\check.ps1 all
```

**macOS/Linux lub Git Bash:**

```bash
npm ci
npm --prefix web ci
npx agent-browser install
./check.sh all
```

Jeśli polityka firmy blokuje pliki `.ps1`, użyj Git Bash w tym samym katalogu. Nie zmieniaj polityki systemu.

W każdym terminalu pracuj z `repos/rezerwo-app`. [Zadania REZ-201 do REZ-211](https://github.com/jploskonka/work-ab/issues) są też w [tickets/](repos/rezerwo-app/tickets). Workflow czyta lokalne pliki. Polecenia startowe i testowe dla twojego systemu znajdziesz tutaj, nie w źródłowych opisach zadań.

## 1. Otwórz szkic PR-a

Przeczytaj [REZ-206](https://github.com/jploskonka/work-ab/issues/66). Uruchom `claude` w terminalu. Wpisz `/zadanie-do-pr REZ-206`. Sprawdź przebieg w `/workflows`. Zatwierdzaj tylko polecenia, które rozumiesz.

**Jeśli workflow się zatrzyma:** sprawdź `git status` i `git diff HEAD`. Dokończ zadanie z Claude lub skorzystaj z [backup/](backup/README.md). Powtórz testy z sekcji [Start](#start). Po sukcesie zapisz zmiany w commicie. W `pr-opis-REZ-206.md` (ćw. 5: `pr-opis-REZ-210.md`) opisz zmianę, wynik testów i to, czego nie sprawdzono.

### Publikacja

Sprawdź ostatni commit, wyniki testów i opis.

```sh
git status --short
git show HEAD
```

Otwórz `pr-opis-REZ-206.md` w edytorze.

Opublikuj szkic **tylko raz**. Zachowaj jego adres.

```sh
git push -u origin HEAD
gh pr create --draft --repo jploskonka/work-ab --base main --head "$(gh api user --jq .login):$(git branch --show-current)" --title "W3: Rezerwo" --body-file pr-opis-REZ-206.md
```

Przeczytaj opis własnego PR-a jak recenzent. Zapisz, jakiego dowodu brakuje do zatwierdzenia zmiany.

## 2. Pokaż zmianę

[Sprawdź panel managera w agent-browser](repos/rezerwo-app/tasks/agent-browser.md). Dodaj wyniki dla Warszawy i Lizbony do opisu PR-a. Zatrzymaj serwery przed testami.

## 3. Sprawdź testy

Wybierz [JS](repos/rezerwo-app/tasks/stryker-js.md) albo [.NET](repos/rezerwo-app/tasks/stryker-dotnet.md). Zmień tylko testy. Porównaj dwa pomiary na tym samym pliku. Zapisz testy w commicie. Dopisz do opisu PR-a sekcję **Stryker**: plik, wynik przed i po, wykryty błąd. Zapisz opis, potem wykonaj `git push`. To push uruchamia triaż, nie sama edycja opisu.

## 4. Kto musi sprawdzić PR?

Oceń trzy zmiany ze slajdu bez podglądania etykiet. Dla każdej zapisz poziom ryzyka i wymaganą liczbę recenzentów. Porównaj swoje decyzje z [regułami](.github/triage-rules.md) i etykietami Jev. Zmień jedną regułę na papierze. Czy zmienia ona ocenę twojego PR-a z ćwiczenia 1?

## 5. Powtórz cały przebieg

1. Zostań na tej samej gałęzi. Sprawdź, czy `git status --short` nic nie wypisuje. Do sprawdzenia tytułów uruchom [oba widoki bez API](repos/rezerwo-app/tasks/agent-browser.md#rez-210--tytuły-kart).
2. Uruchom `claude` i wpisz `/zadanie-do-pr REZ-210 pelny`. Porównaj oba tytuły kart z [REZ-210](https://github.com/jploskonka/work-ab/issues/70).
3. Sprawdź `git show HEAD` i `pr-opis-REZ-210.md`. Na GitHubie **dopisz** treść pliku na końcu opisu tego samego PR-a. Zachowaj poprzednie wyniki i zrzuty.
4. Zapisz opis. Dopiero teraz wykonaj `git push`.
5. Sprawdź **Checks**, `triage:*` i `review:*` dla całego PR-a. Czy decyzja Jev się zmieniła? Jeśli CI czeka na zgodę, zgłoś to prowadzącemu. Nie włączaj Actions na forku.
