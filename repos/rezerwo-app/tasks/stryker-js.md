# Stryker JS | Czy test wykryje błędną datę?

1. Poproś Claude o ocenę [testów daty](../web/apps/booking/__tests__/date-utils.test.ts). Jaki błąd w [formatDate](../web/packages/date-utils/src/index.ts) może przejść niezauważony?
2. Z `repos/rezerwo-app` uruchom pomiar. Stryker tymczasowo zmienia kod. Jeśli testy nadal przechodzą, mutant przeżył.

```bash
cd web
npm run stryker -- --mutate packages/date-utils/src/index.ts
```

3. Wybierz ocalałą mutację z raportu `reports/mutation/`. Dodaj asercję w `date-utils.test.ts`. Nie zmieniaj kodu aplikacji.
4. Wykonaj `../check.sh web` i powtórz pomiar na tym samym pliku. Zapisz liczbę ocalałych przed i po. Pokaż, który błąd wykrywa nowy test.
5. Zapisz tylko test w commicie. Wróć do `repos/rezerwo-app` przez `cd ..`. Dopisz wyniki do opisu tego samego PR-a. Zapisz opis i wykonaj `git push`.
