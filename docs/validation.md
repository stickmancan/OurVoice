# Validation

## Automated checks

- 22 meaningful Node tests pass, covering journal state and backups, all 375 valid TriMarc combinations, malformed settings and money conservation.
- All JavaScript source files pass syntax checks.
- Build creates an explicit static asset set and a standalone portable HTML export.
- Development server checks cover correct MIME types, HEAD, missing files, malformed paths, path traversal, hidden files and rejected mutation methods.
- A development DOM harness exercises 26 routes and main journal/editor/TriMarc actions. It confirms legitimate zero reception, escaped user text, invalid source rejection, history, bookmarks, explicit consent including zero, separated belief/reception, backup restore and clear-state behaviour. The harness is not a substitute for browser rendering or native form behaviour.

## Browser verification

Live browser verification is being completed after GitHub Pages deployment. This section will be updated with observed outcomes before final delivery.
