# Workflow Manager: demo project

The `backend` component of this repository: `demo`, a Plone project to develop and try [`collective.workflowmanager`](../packages/collective-workflowmanager/).
It is not published.

`demo` installs the add-on, from `../packages/collective-workflowmanager`, and has two profiles:

- `demo:default` installs `collective.workflowmanager`.
- `demo:volto` imports the example content of the Volto site.

`make create-site` creates the Plone site `volto`, for the Volto frontend in `../volto`.

## Development

From the root of the repository:

```shell
make backend-install
make backend-start
```

Log in as `admin` (password `admin`) and open the control panel "Workflow Manager".

The virtual environment is in `.venv`, at the root of the repository.

`make test` runs the tests of the add-on, in `../packages/collective-workflowmanager/tests`, and those of the demo project, in `tests`.
