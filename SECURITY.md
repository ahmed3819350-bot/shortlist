# Security

## Reporting a problem

Please report security issues privately through **[Report a vulnerability](https://github.com/ahmed3819350-bot/shortlist/security/advisories/new)** on this repository, not in a public issue. Include the Shortlist version, what you did, and what happened. You will get a reply within 7 days.

## Verifying a download

Get Shortlist from the [Microsoft Store](https://apps.microsoft.com/detail/9MW4JWT2DS98), which signs the app and checks it when it installs.

Older versions are on this repository's [Releases](https://github.com/ahmed3819350-bot/shortlist/releases) page, each with the SHA-256 checksum of its installer. To check one, open PowerShell in the folder where you saved it and run:

```powershell
Get-FileHash .\Shortlist-Setup-<version>.exe -Algorithm SHA256
```

The result must match the checksum in the release notes. Release tags are protected and cannot be changed once published.

## How Shortlist handles your data

- It works offline, and the Store updates it. Only the older versions from the Releases page can check GitHub for an update, and only if you turn that on. A bug report is a draft in your own email app, and nothing leaves until you send it. Your CV, profile and job postings are never uploaded.
- Your profile and settings are stored on your own PC. Your documents are saved to the folder you choose.
- The app window runs sandboxed, cannot navigate to websites or open other windows, and only accepts requests from its own pages.
- The PDF engine runs in untrusted mode, with shell commands and other risky features turned off.
