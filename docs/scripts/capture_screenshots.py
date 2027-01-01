# /// script
# requires-python = ">=3.12"
# dependencies = [
#     "pillow",
#     "playwright",
# ]
# ///
"""Capture the screenshots of the Volto and Plone Aurora control panels.

Start the backend, the Volto frontend, and the Plone Aurora frontend first
(``make backend-start``, ``make volto-start``, ``make aurora-start``), then run
``make docs-screenshots`` from the repository root.

The browser window is 1180 pixels wide, and each image is scaled down to
740 pixels, as the Plone documentation style guide asks.
"""

from base64 import b64encode
from pathlib import Path
from PIL import Image
from playwright.sync_api import Page
from playwright.sync_api import sync_playwright
from urllib.parse import quote

import hashlib
import hmac
import json
import os
import subprocess
import sys
import urllib.request
import uuid


BACKEND = os.environ.get("BACKEND_URL", "http://localhost:8080")
VOLTO = os.environ.get("VOLTO_URL", "http://localhost:3000")
AURORA = os.environ.get("AURORA_URL", "http://localhost:3100")
USERNAME = os.environ.get("PLONE_USERNAME", "admin")
PASSWORD = os.environ.get("PLONE_PASSWORD", "admin")
# Plone Aurora signs its session cookie with COOKIE_SECRET, "default" if unset.
COOKIE_SECRET = os.environ.get("COOKIE_SECRET", "default")
WORKFLOW = "simple_publication_workflow"

VIEWPORT = {"width": 1180, "height": 900}
WIDTH = 740
OUTPUT = Path(__file__).parents[1] / "docs" / "_static" / "screenshots"


def get_token(site: str) -> str:
    """Log in to a Plone site through the REST API.

    :param site: The id of the Plone site.
    :returns: The JSON Web Token of the user.
    """
    request = urllib.request.Request(  # noqa: S310
        f"{BACKEND}/{site}/@login",
        data=json.dumps({"login": USERNAME, "password": PASSWORD}).encode(),
        headers={"Accept": "application/json", "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request) as response:  # noqa: S310
        return json.load(response)["token"]


def sign_cookie(value: str | dict[str, str]) -> str:
    """Sign a cookie value as ``@plone/react-router`` does.

    :param value: The value to keep in the cookie.
    :returns: The signed value.
    """
    encoded = b64encode(json.dumps(value).encode()).decode()
    digest = hmac.new(COOKIE_SECRET.encode(), encoded.encode(), hashlib.sha256)
    signature = b64encode(digest.digest()).decode().rstrip("=")
    return quote(f"{encoded}.{signature}", safe="")


def aurora_cookies(token: str, url: str) -> list[dict]:
    """The cookies of a login in Plone Aurora.

    Each version of Plone Aurora ignores the cookies of the others.

    :param token: The JSON Web Token of the user.
    :param url: The address of the site.
    :returns: The cookies, for ``add_cookies`` of a browser context.
    """
    session = str(uuid.uuid4())
    values = {
        "aurora_auth": {"token": token, "session": session},
        "aurora_auth_session": session,
        # The only cookie, before Plone Aurora renamed it
        "auth_seven": token,
    }
    return [
        {
            "name": name,
            "value": sign_cookie(value),
            "url": url,
            "httpOnly": True,
            "sameSite": "Lax",
        }
        for name, value in values.items()
    ]


def save(page: Page, name: str) -> None:
    """Take a screenshot of the page and scale it to the documentation width.

    :param page: The browser page.
    :param name: The file name, without extension.
    """
    path = OUTPUT / f"{name}.png"
    page.wait_for_timeout(1000)
    page.screenshot(path=path)
    with Image.open(path) as image:
        height = round(image.height * WIDTH / image.width)
        image.resize((WIDTH, height), Image.Resampling.LANCZOS).save(path)
    print(f"Saved {path.name}")


def main() -> None:
    """Capture the control panel and the editor in both frontends."""
    OUTPUT.mkdir(parents=True, exist_ok=True)
    # The browser of the Playwright version this script runs with.
    subprocess.run(
        [sys.executable, "-m", "playwright", "install", "chromium"], check=True
    )
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()

        volto = browser.new_context(viewport=VIEWPORT, base_url=VOLTO)
        volto.add_cookies([
            {"name": "auth_token", "value": get_token("volto"), "url": VOLTO}
        ])
        page = volto.new_page()
        page.goto("/controlpanel/workflowmanager")
        page.get_by_role("grid", name="Workflow table").wait_for()
        save(page, "volto-control-panel")
        page.goto(f"/controlpanel/workflowmanager?workflow={WORKFLOW}")
        page.locator(".react-flow").wait_for()
        save(page, "volto-editor")

        aurora = browser.new_context(viewport=VIEWPORT, base_url=AURORA)
        aurora.add_cookies(aurora_cookies(get_token("aurora"), AURORA))
        page = aurora.new_page()
        page.goto("/@@controlpanel/workflowmanager")
        page.get_by_role("grid").first.wait_for()
        save(page, "aurora-control-panel")
        page.goto(f"/@@controlpanel/workflowmanager?workflow={WORKFLOW}")
        page.locator(".react-flow").wait_for()
        save(page, "aurora-editor")

        browser.close()


if __name__ == "__main__":
    main()
