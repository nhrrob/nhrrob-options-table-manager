# Skill: Release Plugin

This skill outlines the standard operating procedure for releasing a new version of the **NHR Database Cleaner & Optimizer** plugin.

**A release happens on a tag push, never on a version bump.** Pushing the tag `vX.Y.Z` runs `.github/workflows/deploy-on-pushing-a-new-tag.yml`: the 10up deploy to WordPress.org (after `composer install --no-dev`), and the GitHub release for that tag, with this version's `readme.txt` changelog as its notes. Don't create the GitHub release by hand.

## Versioning Definitions
- **Major Release**: Increment the second digit (0.1.0 bump). Example: `1.4.0` -> `1.5.0`.
- **Minor Release**: Increment the third digit (0.0.1 bump). Example: `1.4.0` -> `1.4.1`.

## Step 0: Start from `main`
Everything to be released is merged into `main` through pull requests first.
```bash
git checkout main && git pull origin main
git checkout -b release/X.Y.Z
```

## Step 0.4: PHP Compatibility Gate
The **PHP Compatibility** workflow (`.github/workflows/php.yml`) must be green on the release PR: PHPCS with PHPCompatibilityWP, and on every PHP version from 7.4 up a syntax check, the unit tests and the runtime smoke test. The newest, not yet released PHP version is allowed to fail, but read its log. To run the smoke test locally on one PHP version: `wp eval-file .github/ci/smoke.php` from the site root (read-only; set `SMOKE_PLUGIN_DIR` when the script is not inside the plugin being tested).

## Step 0.5: Security Gate (WP.org automated release review)
WordPress.org scans every release after the SVN commit and **blocks high-risk releases** (make.wordpress.org/plugins/2026/09/09/automated-security-review-for-plugin-releases/). Do not tag until:
1. The **Security Review** workflow (`.github/workflows/security.yml`) is green on the release PR: Semgrep PHP security rules, PHPStan, and the endpoint authorization probe (AJAX, REST and abilities).
2. Run the probe locally against a throwaway site if any AJAX/REST endpoint or ability changed:
   ```bash
   python3 .github/security/probe.py --wp "wp --path=/path/to/throwaway-site" \
     --script /path/to/throwaway-site/wp-content/plugins/nhrrob-options-table-manager/.github/security/endpoint-probe.php
   ```
   Never against a site with real data. Writes are blocked, but responses are printed.
3. Manually review anything a tool can't judge: new imports/uploads, `unserialize()`, writes on front-end requests, and the **Security invariants** section of `CLAUDE.md`.

## Step 1: Version Bumping
On the `release/X.Y.Z` branch:
1. **Main Plugin File**: Update the `Version:` header and `const VERSION` in `nhrrob-options-table-manager.php`.
2. **package.json**: Update `"version"`.
3. **Readme File**:
   - Update `Stable tag:` in `readme.txt`.
   - Add a new entry at the top of `== Changelog ==` following the existing format (`= X.Y.Z - DD/MM/YYYY =`, then `- New: …` / `- Fixed: …` lines), and one under `== Upgrade Notice ==`.
4. **PRD**: Record the release in `.ai/PRD.md` §4.

## Step 2: Test the zip, then the PR
1. Build the zip the way it ships, from a clean export so the committed `--no-dev` autoloader is used:
   ```bash
   mkdir -p /tmp/otm/nhrrob-options-table-manager && git archive HEAD | tar -x -C /tmp/otm/nhrrob-options-table-manager
   (cd /tmp/otm && wp dist-archive nhrrob-options-table-manager)
   ```
2. Install it over the released version on a local site with sample data: settings kept, screens load in light and dark, the smoke test and Plugin Check pass.
3. Commit (`Release X.Y.Z`), push the branch and open a pull request into `main` following the repo's template.

## Step 3: Approval, tag, trunk
1. **Wait for Approval**: Do NOT proceed until the USER has manually reviewed the PR and explicitly said "yes" or "proceed".
2. **Merge PR** into `main`, then:
   ```bash
   git checkout main && git pull origin main
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```
3. Watch the tag's workflow run: the WordPress.org deploy and the GitHub release must both succeed.
4. **Bring `trunk` up to `main`** (its push only updates the WordPress.org readme and assets):
   ```bash
   git push origin main:trunk
   ```
