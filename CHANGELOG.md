# Changelog

## 1.1.1 - 2026-12-28

### Added

- `csrf` generates a 32 byte URL-safe CSRF token. `-b` accepts 16 to 1024 bytes, the same range as `token`.

## 1.1.0 - 2026-12-23

### Security

- Keys are now generated from `crypto.randomBytes`. Version 1.0.4 and earlier used `Math.random()`, which is not a cryptographically secure source. Regenerate every key created with those versions.
- Fixed an off-by-one error that made keys shorter than requested. With 1.0.4, about 17% of `tiny`, 38% of `strong` and 44% of `ultra` keys were missing characters.
- Values that would cause modulo bias are rejected and drawn again, so every character of a charset is equally likely.

### Fixed

- `-l`, `-c` and `-u` now work. In 1.0.4 they were accepted but ignored.
- Invalid input such as `-l 0`, an unknown charset or an unknown command now fails with an error and exit code 1 instead of printing a key.

### Added

- Passwords: `phrase` (EFF large wordlist), `pin`, `wifi`, `backup`, `recovery`, and `-a` to leave out look-alike characters.
- Secrets and tokens: `hex`, `base64`, `base64url`, `token`, `apikey` with `--prefix`, `jwt`, `hmac`, `webhook`, `totp`, `salt`, `aes256`, `psk`, and `-b` to choose the number of random bytes.
- Identifiers: `uuid`, `uuidv7`, `ulid`, `nanoid`, `objectid`.
- Key pairs: `ed25519`, `rsa`, `wireguard`, and the post-quantum `mlkem` and `mldsa` on Node.js versions that support them, with `--size` and `--format pem|jwk`.
- Frameworks: `laravel`, `codeigniter4`, `symfony`, `django`, `rails`, `flask`, `authjs`, `phoenix`, `wordpress`.
- Test suite and CI on Node.js 12 to 26.

### Changed

- The package has no runtime dependencies. `commander` was removed.
- Requires Node.js 12 or later.
- The license is now MIT.
- `codeigniter` keeps its previous output format. Use `codeigniter4` for the format `php spark key:generate` produces.

## 1.0.4 - 2019-04-09

- Last release before the rewrite.
