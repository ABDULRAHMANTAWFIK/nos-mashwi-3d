#!/usr/bin/env python3
"""Publish Nos Mashwi static site to GitHub Pages via Git Data API.

main branch = site source + docs (screenshots excluded)
gh-pages branch = deployable static site only
Stops immediately on HTTP 429.
"""
import base64
import os
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.expanduser("~/workspace/custom-connectors/custom.github/bin"))
import gh

OWNER, REPO = "ABDULRAHMANTAWFIK", "nos-mashwi-3d"
ROOT = os.path.expanduser("~/workspace/nos-mashwi-3d-site")
PAGES_URL = f"https://abdulrahmantawfik.github.io/{REPO}/"
DESCRIPTION = "موقع مطعم نص مشوي — مشويات الفشن | Nos Mashwi restaurant website"


def check(status, what):
    if status == 429:
        raise SystemExit(f"STOP rate-limited during {what}")
    return status


def collect_main():
    files = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        rel = os.path.relpath(dirpath, ROOT)
        dirnames[:] = [d for d in dirnames if d not in {"screenshots", ".git", "__pycache__"}]
        for fn in filenames:
            if fn.endswith((".zip", ".pyc")):
                continue
            full = os.path.join(dirpath, fn)
            files.append((os.path.relpath(full, ROOT), full))
    return sorted(files)


def collect_pages():
    files = []
    for name in ("index.html", "styles.css", "app.js"):
        files.append((name, os.path.join(ROOT, name)))
    assets = os.path.join(ROOT, "assets")
    for dirpath, _dirnames, filenames in os.walk(assets):
        for fn in filenames:
            full = os.path.join(dirpath, fn)
            files.append((os.path.relpath(full, ROOT), full))
    return sorted(files)


def upload_blob(item):
    rel, full = item
    with open(full, "rb") as fh:
        data = fh.read()
    s, d, _ = gh.call(
        "POST",
        f"/repos/{OWNER}/{REPO}/git/blobs",
        {"content": base64.b64encode(data).decode(), "encoding": "base64"},
    )
    check(s, f"blob {rel}")
    if s not in (200, 201):
        raise SystemExit(f"blob failed {rel}: {s} {d.get('message', d)}")
    return {"path": rel.replace(os.sep, "/"), "mode": "100644", "type": "blob", "sha": d["sha"]}


def push_branch(branch, files, message, extra_files=None):
    print(branch, len(files), "files", flush=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        tree_items = list(ex.map(upload_blob, files))
    for path, content in (extra_files or {}).items():
        s, d, _ = gh.call(
            "POST",
            f"/repos/{OWNER}/{REPO}/git/blobs",
            {"content": content, "encoding": "utf-8"},
        )
        check(s, f"blob {path}")
        if s not in (200, 201):
            raise SystemExit(f"blob failed {path}: {s} {d.get('message', d)}")
        tree_items.append({"path": path, "mode": "100644", "type": "blob", "sha": d["sha"]})

    s, tree, _ = gh.call("POST", f"/repos/{OWNER}/{REPO}/git/trees", {"tree": tree_items})
    check(s, "tree")
    if s not in (200, 201):
        raise SystemExit(f"tree failed: {s} {tree.get('message', tree)}")

    s, ref, _ = gh.call("GET", f"/repos/{OWNER}/{REPO}/git/ref/heads/{branch}")
    check(s, f"ref lookup {branch}")
    parents = [ref["object"]["sha"]] if s == 200 else []

    s, commit, _ = gh.call(
        "POST",
        f"/repos/{OWNER}/{REPO}/git/commits",
        {"message": message, "tree": tree["sha"], "parents": parents},
    )
    check(s, "commit")
    if s not in (200, 201):
        raise SystemExit(f"commit failed: {s} {commit.get('message', commit)}")

    if parents:
        s, d, _ = gh.call(
            "PATCH",
            f"/repos/{OWNER}/{REPO}/git/refs/heads/{branch}",
            {"sha": commit["sha"], "force": True},
        )
    else:
        s, d, _ = gh.call(
            "POST",
            f"/repos/{OWNER}/{REPO}/git/refs",
            {"ref": f"refs/heads/{branch}", "sha": commit["sha"]},
        )
    check(s, f"ref update {branch}")
    print(branch, "commit", commit["sha"][:7], "ref status", s, flush=True)
    if s not in (200, 201):
        raise SystemExit(f"ref failed: {s} {d.get('message', d)}")
    return commit["sha"]


def main():
    s, d, _ = gh.call("GET", f"/repos/{OWNER}/{REPO}")
    check(s, "repo lookup")
    if s == 404:
        s, d, _ = gh.call(
            "POST",
            "/user/repos",
            {
                "name": REPO,
                "private": False,
                "description": DESCRIPTION,
                "homepage": PAGES_URL,
            },
        )
        check(s, "repo create")
        print("create repo", s, d.get("full_name"), d.get("message", ""), flush=True)
        if s not in (200, 201):
            raise SystemExit(f"create failed {s} {d.get('message', d)}")
    elif s == 200:
        desc = d.get("description") or ""
        homepage = d.get("homepage") or ""
        print("repo exists", s, d.get("full_name"), "private", d.get("private"), flush=True)
        if "نص مشوي" not in desc and PAGES_URL not in homepage:
            raise SystemExit("repo exists but does not look like Nos Mashwi; refusing to overwrite")
        if d.get("private"):
            raise SystemExit("repo exists but is private; refusing to change visibility automatically")
    else:
        raise SystemExit(f"repo lookup failed {s} {d.get('message', d)}")

    push_branch(
        "main",
        collect_main(),
        "Nos Mashwi website — dark fiery hero, real grill photos, menu and order list",
    )
    push_branch(
        "gh-pages",
        collect_pages(),
        "Publish Nos Mashwi site to GitHub Pages",
        extra_files={".nojekyll": ""},
    )

    s, d, _ = gh.call(
        "PATCH",
        f"/repos/{OWNER}/{REPO}",
        {"default_branch": "main", "description": DESCRIPTION, "homepage": PAGES_URL},
    )
    check(s, "repo settings")
    print("repo settings", s, flush=True)

    s, d, _ = gh.call("GET", f"/repos/{OWNER}/{REPO}/pages")
    check(s, "pages lookup")
    if s == 404:
        s, d, _ = gh.call(
            "POST",
            f"/repos/{OWNER}/{REPO}/pages",
            {"source": {"branch": "gh-pages", "path": "/"}},
        )
        check(s, "pages enable")
        print("enable pages", s, d.get("html_url"), d.get("message", ""), flush=True)
        if s not in (200, 201):
            raise SystemExit(f"pages enable failed {s} {d.get('message', d)}")
    elif s == 200:
        print("pages exists", s, d.get("html_url"), d.get("status"), d.get("source"), flush=True)
        source = d.get("source") or {}
        if source.get("branch") != "gh-pages" or source.get("path") != "/":
            s, d, _ = gh.call(
                "PUT",
                f"/repos/{OWNER}/{REPO}/pages",
                {"source": {"branch": "gh-pages", "path": "/"}},
            )
            check(s, "pages update")
            print("update pages source", s, d.get("html_url"), d.get("message", ""), flush=True)
            if s not in (200, 201, 204):
                raise SystemExit(f"pages update failed {s} {d.get('message', d)}")
    else:
        raise SystemExit(f"pages lookup failed {s} {d.get('message', d)}")

    print("PAGES_URL", PAGES_URL)
    print("REPO_URL", f"https://github.com/{OWNER}/{REPO}")


if __name__ == "__main__":
    main()
