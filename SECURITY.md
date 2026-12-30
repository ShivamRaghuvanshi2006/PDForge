# Security Policy

## Client-Side Hardening

- **DOM XSS Mitigation:** Uploaded PDF filenames are rendered via `textContent` / DOM nodes instead of `innerHTML`.
- **Optional Gemini API Key Handling:** Runtime keys supplied by the user are stored in `sessionStorage` (cleared when the browser tab closes) rather than persistent `localStorage`, and sent in the `x-goog-api-key` request header instead of URL query strings.
- **No Committed Credentials:** Never commit API keys or tokens into HTML files or Git history.

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories or email `raghuvanshishivam2006@gmail.com`.
