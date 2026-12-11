# @plone-collective/aurora-workflow-manager

A visual workflow editor for Plone, as a control panel of [Plone Aurora](https://github.com/plone/aurora).

[![npm](https://img.shields.io/npm/v/@plone-collective/aurora-workflow-manager)](https://www.npmjs.com/package/@plone-collective/aurora-workflow-manager)
[![Documentation](https://img.shields.io/badge/-Documentation-blue?style=flat-square)](https://collective.github.io/workflow-manager/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://collective.github.io/workflow-manager/storybook-aurora/)
[![CI](https://github.com/collective/workflow-manager/actions/workflows/main.yml/badge.svg)](https://github.com/collective/workflow-manager/actions/workflows/main.yml)

`@plone-collective/aurora-workflow-manager` is the Plone Aurora frontend of Workflow Manager.
It shows a Plone workflow as a graph of states and transitions, and lets site administrators edit it.
It needs the backend add-on [`collective.workflowmanager`](https://pypi.org/project/collective.workflowmanager/), which provides the REST API services.
Its Volto counterpart is [`@plone-collective/volto-workflow-manager`](https://www.npmjs.com/package/@plone-collective/volto-workflow-manager).

## Features

- A control panel at `/@@controlpanel/workflowmanager`, listed in **Site Setup**, that lists the workflows of the site.
- A graph editor to add, connect, and delete states and transitions.
- Tabs in the sidebar of the CMSUI to edit the title, permissions, roles, and guards of a state or a transition.
- A sanity check that reports problems, such as states that no transition reaches.
- Assignment of a workflow to a content type, with an optional update of the security of the existing content.

The [Storybook](https://collective.github.io/workflow-manager/storybook-aurora/) shows each component.

## Compatibility

Plone Aurora 1.0 (alpha), with Plone 6.1 or 6.2 on the backend.
The Plone site needs `collective.workflowmanager`, and `plone.volto` 6.2.1 or later with its `plone.volto:aurora` profile installed.

## Installation

Install the backend add-on [`collective.workflowmanager`](https://pypi.org/project/collective.workflowmanager/) in your Plone site first.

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

Then open **Site Setup › Workflow Manager**.
Only users with the `Manage portal` permission can use it.

## Contribute

- [Documentation](https://collective.github.io/workflow-manager/)
- [Storybook](https://collective.github.io/workflow-manager/storybook-aurora/)
- [Issue tracker](https://github.com/collective/workflow-manager/issues)
- [Source code](https://github.com/collective/workflow-manager/tree/main/packages/aurora-workflow-manager)

The repository's README explains how to set up a development environment and run the unit and acceptance tests.

## Credits

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

## License

The project is licensed under the MIT License.
