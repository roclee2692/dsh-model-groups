# DSH Model Groups

English | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md)

An independent **DeepSeek Harness (DSH) model-picker plugin** for the web client. Version 0.1.0 targets DSH 0.1.1-rc.2. It organizes the host's existing model directory by API platform, then by model-name-based manufacturer groups, without changing the provider/model identifiers used for selection.

## Features and boundaries

- Expandable platform and manufacturer groups keep the original model objects and provider/model IDs. Manufacturer labels are heuristics based on ID prefixes, not verified vendor identities; unknown IDs remain in Other/platform routing.
- The picker uses the host's `modelDirectories` service and overrides only the `conversation.input.model` UI slot. The built-in plugin still owns `/model` and supplies the shared directory.
- Model selection sends the original provider and model IDs and the default reasoning effort if supplied. The reasoning dropdown uses host metadata and resubmits that selection with the chosen effort. No new reasoning capabilities, providers, credentials, or automatic model routing are added.
- The native HTML `<dialog>` top layer avoids clipping by theme containers. The community skin and EAC marketplace are not replaced. The package declares a web client; its server entry point is a no-op. Addressed subagent sessions cannot select models through this extension.

A visible directory entry does not prove an API call will work. Confirm the current selection in the host after switching: the client treats a fulfilled selection promise as success and a rejected promise as failure, without inspecting a fulfilled result for a failure flag. This can matter if a host version reports failure in the returned value.

## Installation and removal

1. Start with a compatible DSH release and an isolated test profile. The historical integration target is **0.1.1-rc.2**, not an assurance of support for future versions.
2. Install a pinned checkout or package into that profile using the DSH profile plugin mechanism. See the [upstream bundle and profile guide](https://github.com/deepseek-ai/DeepSeek-Harness/blob/master/docs/user/develop/basic/publish.md) for current installation syntax; check your installed DSH version for differences. The community listing is [dsh-model-groups (roclee2692)](https://awesome-dsh-plugin.com/p/roclee2692/dsh-model-groups/).
   For example, current upstream syntax supports `dsh plugin --profile demo add github:roclee2692/dsh-model-groups#6ca692a48e7b5074398fa667fe558d09437f9cea`. Use only trusted plugin code; installation runs third-party code with host permissions. This command is an example, not a newly tested installation.
3. Check the profile's effective configuration. Current DSH documentation describes automatic bundle activation on installation. If not already activated, use **one** of these paths:
   - Add `dsh-model-groups` to the profile's `dsh.profile.bundles`.
   - Insert the entry from [cordis.patch.yml](cordis.patch.yml) into its profile patch.
   
   Do not activate both paths. Leave the built-in model-selection plugin enabled.
4. Start that profile, open the model picker, expand a platform and manufacturer group, and verify the resulting provider/model in the host after making a selection. A visible model does not certify inference access.
5. To restore the built-in picker, remove this extension and any manual activation entry from the profile, then restart it. No host credentials are needed by this extension.

## Validation

Run from a checkout with Node.js supporting its built-in test runner:

```sh
npm test
```

The [two unit tests](tests/groups.test.mjs) cover prefix grouping, fallback labels, and preservation of model identity and provider IDs. They do not launch DSH or invoke model APIs.

The original project documentation records integration checks on DSH 0.1.1-rc.2 for manufacturer disclosure, exact provider/model selection routing, native top-layer placement and Escape dismissal, including a macOS EAC installed profile inspected through its live server in Chromium. This is historical evidence, not a guarantee for later DSH releases, native WKWebView or successful inference.

## Source and license

- [package.json](package.json): package, bundle and web-client manifest
- [cordis.patch.yml](cordis.patch.yml): bundle activation patch
- [lib/client.js](lib/client.js): grouping, dialog and slot integration
- [lib/index.js](lib/index.js): no-op server entry point
- [tests/groups.test.mjs](tests/groups.test.mjs): grouping unit tests

The translations are repository documentation; the current package manifest lists only `README.md` for inclusion.

Independent extension using DSH's open-source slot and model-directory APIs; not an official DSH plugin or replacement theme. The existing EAC community marketplace remains unchanged. [MIT License](LICENSE).
