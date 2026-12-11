<p align="center">
  <h1 align="center">Workflow Manager</h1>
  <p align="center">
    A visual workflow editor for Plone, for the Volto and Plone Aurora frontends.
  </p>
</p>

<p align="center">
  <img alt="Plone 6.1 and 6.2" src="https://img.shields.io/badge/Plone-6.1%20%7C%206.2-blue?style=flat-square" />
  <img alt="Volto 19" src="https://img.shields.io/badge/Volto-19-green?style=flat-square" />
  <img alt="Plone Aurora" src="https://img.shields.io/badge/Plone%20Aurora-1.0%20alpha-purple?style=flat-square" />
  <img alt="Node 22 and 24" src="https://img.shields.io/badge/Node-22%20%7C%2024-brightgreen?style=flat-square" />
  <img alt="License: GPL-2.0 (backend), MIT (frontend)" src="https://img.shields.io/badge/License-GPL--2.0%20%7C%20MIT-yellow?style=flat-square" />
  <a href="https://github.com/collective/workflow-manager/actions/workflows/main.yml"><img alt="CI" src="https://github.com/collective/workflow-manager/actions/workflows/main.yml/badge.svg" /></a>
</p>

<p align="center">
  <a href="https://collective.github.io/workflow-manager/">Documentation</a>
  ·
  <a href="https://collective.github.io/workflow-manager/storybook/">Volto Storybook</a>
  ·
  <a href="https://collective.github.io/workflow-manager/storybook-aurora/">Aurora Storybook</a>
</p>

Workflow Manager lets site administrators create and edit Plone workflows from the browser.
Workflows appear as a graph of states and transitions.
You can add, rename, and delete states and transitions, set their permissions and guards, assign a workflow to a content type, and check a workflow for unreachable states.

It has four packages, released together from this repository:

| Package | What it is | License |
|---|---|---|
| [`collective.workflowmanager`](packages/collective-workflowmanager) | The Plone backend add-on: REST API services that read and change workflows | GPL-2.0 |
| [`@plone-collective/volto-workflow-manager`](packages/volto-workflow-manager) | The Volto add-on: the control panel with the graph editor | MIT |
| [`@plone-collective/aurora-workflow-manager`](packages/aurora-workflow-manager) | The Plone Aurora add-on: the same control panel, for Aurora | MIT |
| [`@plone-collective/workflow-manager-core`](packages/workflow-manager-core) | The code both frontend add-ons share: types, graph helpers, and reducers | MIT |

Workflow Manager supports Plone 6.1 and 6.2 on Python 3.11 to 3.14, with Volto 19 or Plone Aurora 1.0 (alpha).

## Install

Install the backend add-on, then the add-on of your frontend: Volto or Plone Aurora.

### Backend

1.  Add `collective.workflowmanager` to the dependencies of your backend package, in its `pyproject.toml`.

    ```toml
    [project]
    dependencies = [
        "collective.workflowmanager",
    ]
    ```

2.  Load its configuration: add it to the `dependencies.zcml` of your backend package.

    ```xml
    <include package="collective.workflowmanager" />
    ```

3.  Install the dependencies of your project again.
    In a project created with Cookieplone, run the following command in the `backend` folder.

    ```shell
    make install
    ```

4.  Restart Plone, then install the add-on in your site, in **Site Setup › Add-ons**.
    To install it with your own profile instead, add `profile-collective.workflowmanager:default` to the dependencies in its `metadata.xml`.

### Volto

1.  Add `@plone-collective/volto-workflow-manager` to the `dependencies` and to the `addons` of your Volto project, in its `package.json`.

    ```json
    {
      "dependencies": {
        "@plone-collective/volto-workflow-manager": "*"
      },
      "addons": [
        "@plone-collective/volto-workflow-manager"
      ]
    }
    ```

2.  Install the dependencies of your project again.
    In a project created with Cookieplone, run the following command in the `frontend` folder.

    ```shell
    make install
    ```

3.  Restart Volto.

### Plone Aurora

A Plone site for Aurora needs `plone.volto` 6.2.1 or later, with its `plone.volto:aurora` profile installed.

1.  Add `@plone-collective/aurora-workflow-manager` to the `dependencies` of your Aurora app, in its `package.json`.

    ```json
    {
      "dependencies": {
        "@plone-collective/aurora-workflow-manager": "*"
      }
    }
    ```

2.  Register the add-on in the `registry.config.ts` of your app.

    ```ts
    import { addons } from '@plone/aurora/registry.config';

    addons.push('@plone-collective/aurora-workflow-manager');

    export { addons };
    ```

3.  Install the dependencies of your app again.
    In an app created with Cookieplone, run the following command in its folder.

    ```shell
    make install
    ```

4.  Restart Plone Aurora.

## Use

Only users with the `Manage portal` permission can use Workflow Manager.
By default, Plone grants it to the Manager role.

1.  Open **Site Setup › Workflow Manager**: `/controlpanel/workflowmanager` in Volto, `/@@controlpanel/workflowmanager` in Aurora.
2.  Create a workflow by copying an existing one.
3.  Add states and transitions in the graph.
4.  Edit the details of a state or a transition in the sidebar.
5.  Save the workflow.
6.  Assign the workflow to a content type.

The [documentation](https://collective.github.io/workflow-manager/) describes each step and the REST API.
The Storybooks of the [Volto](https://collective.github.io/workflow-manager/storybook/) and [Aurora](https://collective.github.io/workflow-manager/storybook-aurora/) add-ons show each component.

## Develop

To work on this repository, you need:

- Node.js 22 or 24, with [corepack](https://github.com/nodejs/corepack) enabled to provide pnpm
- [uv](https://docs.astral.sh/uv/), for the Plone backend
- Docker, for the demo stack and the acceptance test images
- GNU make

Clone the repository, and install the backend and both frontends.

```shell
git clone https://github.com/collective/workflow-manager.git
cd workflow-manager
make install
```

`make install` also creates two Plone sites with example content: `volto` for Volto, and `aurora` for Plone Aurora.
Start the backend at http://localhost:8080.

```shell
make backend-start
```

In a second terminal, start Volto at http://localhost:3000.

```shell
make volto-start
```

Or start Plone Aurora at http://localhost:3100.

```shell
make aurora-start
```

Log in as `admin` with the password `admin`.

Run the tests and the linters before you open a pull request.

```shell
make test
make lint
```

Each change needs a news fragment in the `news/` folder of the package it changes.
The [contributing guide](https://collective.github.io/workflow-manager/contributing.html) lists the folders, the `make` targets, and the acceptance tests.

## Credits

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

Thanks to everyone who contributed changes:
[kamleshyadav9929](https://github.com/kamleshyadav9929),
[MailariChatrgudi](https://github.com/MailariChatrgudi),
[Bhanuprakash2580](https://github.com/Bhanuprakash2580),
[GreevanHari](https://github.com/GreevanHari),
[Rampujitha-123](https://github.com/Rampujitha-123),
and [praneegagajendran-hub](https://github.com/praneegagajendran-hub).

## License

The backend package, `collective.workflowmanager`, is licensed under the GNU General Public License, version 2.
The Node packages, `@plone-collective/volto-workflow-manager`, `@plone-collective/aurora-workflow-manager` and `@plone-collective/workflow-manager-core`, are licensed under the MIT License.
