<p align="center">
  <h1 align="center">Volto Workflow Manager</h1>
  <p align="center">
    A visual workflow editor for Plone built for Volto.
  </p>
</p>

<p align="center">
  <img alt="Plone 6.1 and 6.2" src="https://img.shields.io/badge/Plone-6.1%20%7C%206.2-blue?style=flat-square" />
  <img alt="Volto 19" src="https://img.shields.io/badge/Volto-19-green?style=flat-square" />
  <img alt="Node 22" src="https://img.shields.io/badge/Node-22-brightgreen?style=flat-square" />
  <img alt="License: GPL-2.0 (backend), MIT (frontend)" src="https://img.shields.io/badge/License-GPL--2.0%20%7C%20MIT-yellow?style=flat-square" />
  <img alt="Pull requests welcome" src="https://img.shields.io/badge/PRs-Welcome-success?style=flat-square" />
</p>

Volto Workflow Manager is a visual workflow editor for Plone.  
It lets you create, manage, and edit workflows inside the Volto UI using a simple graph-based interface.

---

## Prerequisites

To develop or try the add-on from this repository, you need:

- Node.js 22, with [corepack](https://github.com/nodejs/corepack) enabled to provide pnpm
- [uv](https://docs.astral.sh/uv/), for the Plone backend
- Docker, for the demo stack and the acceptance test images
- GNU make

## Installation

This package is a Volto add-on. To install it in your Volto project:

1. Add `workflow-manager` to your project's `package.json`:

    ```json
    {
      "addons": ["workflow-manager"]
    }
    ```

2. Install dependencies:

    ```bash
    pnpm install
    ```

3. Start the Volto development server:

    ```bash
    pnpm start
    ```

---

## How to Use

1. Open the **Control Panel** and select **Workflow Manager**.
2. Create a new workflow if one does not exist.
3. Add states and transitions using the graph interface.
4. Edit state and transition details from the sidebar.
5. Assign permissions and roles as needed.
6. Save changes using the Volto toolbar.

---

## Development Setup

If you want to contribute or customize the add-on locally:

## Requirements

- [Node.js 22](https://6.docs.plone.org/install/create-project.html#node-js) 
- [pnpm](https://pnpm.io/)
- [UV](https://6.docs.plone.org/install/create-project-cookieplone.html#uv)

### Installation 

1. Clone the repository:

```sh
git clone https://github.com/Manas-Kenge/workflow-manager.git
cd workflow-manager
```

2. Install dependencies for both Backend and Frontend:

```sh
make install
```

### Start the Servers

1. Start the **Backend** (Plone) at [http://localhost:8080/](http://localhost:8080/):

```sh
make backend-start
```

2. In a new terminal, start the **Frontend** (Volto) at [http://localhost:3000/](http://localhost:3000/):

```sh
make frontend-start
```

 Your Plone development environment is now live!


# License

This project is licensed under the MIT License.