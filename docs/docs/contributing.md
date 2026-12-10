---
myst:
  html_meta:
    "description": "Set up the Workflow Manager repository, run its tests, and build this documentation."
    "property=og:description": "Set up the Workflow Manager repository, run its tests, and build this documentation."
    "property=og:title": "Contributing"
    "keywords": "Plone, Volto, collective.workflowmanager, volto-workflow-manager, contributing, development, tests"
---

(contributing)=

# Contributing

The repository holds both packages, the projects that develop them, and this documentation.

| Path | Holds |
|---|---|
| `packages/collective-workflowmanager/` | `collective.workflowmanager`, published to PyPI |
| `packages/volto-workflow-manager/` | `@plone-collective/volto-workflow-manager`, published to npm |
| `backend/` | `demo`, the Plone project to develop and try `collective.workflowmanager` |
| `volto/` | The Volto project to develop and try `@plone-collective/volto-workflow-manager` |
| `docs/` | This documentation |

`repository.toml` describes this layout for [repoplone](https://pypi.org/project/RepoPlone/).
`backend` and `volto` are its components, and each package names the component it belongs to.

Report problems and propose changes on [GitHub](https://github.com/collective/workflow-manager).

(contributing-setup-label)=

## Set up

You need [uv](https://docs.astral.sh/uv/), Node.js 22 or 24, and [pnpm](https://pnpm.io/).

Install both packages from the repository root.

```shell
make install
```

The installation of the backend also creates the Plone site `volto`, with the example content of the demo project.
The virtual environment is in `.venv`, at the repository root.

(contributing-run-label)=

## Run

Start the backend at `http://localhost:8080`.

```shell
make backend-start
```

In a second terminal, start the Volto frontend at `http://localhost:3000`.

```shell
make volto-start
```

Log in as `admin`, with the password `admin`.

(contributing-test-label)=

## Test

Run all test suites from the repository root.

```shell
make test
```

Or run one of them.

```shell
make backend-test
make volto-test
```

`make backend-test` runs the tests of `collective.workflowmanager` and those of the demo project.
`make volto-test` runs the unit tests of the Volto add-on with Vitest.

The acceptance tests use [Playwright](https://playwright.dev/).
They live in `volto/acceptance/tests`.
Install the browser they use once.

```shell
make -C volto install-acceptance
```

Start the acceptance backend and frontend, each in its own terminal.
The backend is the demo project's acceptance layer, reset before and after each test.

```shell
make acceptance-backend-start
```

```shell
make acceptance-volto-dev-start
```

Then open the Playwright UI.

```shell
make acceptance-volto-test
```

To run the tests headless, as continuous integration does, run `make -C volto ci-acceptance-test`.

(contributing-lint-label)=

## Format and lint

```shell
make format
make lint
```

`make lint` also checks the types of the Volto add-on with TypeScript.

(contributing-docs-label)=

## Documentation

This documentation is written in {term}`MyST`, and structured following [Diátaxis](https://diataxis.fr/).
`make install` installs its tools in the repository virtual environment, with the `docs` extra of the demo project.
Preview it while you edit.

```shell
make docs-live
```

Before proposing a change, build it and run the checks.

```shell
cd docs
make html
make linkcheckbroken
make vale
```

(contributing-changelog-label)=

## Changelog

Every change carries a news fragment, in the folder of the part it changes.

| Part | Folder |
|---|---|
| The repository | `news/` |
| `collective.workflowmanager` | `packages/collective-workflowmanager/news/` |
| `@plone-collective/volto-workflow-manager` | `packages/volto-workflow-manager/news/` |

Name a fragment after its issue, as `42.bugfix`, or with a short slug, as `+layout.feature`.
Its type is one of `breaking`, `feature`, `bugfix`, `internal`, or `documentation`.
`collective.workflowmanager` also accepts `tests`.
End the fragment with your GitHub handle, as `@ericof`.

A pull request without a news fragment fails the changelog check, unless it has the `skip changelog` label.

(contributing-releases-label)=

## Releases

Both packages are released together, with one version.
`repoplone release` bumps the versions, builds the changelogs, tags the release, and creates it on GitHub.
It uploads nothing itself.
Publishing the GitHub release starts the `Release` workflow, `.github/workflows/release.yml`.

That workflow publishes `collective.workflowmanager` to PyPI and `@plone-collective/volto-workflow-manager` to npm.
A pre-release goes to the npm dist-tag named after it, as `alpha` for `1.0.0-alpha.1`, and a final release to `latest`.

Both registries use trusted publishing.
The repository stores no token.
Each package needs a trusted publisher on its registry with these values:

| Setting | Value |
|---|---|
| Repository | `collective/workflow-manager` |
| Workflow | `release.yml` |
| Environment | `release` |

npm checks the publisher against `release.yml`, even though `release-npm.yml` runs the publish.

If publishing fails, run the `Release` workflow by hand from `main`, with the tag of the release.
It skips the versions already on a registry.

(contributing-pages-label)=

## Documentation site

The `GitHub Pages` workflow, `.github/workflows/pages.yml`, publishes this documentation on every push to `main` that changes it.
It publishes the Storybook of the Volto add-on with it, under `/storybook/`.
