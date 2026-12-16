# Projekty Rezerwo

Katalog `repos/` zawiera trzy projekty Rezerwo: `rezerwo-app`, `rezerwo-e2e` i `rezerwo-reports`.

Przed pracą przeczytaj [README warsztatu](README.md) i instrukcje w odpowiednim projekcie. Nie synchronizuj tych projektów z osobnymi repozytoriami upstream.

REZ-101 i jego plany w `repos/rezerwo-app/.plans/` opisują ukończone zadanie z W2. Nie przeglądaj `backup/`, chyba że uczestnik wyraźnie o to poprosi.

W W3 pracuj na osobnej gałęzi własnego forka dla każdego zadania. Uczestnik sam otwiera szkic PR-a do `jploskonka/work-ab:main` poleceniem `gh pr create --draft` zgodnie z README. Nie scalaj PR-a. Sprawdzaj Rooms CI na karcie **Checks**. Grader W2 nie działa.

Uruchom środowisko z katalogu głównego: `docker compose up -d --build --wait`. OpenWiki działa pod `http://127.0.0.1:8787/mcp`; nie rejestruj go w Claude Code automatycznie.

## OpenWiki

Gdy MCP OpenWiki jest podłączony, szukaj w workspace `rezerwo` przez `openwiki_search`, a pełne sekcje czytaj przez `openwiki_read`. Sięgaj po wiki na prośbę uczestnika lub gdy kod nie rozstrzyga istotnej wątpliwości.

Regułę tygodnia finansowego sprawdź w wiki `workshop`, na stronie `openwiki/week-policy.md`, w sekcji `Finance week`: od poniedziałku o 06:00 w strefie biura (włącznie) do następnego poniedziałku o 06:00 (wyłącznie). Każdą granicę przelicz osobno na UTC.

Aby znaleźć definicję C#, uruchom z `repos/rezerwo-app` polecenie `docker compose -f ../../compose.yml exec -T dotnet csharp-definition PLIK WIERSZ KOLUMNA`. Podaj ścieżkę względem `repos/rezerwo-app`; numeruj od 1. Dopisz `metody`, aby wypisać metody z dokumentu definicji. To polecenie powłoki, nie wbudowane narzędzie LSP Claude Code.
