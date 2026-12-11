---
myst:
  html_meta:
    "description": "Terms used in the Workflow Manager documentation."
    "property=og:description": "Terms used in the Workflow Manager documentation."
    "property=og:title": "Glossary"
    "keywords": "Plone, Volto, workflow, glossary, term, definition"
---

(glossary-label)=

# Glossary

```{glossary}
:sorted: true

Plone
    [Plone](https://plone.org/) is an open source content management system.

Volto
    [Volto](https://github.com/plone/volto) is the React frontend of Plone.

Plone Aurora
Aurora
    [Plone Aurora](https://github.com/plone/aurora) is the next React frontend of Plone, built on React Router.
    Its administration interface is the {term}`CMSUI`.

CMSUI
    The CMSUI is the administration interface of Plone Aurora.
    It holds the toolbar, the sidebar, and the control panels.

add-on
    An add-on extends Plone.
    A backend add-on is a Python package.
    A Volto or Plone Aurora add-on is a JavaScript package.

workflow
    A workflow is the set of states that a content item can be in, and the transitions between them.
    Each state sets who can do what with the content item.

state
    A state is one step of a workflow, such as `private` or `published`.
    It maps permissions to roles.

transition
    A transition moves a content item from one state to another.
    Its guard decides who can run it.

guard
    The conditions a user must meet to run a transition: a permission, a role, a group, or an expression.

Markedly Structured Text
MyST
    [Markedly Structured Text (MyST)](https://myst-parser.readthedocs.io/en/latest/) is the flavor of Markdown this documentation is written in.
```
