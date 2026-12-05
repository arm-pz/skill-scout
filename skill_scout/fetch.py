from __future__ import annotations

import subprocess

import yaml

from .config import ROOT, settings


def load_sources() -> dict:
    with open(ROOT / "sources.yaml", encoding="utf-8") as f:
        return yaml.safe_load(f)


def fetch_repos() -> None:
    settings.repos_dir.mkdir(parents=True, exist_ok=True)
    for url in load_sources()["repos"]:
        name = url.rstrip("/").split("/")[-1].removesuffix(".git")
        dest = settings.repos_dir / name
        if dest.exists():
            subprocess.run(["git", "-C", str(dest), "pull", "--ff-only"], check=True)
        else:
            subprocess.run(["git", "clone", "--depth", "1", url, str(dest)], check=True)
        print(f"ok  {name}")
