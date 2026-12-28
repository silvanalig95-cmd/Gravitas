#!/usr/bin/env python3
"""Builds the program the designer runs into art/studio/app.

The designer gets Gravitas Art Studio by syncing the repository with GitHub Desktop and double-clicking
"Start Gravitas Art Studio.cmd" in the repository's root, which runs what is in art/studio/app. So a change the
designer should get is published here and committed together with its source:

    1. raise the line in art/studio/src/version.txt
    2. python3 art/studio/tools/publish.py
    3. commit the source and art/studio/app together

    python3 art/studio/tools/publish.py --check       app was built from the source as it is now (exit 1 if not)
    python3 art/studio/tools/publish.py --released    app holds the version that version.txt names (exit 1 if not)
    python3 art/studio/tools/publish.py --mark        print the build the source as it is now would give
    python3 art/studio/tools/publish.py --try linux-x64 --out <folder>
                                                      the same program for another system, into a folder outside the
                                                      repository; app is not touched. The browser test can be run
                                                      against it (STUDIO_EXE=<folder>/GravitasArtStudio), which shows
                                                      that the program still works after it was trimmed.

The program is published for Windows (win-x64) as one file with the .NET runtime inside, trimmed to what the program
uses, so nothing has to be installed on the designer's computer. Nothing is built inside the repository: the build's
own files go to the system's temporary folder.

app/version.txt holds the version and app/build.txt the build: the version and a mark of the source it was built from.
The start file copies the program to a folder named by the build, so every build needs a name of its own.
"""
import argparse
import hashlib
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

STUDIO = pathlib.Path(__file__).resolve().parent.parent
REPO = STUDIO.parent.parent
APP = STUDIO / "app"
NAME = "GravitasArtStudio"
# What the program is built from. A change to any of these files gives another build mark. The fonts are the game's
# own; the program carries a copy of them inside.
SOURCES = [STUDIO / "src"] + [REPO / "play" / "game" / "ui" / "fonts" / f for f in (
    "cinzel-400.woff2", "cinzel-600.woff2", "spectral-400.woff2", "spectral-400i.woff2", "spectral-600.woff2")]
SKIPPED_FOLDERS = {"bin", "obj"}
# Files a publish for Windows writes that this program does not use: it is not run inside the IIS web server.
UNWANTED = ["web.config", "aspnetcorev2_inprocess.dll"]


def source_files() -> list[pathlib.Path]:
    found = []
    for path in SOURCES:
        if path.is_file():
            found.append(path)
            continue
        for folder, folders, files in os.walk(path):
            folders[:] = sorted(f for f in folders if f not in SKIPPED_FOLDERS)
            found.extend(pathlib.Path(folder) / f for f in sorted(files))
    return sorted(found)


def source_mark() -> str:
    """Eight characters that change whenever a source file changes (its path or its content)."""
    digest = hashlib.sha256()
    for path in source_files():
        digest.update(path.relative_to(REPO).as_posix().encode("utf-8"))
        digest.update(b"\0")
        content = path.read_bytes()
        # Line endings differ between a Windows and a Linux checkout; the mark must not. The fonts are not text.
        digest.update(content if path.suffix == ".woff2" else content.replace(b"\r\n", b"\n"))
        digest.update(b"\0")
    return digest.hexdigest()[:8]


def version() -> str:
    return (STUDIO / "src" / "version.txt").read_text(encoding="utf-8").strip()


def build_id() -> str:
    return f"{version()}-{source_mark()}"


def published_build() -> str:
    file = APP / "build.txt"
    return file.read_text(encoding="utf-8").strip() if file.exists() else ""


def check() -> int:
    wanted, there = build_id(), published_build()
    if wanted == there:
        print(f"app holds build {there}, built from the source as it is now.")
        return 0
    print(f"app holds build {there or '(none)'}; the source as it is now would be build {wanted}.")
    print("Run python3 art/studio/tools/publish.py (after raising src/version.txt if the designer should get this change).")
    return 1


def released() -> int:
    """A raised version.txt without a publish is a mistake: the designer would not get the version the source names."""
    file = APP / "version.txt"
    there = file.read_text(encoding="utf-8").strip() if file.exists() else ""
    if there == version():
        build = published_build()
        note = "" if build == build_id() else " The source has changed since; that is expected for work not yet published."
        print(f"app holds version {there} (build {build}), as version.txt says.{note}")
        return 0
    print(f"version.txt says {version()}, and app holds {there or 'nothing'}. Run python3 art/studio/tools/publish.py and commit app.")
    return 1


def build(runtime: str, into: pathlib.Path, work: pathlib.Path) -> int:
    """Publishes the program for one system into an empty folder. Returns 0 when it is there."""
    mark = build_id()
    command = [
        "dotnet", "publish", str(STUDIO / "src" / f"{NAME}.csproj"),
        "-c", "Release", "-r", runtime, "--self-contained", "true",
        "-p:PublishSingleFile=true", "-p:PublishTrimmed=true", "-p:EnableCompressionInSingleFile=true",
        f"-p:StudioBuild={mark}", "-p:ContinuousIntegrationBuild=true",
        "--artifacts-path", str(work / "artifacts"), "-o", str(into), "--nologo", "-v", "quiet",
    ]
    environment = dict(os.environ, DOTNET_CLI_TELEMETRY_OPTOUT="1", DOTNET_NOLOGO="1")
    result = subprocess.run(command, cwd=work, env=environment)
    if result.returncode != 0:
        return result.returncode
    program = into / (f"{NAME}.exe" if runtime.startswith("win") else NAME)
    if not program.exists():
        print(f"The publish wrote no {program.name}.")
        return 1
    for name in UNWANTED:
        (into / name).unlink(missing_ok=True)
    for pdb in into.rglob("*.pdb"):
        pdb.unlink()
    (into / "version.txt").write_bytes((version() + "\r\n").encode("ascii"))
    (into / "build.txt").write_bytes((mark + "\r\n").encode("ascii"))
    return 0


def report(folder: pathlib.Path, what: str) -> None:
    files = sorted(p for p in folder.rglob("*") if p.is_file())
    size = sum(p.stat().st_size for p in files)
    print(f"{what}: {len(files)} files, {size / (1024 * 1024):.1f} MB.")
    for p in files:
        print(f"  {p.relative_to(folder).as_posix():<28}{p.stat().st_size:>12,} bytes")


def publish() -> int:
    with tempfile.TemporaryDirectory(prefix="gravitas-art-studio-publish-") as temp:
        work = pathlib.Path(temp)
        staging = work / "app"
        code = build("win-x64", staging, work)
        if code != 0:
            print("The publish failed; app was left as it was.")
            return code
        if APP.exists():
            shutil.rmtree(APP)
        shutil.copytree(staging, APP)
    report(APP, f"Published build {published_build()} to art/studio/app")
    return 0


def try_out(runtime: str, out: str) -> int:
    into = pathlib.Path(out).resolve()
    if REPO == into or REPO in into.parents:
        print("Choose a folder outside the repository for --out; only app belongs in it.")
        return 1
    if into.exists():
        shutil.rmtree(into)
    with tempfile.TemporaryDirectory(prefix="gravitas-art-studio-publish-") as temp:
        code = build(runtime, into, pathlib.Path(temp))
    if code != 0:
        print("The publish failed.")
        return code
    report(into, f"Published build {build_id()} for {runtime} to {into}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="only say whether app matches the source")
    parser.add_argument("--released", action="store_true", help="only say whether app holds the version of version.txt")
    parser.add_argument("--mark", action="store_true", help="print the build the source would give")
    parser.add_argument("--try", dest="runtime", metavar="SYSTEM", help="publish for another system (for example linux-x64) into --out")
    parser.add_argument("--out", metavar="FOLDER", help="where --try puts the program; a folder outside the repository")
    args = parser.parse_args()
    if args.mark:
        print(build_id())
        return 0
    if args.released:
        return released()
    if args.runtime or args.out:
        if not (args.runtime and args.out):
            print("--try and --out belong together: --try linux-x64 --out <folder>")
            return 1
        return try_out(args.runtime, args.out)
    return check() if args.check else publish()


if __name__ == "__main__":
    sys.exit(main())
