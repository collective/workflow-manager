---
myst:
  html_meta:
    "description": "Install the Workflow Manager add-ons in the backend and the Volto frontend of a Plone project."
    "property=og:description": "Install the Workflow Manager add-ons in the backend and the Volto frontend of a Plone project."
    "property=og:title": "Install Workflow Manager"
    "keywords": "Plone, Volto, Workflow Manager, install, add-on"
---

# Install Workflow Manager

This guide shows you how to install Workflow Manager in a Plone project.
You need both add-ons.
The Volto add-on calls the REST API services of the backend add-on.

(install-backend-label)=

## Install the backend add-on

Add `collective.workflowmanager` to the dependencies of your backend package, in its {file}`pyproject.toml`.

```toml
[project]
dependencies = [
    "collective.workflowmanager",
]
```

Load its configuration: add it to the {file}`dependencies.zcml` of your backend package.

```xml
<include package="collective.workflowmanager" />
```

Then install the dependencies of your project again.
In a project created with Cookieplone, run the following command in the {file}`backend` folder.

```shell
make install
```

Restart Plone, then activate the add-on in {menuselection}`Site Setup --> Add-ons`.
To activate it with your site policy instead, add its profile to the dependencies in your {file}`metadata.xml`.

```xml
<dependencies>
  <dependency>profile-collective.workflowmanager:default</dependency>
</dependencies>
```

(install-frontend-label)=

## Install the Volto add-on

Add `@plone-collective/volto-workflow-manager` to the `dependencies` and to the `addons` of your Volto project, in its {file}`package.json`.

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

Then install the dependencies of your project again.
In a project created with Cookieplone, run the following command in the {file}`frontend` folder.

```shell
make install
```

Restart Volto.
{menuselection}`Site Setup --> Workflow Manager` now opens the control panel.
