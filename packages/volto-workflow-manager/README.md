# @plone-collective/volto-workflow-manager

A visual workflow editor for Plone, as a Volto control panel.

[![npm](https://img.shields.io/npm/v/@plone-collective/volto-workflow-manager)](https://www.npmjs.com/package/@plone-collective/volto-workflow-manager)
[![Documentation](https://img.shields.io/badge/-Documentation-blue?style=flat-square)](https://collective.github.io/workflow-manager/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://collective.github.io/workflow-manager/storybook/)
[![CI](https://github.com/collective/workflow-manager/actions/workflows/main.yml/badge.svg)](https://github.com/collective/workflow-manager/actions/workflows/main.yml)

`@plone-collective/volto-workflow-manager` is the Volto frontend of Workflow Manager.
Plone workflows decide who can see and change content as it moves through states such as private, pending review, and published.
This add-on shows a workflow as a graph of states and transitions, and lets site administrators create and edit workflows without writing GenericSetup XML.

It is the user interface only: it needs the backend add-on [`collective.workflowmanager`](https://pypi.org/project/collective.workflowmanager/), which provides the REST API services, installed in the Plone site.
Its Plone Aurora counterpart is [`@plone-collective/aurora-workflow-manager`](https://www.npmjs.com/package/@plone-collective/aurora-workflow-manager).

## Features

- A control panel at `/controlpanel/workflowmanager`, listed in **Site Setup**, that lists the workflows of the site.
- A graph editor to add, connect, and delete states and transitions.
- A sidebar to edit the title, permissions, roles, and guards of a state or a transition.
- A sanity check that reports problems, such as states that no transition reaches.
- Assignment of a workflow to a content type, with an optional update of the security of the existing content.

The [Storybook](https://collective.github.io/workflow-manager/storybook/) shows each component.

## Compatibility

Volto 19, with Plone 6.1 or 6.2 and `collective.workflowmanager` on the backend.

## Installation

Install the backend add-on [`collective.workflowmanager`](https://pypi.org/project/collective.workflowmanager/) in your Plone site first: its README and the [documentation](https://collective.github.io/workflow-manager/) explain how.

Then install this add-on in your Volto project.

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

Then open **Site Setup › Workflow Manager**.
Only users with the `Manage portal` permission can use it.

## Contribute

- [Documentation](https://collective.github.io/workflow-manager/)
- [Storybook](https://collective.github.io/workflow-manager/storybook/)
- [Issue tracker](https://github.com/collective/workflow-manager/issues)
- [Source code](https://github.com/collective/workflow-manager/tree/main/packages/volto-workflow-manager)

The repository's README explains how to set up a development environment and run the unit and acceptance tests.

## Credits

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

## License

The project is licensed under the MIT License.
