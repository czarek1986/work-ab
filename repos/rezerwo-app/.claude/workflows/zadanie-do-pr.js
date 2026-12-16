export const meta = {
  name: 'zadanie-do-pr',
  description: 'Zaplanuj zadanie z puli, zaimplementuj je, uruchom lokalne testy, zrób commit i zapisz opis PR-a. Użycie: /zadanie-do-pr REZ-206 lub /zadanie-do-pr REZ-210 pelny',
  phases: [
    { title: 'Plan' },
    { title: 'Implementacja' },
    { title: 'Test' },
    { title: 'Poprawka' },
    { title: 'Dowody' },
    { title: 'Commit i opis' },
  ],
}

const input = args ?? ''
const text = typeof input === 'string' ? input : Array.isArray(input) ? input.join(' ') : Object.values(input).join(' ')
const [id = '', mode = '', ...extra] = text.trim().split(/\s+/)
const ticket = id.toUpperCase()
if (!/^REZ-(20[1-9]|21[01])$/.test(ticket) || (mode && mode !== 'pelny') || extra.length) {
  throw new Error('Użycie: /zadanie-do-pr REZ-201..REZ-211 [pelny]')
}
const full = mode === 'pelny'
const file = `tickets/${ticket}.md`
const body = `pr-opis-${ticket}.md`
const check = 'w PowerShell: .\\check.ps1 all, w Bash: ./check.sh all'
const maxFix = 3
const local = 'Pracuj z repos/rezerwo-app. Nie przełączaj gałęzi, nie używaj git push ani gh. Nie twórz i nie zmieniaj PR-a, nie scalaj zmian. '
const noCommit = `${local} Nie twórz commitów. `
const result = {
  type: 'object',
  properties: { ok: { type: 'boolean' }, opis: { type: 'string' } },
  required: ['ok', 'opis'],
}

phase('Plan')
const plan = await agent(
  noCommit + 'Nic nie zapisuj. Zwróć nazwę bieżącej gałęzi (git branch --show-current) i SHA (git rev-parse HEAD). ' +
  'Jeśli nie ma bieżącej gałęzi, pracujesz na main lub git status --porcelain zwraca zmiany, zwróć ok=false i opisz problem. ' +
  `Kontynuuj od bieżącego commita, także po odtworzeniu kroku z backup/. Przeczytaj ${file} i kod. Zwróć plan i przypadki do sprawdzenia. ` +
  (full ? 'Wskaż scenariusz zmieniony i kontrolny do sprawdzenia przed i po. ' : '') +
  (full && ticket !== 'REZ-210'
    ? 'Zwróć mutation=js lub dotnet tylko wtedy, gdy plan zmienia plik wskazany odpowiednio w tasks/stryker-js.md lub tasks/stryker-dotnet.md albo test, który bezpośrednio sprawdza jego zmieniane zachowanie. W innych przypadkach zwróć nie. '
    : 'Zwróć mutation=nie. '),
  { schema: {
    type: 'object',
    properties: { ...result.properties, branch: { type: 'string' }, sha: { type: 'string' }, mutation: { type: 'string', enum: ['js', 'dotnet', 'nie'] } },
    required: [...result.required, 'branch', 'sha', 'mutation'],
  } })
if (!plan?.ok) throw new Error(plan?.opis ?? 'Plan: agent nie zwrócił wyniku.')
if (!plan.branch || plan.branch === 'main' || !/^[0-9a-f]{40}$/.test(plan.sha)) {
  throw new Error('Zacznij na swojej gałęzi warsztatowej. Sprawdź git status.')
}
log(plan.opis)
const stryker = full && ticket !== 'REZ-210' && plan.mutation !== 'nie' ? `tasks/stryker-${plan.mutation}.md` : ''

// W trybie pełnym dowód „przed” musi powstać zanim agent zmieni kod.
const browser = async (when) => {
  phase('Dowody')
  const evidence = await agent(
    noCommit + `Zapisz dowód ${when} zmianą dla ${ticket}. Przeczytaj ${file} i tasks/agent-browser.md. ` +
    'Użyj lokalnej aplikacji i danych testowych: API 5078, pracownik 3000 (ID 1), office manager 3001 (ID 7); nadpisz rolę, jeśli tak mówi ticket. ' +
    'Jeśli uczestnik podał inny port, użyj go zamiast domyślnego. Nie korzystaj z innej aplikacji zajmującej port. ' +
    'Nie zatrzymuj cudzych procesów. Jeśli scenariusz zmienia dane, użyj odrębnej bazy testowej i takich samych danych wyjściowych przed i po. Upewnij się, że aplikacja odpowiada sprawdzanej wersji. ' +
    (ticket === 'REZ-210'
      ? 'Otwórz obie aplikacje w nazwanej sesji agent-browser bez okna. Dla każdej wykonaj get title i zapisz rzeczywisty tytuł w pliku tekstowym; nie rób zrzutów, bo nie pokazują tytułu karty. '
      : `Użyj osobnej nazwanej sesji agent-browser bez okna. Wykonaj scenariusz z planu: ${plan.opis}\n` +
        'Zapisz snapshot i, jeśli pokazuje wynik, niepusty zrzut z selektorem body. ') +
    `Zapisuj pliki dowodu tylko w ignorowanym .agent-browser-shots/${ticket}/${when}/; zamknij własną sesję. ` +
    'Nie zmieniaj kodu ani testów. Zwróć fakty: rolę, kroki, oczekiwanie, obserwację i lokalne ścieżki. Jeśli zabrakło danych lub narzędzi, zwróć ok=false z przyczyną. Nie wymyślaj wyniku.',
    { label: `Przeglądarka: ${when}`, schema: result })
  return evidence?.ok ? evidence.opis : `Nie sprawdzono: ${evidence?.opis ?? 'agent nie zwrócił wyniku.'}`
}
const mutations = async (when) => {
  phase('Dowody')
  const evidence = await agent(
    noCommit + `Przeczytaj ${stryker} i wykonaj opisany tam pomiar ${when} zmianą na jednym wskazanym pliku. ` +
    (when === 'po' ? `Sprawdź git diff ${plan.sha}. Jeżeli bieżące zadanie nie zmienia wskazanego pliku ani testu jego zachowania, pomiń pomiar. ` : '') +
    'Nie wykonuj zadań z laboratorium ani nie zmieniaj kodu czy testów. Uruchom to samo polecenie przed i po. Zwróć faktyczne wyniki: plik, zabite, przeżyły, bez pokrycia i co z tego wynika dla zmiany. ' +
    'Nie przepisuj pomiaru referencyjnego. Jeśli nie uruchomiono pomiaru, zwróć ok=false i konkretną przyczynę.',
    { label: `Stryker: ${when}`, schema: result })
  return evidence?.ok ? evidence.opis : `Nie zmierzono: ${evidence?.opis ?? 'agent nie zwrócił wyniku.'}`
}
const before = full ? await browser('przed') : ''
const mutBefore = stryker ? await mutations('przed') : ''

phase('Implementacja')
const impl = await agent(
  noCommit + `Zaimplementuj ${ticket} zgodnie z ${file}. Trzymaj się kontraktu, jeśli ticket go podaje. ` +
  'Dodaj lub zaktualizuj testy zachowania, jeśli wymaga tego zmiana. Bez zmian poza zadaniem. ' +
  `Notatka z poprzedniego etapu:\n${plan.opis}\n` +
  'Ograniczenie do planowania nie obowiązuje w tym kroku. Sprawdź zmianę w git diff. Zwróć ok=true tylko po rzeczywistej implementacji. Jeżeli nie możesz zapisać zmiany, zwróć ok=false z przyczyną.',
  { schema: result })
if (!impl?.ok) throw new Error(impl?.opis ?? 'Implementacja: agent nie zwrócił wyniku.')

const runTests = async () => {
  phase('Test')
  const test = await agent(
    noCommit + `Wybierz jedno polecenie dla swojej powłoki i uruchom je (${check}). Nie poprawiaj plików. Zwróć rzeczywisty kod wyjścia i podsumowanie. ` +
    'Jeśli nie da się uruchomić sprawdzenia z powodu środowiska lub braku zależności, zwróć blocked=true i opisz przyczynę.',
    { schema: {
      type: 'object',
      properties: { exitCode: { type: 'integer' }, blocked: { type: 'boolean' }, opis: { type: 'string' } },
      required: ['exitCode', 'blocked', 'opis'],
    } })
  if (!test || test.blocked) throw new Error(test?.opis ?? 'Test: agent nie zwrócił wyniku.')
  return test
}
let test = await runTests()
for (let retry = 1; test.exitCode !== 0 && retry <= maxFix; retry++) {
  phase('Poprawka')
  log(`Nie przeszły sprawdzenia. Poprawka ${retry}/${maxFix}.`)
  const fix = await agent(
    noCommit + `Popraw przyczynę niepowodzenia w ${ticket}:\n${test.opis}\nNie osłabiaj testów.`,
    { label: `Poprawka ${retry}`, schema: result })
  if (!fix?.ok) throw new Error(fix?.opis ?? 'Poprawka: agent nie zwrócił wyniku.')
  test = await runTests()
}
if (test.exitCode !== 0) throw new Error(`Sprawdzenia nie przeszły po ${maxFix} poprawkach:\n${test.opis}`)

const after = full ? await browser('po') : ''
const mutAfter = stryker ? await mutations('po') : ''
phase('Commit i opis')
const done = await agent(
  local + `Sprawdź git branch --show-current i git rev-parse HEAD. Przerwij bez commita, jeśli gałąź różni się od ${plan.branch} lub HEAD różni się od ${plan.sha}. ` +
  'Dodaj do indeksu wyłącznie pliki bieżącego zadania i zrób jeden lokalny commit. ' +
  `Nie dodawaj zrzutów, plików .env ani opisu do commita. Po udanym commicie zapisz w ${body} tylko sekcję „## ${ticket}” do dopisania do wspólnego opisu PR-a. Nie zmieniaj wcześniejszych opisów. ` +
  'Napisz po polsku: co się zmieniło, wynik testów i co sprawdzono w działaniu. Wskaż faktyczne SHA przed i po. ' +
  `Wynik lokalnych sprawdzeń: ${test.opis}\n` +
  (full
    ? `Dowód z przeglądarki — porównaj fakty przed i po, podaj kroki oraz lokalne ścieżki (nie wstawiaj zmyślonych linków):\nPrzed: ${before}\nPo: ${after}\n` +
      (stryker ? `Stryker — jeśli cel jest związany ze zmianą, porównaj pomiary; w przeciwnym razie nie cytuj pomiarów:\nPrzed: ${mutBefore}\nPo: ${mutAfter}\n` : 'Stryker: nie dotyczy; brak zmiany zachowania badanego przez cele laboratorium.\n')
    : 'Napisz wprost, że tryb podstawowy nie sprawdzał przeglądarki ani mutacji.\n') +
  'Zwróć ok=true tylko po udanym commicie i zapisaniu opisu. Podaj SHA i ścieżkę opisu. Publikacja należy do uczestnika.',
  { schema: result })
if (!done?.ok) throw new Error(done?.opis ?? 'Commit i opis: agent nie zwrócił wyniku.')
return done.opis
