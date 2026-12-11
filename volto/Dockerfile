# syntax=docker/dockerfile:1
# Built from the repository root: `docker build . -f volto/Dockerfile`.
ARG VOLTO_VERSION=latest
FROM plone/frontend-builder:${VOLTO_VERSION} AS builder

# The workspace names the add-on as `../packages/volto-workflow-manager`, but the
# builder's pnpm installs nothing in projects outside `/app`. It goes to
# `/app/packages/volto-workflow-manager` instead, and the workspace and the lockfile
# are rewritten to match.
COPY --chown=node packages/volto-workflow-manager /app/packages/volto-workflow-manager
COPY --chown=node packages/workflow-manager-core /app/packages/workflow-manager-core
COPY --chown=node volto/volto.config.js /app/
COPY --chown=node volto/package.json /app/package.json.temp
COPY --chown=node volto/mrs.developer.json /app/
COPY --chown=node volto/pnpm-workspace.yaml /app/
COPY --chown=node volto/pnpm-lock.yaml /app/pnpm-lock.yaml

RUN --mount=type=cache,id=pnpm,target=/app/.pnpm-store,uid=1000 <<EOT
    set -e
    sed -i 's#\.\./packages/#packages/#' pnpm-workspace.yaml pnpm-lock.yaml
    python3 -c "import json; orig_data = json.load(open('package.json.temp')); orig_deps = orig_data['dependencies']; data = json.load(open('package.json')); data['dependencies'].update(orig_deps); json.dump(data, open('package.json', 'w'), indent=2)"
    rm package.json.temp
    pnpm dlx mrs-developer missdev --no-config --fetch-https
    pnpm install && pnpm build:deps
    pnpm --filter @plone-collective/workflow-manager-core build
    pnpm build
    # This is necessary because the build is trying to recreate the node_modules folder
    # by telling it to CI=1 it will just recreate them
    CI=1 pnpm install --prod
EOT

FROM plone/frontend-prod-config:${VOLTO_VERSION}

LABEL maintainer="Plone Foundation <collective@plone.org>" \
      org.label-schema.name="workflow-manager-frontend" \
      org.label-schema.description="Workflow Manager frontend image." \
      org.label-schema.vendor="Plone Foundation"

COPY --from=builder /app/ /app/

RUN <<EOT
    set -e
    CI=1 npm i -g corepack@latest && corepack enable pnpm
    CI=1 corepack use pnpm@10.20.0
    CI=1 corepack prepare pnpm@10.20.0 --activate
EOT
