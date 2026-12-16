# Reguły triażu PR - ćwiczenie 4

W ćwiczeniu 4 edytuj te reguły i porównaj decyzje na przykładowych PR-ach. Workflow czyta reguły z gałęzi bazowej, więc ich zmiana w samym PR-ze nie zmienia jeszcze oceny.

| Poziom | Kiedy stosować | Co jest wymagane przed merge |
| --- | --- | --- |
| Niskie `triage:low` | Tekst, dokumentacja lub zmiana za flagą. | Zielone CI i review AI. Jeśli zmienia się UI, dołącz zrzut ekranu. |
| Średnie `triage:medium` | Zwykła zmiana zachowania w jednym obszarze. | Review 1 osoby, test zmienionego zachowania oraz scenariusz, który przechodzi w agent-browser. |
| Wysokie `triage:high` | Dostęp, rozliczenia, CI lub zmiana obejmująca kilka modułów. | Review 2 osób, Stryker na zmienionym pliku i scenariusz błędu sprawdzony w przeglądarce. |

Jeśli PR łączy zmiany o różnych poziomach ryzyka, wybierz najwyższy poziom. Zmiana i jej testy nie stanowią kilku modułów.

## Trzy pytania Jev

1. Czy ten PR potrzebuje człowieka przed merge?
2. Kto ma na niego spojrzeć?
3. Jakie ryzyko niesie?

Źródło inspiracji: [Solving code review at Anthropic](https://claude.dev/blog/solving-code-review-at-anthropic).
