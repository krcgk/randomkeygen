# Security Policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.1.x | Yes |
| 1.0.4 and earlier | No, these versions use `Math.random()` and must not be used |

## Reporting a vulnerability

Please do not open a public issue for security problems.

Report them privately through [GitHub security advisories](https://github.com/krcgk/randomkeygen/security/advisories/new) or by email to karaca.gkhan@gmail.com. Include the command you ran, the Node.js version and what you expected to happen.

You will get an answer within a week. Confirmed issues are fixed in a new release and listed in the changelog.

## Verifying a release

Releases are published from the `Release` GitHub Actions workflow with npm provenance. To check that an installed version was built from this repository:

```bash
npm audit signatures
```
