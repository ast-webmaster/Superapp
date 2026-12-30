@AGENTS.md

## Release versioning

- After finishing a feature or fix, bump `expo.version` in `app.json`: minor for a feature (`1.0.0` to `1.1.0`), patch for a fix (`1.1.0` to `1.1.1`). Do this in the same change as the work.
- Never touch `android.versionCode`: EAS raises it (`appVersionSource: remote`, `autoIncrement`).
- The version is a label for store builds. It is not part of the native fingerprint, so bumping it does not force a new build. An over-the-air update does not change the version users see in Google Play.
- Do not commit, push or tag unless asked. A push to `master` deploys to production through `.eas/workflows/deploy-to-production.yml`.
