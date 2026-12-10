# syntax=docker/dockerfile:1
ARG PLONE_VERSION=6.2.3
FROM plone/server-builder:${PLONE_VERSION} AS builder

WORKDIR /app


# Built from the repository root: `docker build . -f backend/<Dockerfile>`.
# The demo project goes to `src`, and the add-on to
# `packages/collective-workflowmanager`, where `../packages` in `mx.ini` finds it.
COPY backend/scripts/ scripts/
COPY backend src
COPY packages/collective-workflowmanager packages/collective-workflowmanager

# Install local requirements and pre-compile mo files
RUN <<EOT
    set -e
    bin/pip install mxdev uv
    # Install the packages without their test and docs extras
    sed -i 's/-e \.\[[a-z,]*\]/./g' src/mx.ini
    sed -i '/^extras = /d' src/mx.ini
    cd /app/src
    # remove potentially existing virtualenv from local build
    rm -rf .venv
    ../bin/mxdev -c mx.ini
    ../bin/uv pip install -r requirements-mxdev.txt
    ../bin/python /compile_mo.py
EOT

FROM plone/server-prod-config:${PLONE_VERSION}

LABEL maintainer="Plone Foundation <collective@plone.org>" \
      org.label-schema.name="workflow-manager-backend" \
      org.label-schema.description="Workflow Manager backend image." \
      org.label-schema.vendor="Plone Foundation"

# Copy /app from builder
COPY --from=builder /app /app

RUN <<EOT
    set -e
    ln -s /data /app/var
EOT
