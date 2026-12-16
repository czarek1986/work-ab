# Warsztat Rezerwo

## Przygotowanie

Zainstaluj Docker Compose, GitHub CLI, Claude Code i .NET 10 SDK.

1. Utwórz fork [jploskonka/work-ab](https://github.com/jploskonka/work-ab/fork).
2. Sklonuj swój fork. W katalogu głównym klonu wykonaj:

   ```bash
   gh auth login
   docker compose up -d --build --wait
   cd repos/rezerwo-app
   claude
   ```

## W3: publikowanie zmian

Dla każdego zadania pracuj na osobnej gałęzi swojego forka. Wypchnij ją do forka i otwórz szkic PR-a samodzielnie:

```bash
gh pr create --repo jploskonka/work-ab --base main --head TWÓJ_LOGIN:NAZWA_GAŁĘZI --draft
```

W W3 nie działa automatyczny grader W2.
Rooms CI działa w repozytorium warsztatu. Wyniki znajdziesz na karcie **Checks** swojego PR-a. Nie włączaj GitHub Actions na swoim forku. Jeśli PR czeka na zatwierdzenie uruchomienia, zgłoś to prowadzącemu.
