---
myst:
  html_meta:
    "description": "Create a workflow, change its states and transitions, and assign it to a content type with Workflow Manager."
    "property=og:description": "Create a workflow, change its states and transitions, and assign it to a content type with Workflow Manager."
    "property=og:title": "Edit a workflow"
    "keywords": "Plone, Volto, Aurora, Workflow Manager, workflow, state, transition"
---

# Edit a workflow

This guide shows you how to create a workflow and assign it to a content type.
You need the `Manage portal` permission.
The steps are the same in Volto and in Plone Aurora.
Where the two differ, select the tab of your frontend.

(edit-create-label)=

## Create a workflow

Every new workflow starts as a copy of an existing one.

1.  Open {menuselection}`Site Setup --> Workflow Manager`.
2.  Select {guilabel}`Add workflow`.
    In Volto, it is the plus icon in the toolbar.
    In Plone Aurora, it is a button above the list.
3.  Enter a name, and select the workflow to clone from.
4.  Select {guilabel}`Add`.

The editor opens the new workflow.
Its id is the name in lowercase, with underscores in place of spaces.

(edit-states-label)=

## Add states and transitions

The graph shows each {term}`state` as a node and each {term}`transition` as an arrow.

`````{tab-set}
:sync-group: frontend

````{tab-item} Volto
:sync: volto

```{image} /_static/screenshots/volto-editor.png
:alt: The workflow editor in Volto: the graph of the Simple Publication Workflow, with the Workflow, States, and Transitions tabs in the sidebar on the right.
```
````

````{tab-item} Plone Aurora
:sync: aurora

```{image} /_static/screenshots/aurora-editor.png
:alt: The workflow editor in Plone Aurora: the graph of the Simple Publication Workflow, with the Workflow, States, and Transitions tabs in the sidebar of the CMSUI.
```
````
`````

To add a state, select {guilabel}`Add State`, enter its name and description, and select {guilabel}`Add State` in the dialog.

To add a transition, select {guilabel}`Add Transition`.
Select its destination state, enter its name and description, and select {guilabel}`Add Transition` in the dialog.

Workflow Manager stores a new state or transition at once.

(edit-details-label)=

## Edit a state or a transition

1.  Select a state or a transition to open it in the sidebar.
2.  Change its title and description, its permissions and roles, or, for a transition, its {term}`guard`.
3.  Select {guilabel}`Save changes`.

````{tab-set}
:sync-group: frontend

```{tab-item} Volto
:sync: volto

{guilabel}`Save changes` is an icon in the toolbar on the left.
The tabs open in a sidebar to the right of the graph.
```

```{tab-item} Plone Aurora
:sync: aurora

{guilabel}`Save changes` is a button above the graph.
The tabs open in the sidebar of the {term}`CMSUI`, to the right of the graph.
To show or hide that sidebar, select the {guilabel}`Show or hide the sidebar` icon in the toolbar of the CMSUI.
Your changes stay in the tabs while the sidebar is hidden.
```
````

(edit-check-label)=

## Check the workflow

Select {guilabel}`Sanity Check`, then {guilabel}`View Validation Results` to read the report.
The check reports the following problems:

-   The workflow has no valid initial state.
-   No transition reaches a state.
-   A transition leads to a state that does not exist.
-   No state offers a transition.

(edit-assign-label)=

## Assign the workflow to a content type

1.  Select {guilabel}`Assign`.
2.  Select a content type.
3.  To apply the permissions of the new workflow to the existing content of that type, select {guilabel}`Also update the security of the existing content`.
4.  Select {guilabel}`Assign` in the dialog.

Without that option, existing content keeps the permissions of its old workflow.
To apply the new permissions later, call the `@update-security` service, described in {ref}`rest-api-workflows-label`.
