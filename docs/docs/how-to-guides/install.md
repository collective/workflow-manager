---
myst:
  html_meta:
    "description": "Install the Workflow Manager add-ons in the backend and in the Volto or Plone Aurora frontend of a Plone project."
    "property=og:description": "Install the Workflow Manager add-ons in the backend and in the Volto or Plone Aurora frontend of a Plone project."
    "property=og:title": "Install Workflow Manager"
    "keywords": "Plone, Volto, Aurora, Workflow Manager, install, add-on"
---

# Install Workflow Manager

This guide shows you how to install Workflow Manager in a Plone project.
Install the backend add-on, then the add-on of your frontend.
The frontend add-on calls the REST API services of the backend add-on.

A site runs either Volto or Plone Aurora.
Install only the add-on of the frontend your site runs.

````{grid} 1 1 2 2
:gutter: 3

```{grid-item-card} My site runs Volto
:link: install-volto-label
:link-type: ref

Install `@plone-collective/volto-workflow-manager`.
```

```{grid-item-card} My site runs Plone Aurora
:link: install-aurora-label
:link-type: ref

Install `@plone-collective/aurora-workflow-manager`.
```
````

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

(install-volto-label)=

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

```{image} /_static/screenshots/volto-control-panel.png
:alt: The Workflow Manager control panel in Volto, with the list of the workflows of the site.
```

(install-aurora-label)=

## Install the Plone Aurora add-on

Plone Aurora needs `plone.volto` 6.2.1 or later in the backend, with its `plone.volto:aurora` profile installed.
To install that profile with your site policy, add it to the dependencies in your {file}`metadata.xml`, next to the profile of the backend add-on.

```xml
<dependencies>
  <dependency>profile-collective.workflowmanager:default</dependency>
  <dependency>profile-plone.volto:aurora</dependency>
</dependencies>
```

Add `@plone-collective/aurora-workflow-manager` to the `dependencies` of your Plone Aurora app, in its {file}`package.json`.

```json
{
  "dependencies": {
    "@plone-collective/aurora-workflow-manager": "*"
  }
}
```

Register the add-on in the {file}`registry.config.ts` of your app.

```ts
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-workflow-manager');

export { addons };
```

Then install the dependencies of your app again.
In an app created with Cookieplone, run the following command in its folder.

```shell
make install
```

Restart Plone Aurora.
{menuselection}`Site Setup --> Workflow Manager` now opens the control panel, at {file}`/@@controlpanel/workflowmanager`.

```{image} /_static/screenshots/aurora-control-panel.png
:alt: The Workflow Manager control panel in Plone Aurora, with the list of the workflows of the site.
```
