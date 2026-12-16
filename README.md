# W3 A/B | Od zadania do decyzji o PR-ze

Pracujesz samodzielnie na swoim forku. Otworzysz dwa szkice PR. Pierwszy uzupełnisz o dowód z przeglądarki. W drugim workflow sam zbierze dowody. Nie scalaj PR-ów.

## Start

Użyj Bash (na Windows: Git Bash), Git, GitHub CLI, `jq`, Node.js 24 z npm, .NET SDK 10 i Claude Code z [Dynamic workflows](https://code.claude.com/docs/en/workflows). Na planie Pro włącz tę opcję w `/config`.

[Utwórz fork](https://github.com/jploskonka/work-ab/fork) albo użyj forka z W2. Jeśli fork ma inną nazwę, zmień `work-ab.git` w `git clone`. Pobierz stan warsztatu bez zmiany swojej gałęzi `main`:

```bash
gh auth login
gh auth setup-git
git clone https://github.com/$(gh api user --jq .login)/work-ab.git work-ab-w3
cd work-ab-w3
git fetch https://github.com/jploskonka/work-ab.git main
git branch w3-start FETCH_HEAD
git switch -c w3/rez-206 w3-start
cd repos/rezerwo-app
npm ci
npm --prefix web ci
npx agent-browser install
./check.sh all
```

W każdym terminalu pracuj z `repos/rezerwo-app`. [Zadania REZ-201 do REZ-211](repos/rezerwo-app/tickets) pochodzą z [puli W3](https://github.com/matwiatrzyk/w3-ab/issues). Poniżej przejdziesz przez dwa z nich.

## 1. Otwórz pierwszy PR

Przeczytaj [REZ-206](repos/rezerwo-app/tickets/REZ-206.md). Uruchom `claude` w terminalu. Wpisz `/zadanie-do-pr REZ-206`. Sprawdź przebieg w `/workflows`. Zatwierdzaj tylko polecenia, które rozumiesz.

**Jeśli workflow się zatrzyma:** nie zaczynaj od nowa na zmienionej gałęzi. Sprawdź `git status` i `git diff w3-start`. Dokończ zadanie z Claude. Uruchom `./check.sh all` w terminalu. Po sukcesie zapisz zmiany w lokalnym commicie. W `pr-opis-REZ-206.md` (ćw. 5: `pr-opis-REZ-210.md`) opisz zmianę, wynik testów i to, czego nie sprawdzono.

### Publikacja

Sprawdź zmiany, wyniki testów i opis. W ćwiczeniu 5 zmień `ID` na `REZ-210`.

```bash
ID=REZ-206
git status --short
git diff w3-start...HEAD
cat "pr-opis-$ID.md"
```

Jeśli akceptujesz wynik, opublikuj szkic w tym samym terminalu:

```bash
git push -u origin HEAD
gh pr create --draft --repo jploskonka/work-ab --base main --head "$(gh api user --jq .login):$(git branch --show-current)" --title "$ID" --body-file "pr-opis-$ID.md"
```

Przeczytaj opis własnego PR-a jak recenzent. Zapisz, jakiego dowodu brakuje do zatwierdzenia zmiany.

## 2. Pokaż zmianę

[Sprawdź panel managera w agent-browser](repos/rezerwo-app/tasks/agent-browser.md). Dodaj wyniki dla Warszawy i Lizbony do tego samego PR-a. Zatrzymaj serwery przed zmianą gałęzi.

## 3. Sprawdź testy

Na osobnej gałęzi `git switch -c w3/testy w3-start` wybierz [JS](repos/rezerwo-app/tasks/stryker-js.md) albo [.NET](repos/rezerwo-app/tasks/stryker-dotnet.md). Zmień tylko testy. Porównaj dwa pomiary. Zapisz testy w lokalnym commicie. Nie otwieraj PR-a z tego ćwiczenia.

## 4. Kto musi sprawdzić PR?

Oceń trzy zmiany ze slajdu bez podglądania etykiet. Dla każdej zapisz poziom ryzyka i wymaganą liczbę recenzentów. Porównaj swoje decyzje z [regułami](.github/triage-rules.md) i etykietami Jev. Zmień jedną regułę na papierze. Czy zmienia ona ocenę twojego PR-a z ćwiczenia 1?

## 5. Powtórz cały przebieg

1. Wykonaj `git switch -c w3/rez-210 w3-start`. Uruchom oba widoki i API zgodnie z [instrukcją](repos/rezerwo-app/tasks/agent-browser.md).
2. Uruchom `claude` i wpisz `/zadanie-do-pr REZ-210 pelny`. Porównaj oba tytuły kart z [REZ-210](repos/rezerwo-app/tickets/REZ-210.md). Czy testy mutacyjne mają tu sens?
3. Wróć do [publikacji](#publikacja) z `ID=REZ-210`. Sprawdź **Checks**, `triage:*` i `review:*`. Jeśli CI czeka na zgodę, zgłoś to prowadzącemu. Nie włączaj Actions na forku.
