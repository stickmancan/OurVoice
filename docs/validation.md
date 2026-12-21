# Validation

## Automated checks

- 23 meaningful Node tests pass, covering journal state and backups, all 375 valid TriMarc combinations, malformed settings and money conservation.
- All JavaScript source files pass syntax checks.
- Build creates an explicit static asset set and a standalone portable HTML export.
- Development server checks cover correct MIME types, HEAD, missing files, malformed paths, path traversal, hidden files and rejected mutation methods.
- A development DOM harness exercises 26 routes and main journal/editor/TriMarc actions. It confirms legitimate zero reception, escaped user text, invalid source rejection, history, bookmarks, explicit consent including zero, separated belief/reception, backup restore and clear-state behaviour. The harness is not a substitute for browser rendering or native form behaviour.

## Browser verification

The first GitHub Pages deployment succeeded. The live browser rendered the application with its production content security policy and relative asset paths. No application-origin JavaScript errors were observed (an unrelated browser-extension metadata error was ignored).

Observed through the actual user interface:

- Open the editor, enter a considered private idea and save it.
- Record Tolerate (0) and reasoning; reload the page and retain both.
- Enter a TriMarc with D enforcement; saving remains unavailable until an explicit consent digit is chosen.
- Choose consent 0, save DCD0 and retain the separate Tolerate reception.
- Open the journal and confirm the distinct draft, reception and belief counts.
- Download a journal backup and remove the temporary test entry; all four journal counts return to zero.
- Render the money diagram and select Health to show its £22 total, £20.50 programmes/payments and £1.50 administration, all explicitly illustrative.
- Render the natural-monopoly overview and sourced sector navigation.
- Visually inspect the desktop home page, TriMarc choices/result and money diagram.

The live check prompted two refinements: preserve scroll when selecting another money flow, and space labels around smaller amounts. A separate responsive-preview page contains real 390px and 768px iframes for visual verification without altering the app itself. It is excluded from search indexing and shares the current browser’s journal.
