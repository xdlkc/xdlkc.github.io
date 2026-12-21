#!/usr/bin/env python3
from __future__ import annotations

import argparse
import re
import shutil
import socket
import subprocess
import unicodedata
from datetime import date, datetime
from pathlib import Path


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Publish a markdown article into source/_posts for the Hexo blog."
    )
    parser.add_argument("source", help="Path to the source markdown file.")
    parser.add_argument("--repo", default=str(Path(__file__).resolve().parents[1]))
    parser.add_argument("--date", help="Publish date in YYYY-MM-DD. Defaults to today.")
    parser.add_argument("--slug", help="Output filename slug. Defaults to a slugified title.")
    parser.add_argument("--title", help="Override the post title. Defaults to front-matter title or first H1.")
    parser.add_argument(
        "--kind",
        choices=["original", "translate", "repost"],
        help="Article origin type (original, translate, repost).",
    )
    parser.add_argument(
        "--repost",
        action="store_true",
        help="Shorthand for --kind repost (also adds '转载' category unless --category is specified).",
    )
    parser.add_argument("--author", help="Original author name (for repost/translation attribution).")
    parser.add_argument("--source-name", help="Original publication/site name (e.g. Anthropic Engineering).")
    parser.add_argument("--original-url", help="Canonical URL of the original article.")
    parser.add_argument("--original-title", help="Original article title if different from post title.")
    parser.add_argument("--license", help="License or repost permission note.")
    parser.add_argument("--repost-note", help="Editor's note / commentary shown in the attribution card.")
    parser.add_argument(
        "--no-canonical-original",
        action="store_true",
        help="Keep canonical URL pointing to this blog instead of original_url on a repost.",
    )
    parser.add_argument(
        "--category",
        action="append",
        dest="categories",
        help="Category name (can be passed multiple times).",
    )
    parser.add_argument(
        "--tag",
        action="append",
        dest="tags",
        help="Tag name (can be passed multiple times).",
    )
    parser.add_argument("--commit", action="store_true", help="Create a git commit after publishing.")
    parser.add_argument("--push", action="store_true", help="Push to origin/master after publishing.")
    parser.add_argument(
        "--proxy",
        default="auto",
        help="Proxy used by git push when --push is set ('auto' uses http://127.0.0.1:6789 only when reachable).",
    )
    parser.add_argument(
        "--no-proxy",
        action="store_true",
        help="Disable git push proxy override even if 127.0.0.1:6789 is listening.",
    )
    parser.add_argument(
        "--with-audio",
        action="store_true",
        help="Generate MiniMax audio narration (and agy + Carbon highlights) locally.",
    )
    parser.add_argument(
        "--with-highlights",
        action="store_true",
        help="Require generating `highlights` in audio-meta.json locally via agy + Carbon before publishing.",
    )
    parser.add_argument(
        "--skip-highlights",
        action="store_true",
        help="Skip pre-generating `highlights` via local `agy` CLI during publish.",
    )
    parser.add_argument(
        "--agy-model",
        default="carbon",
        help="Antigravity CLI model slug/alias for highlights generation (default: carbon -> gemini-4-carbon-high).",
    )
    parser.add_argument(
        "--audio-mode",
        choices=["podcast", "full"],
        default="podcast",
        help="Audio narration mode when --with-audio is set (default: podcast).",
    )
    parser.add_argument(
        "--voice-id",
        default="presenter_male",
        help="MiniMax voice_id when --with-audio is set (default: presenter_male).",
    )
    return parser.parse_args(argv)


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def write_text(path: Path, text: str) -> None:
    path.write_text(text, encoding="utf-8")


def parse_publish_date(raw: str | None) -> date:
    if not raw:
        return date.today()
    return datetime.strptime(raw, "%Y-%m-%d").date()


def split_existing_front_matter(text: str) -> tuple[str | None, str]:
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end != -1:
            return text[4:end], text[end + 5 :].lstrip()
    return None, text


def strip_existing_front_matter(text: str) -> str:
    _, body = split_existing_front_matter(text)
    return body


def extract_front_matter_title(front_matter: str | None) -> str | None:
    if not front_matter:
        return None
    match = re.search(r"^title:\s*(.+?)\s*$", front_matter, re.MULTILINE)
    if not match:
        return None
    title = match.group(1).strip().strip("'").strip('"').strip()
    return title or None


def extract_title(text: str, front_matter: str | None = None) -> str:
    match = re.search(r"^#\s+(.+?)\s*$", text, re.MULTILINE)
    if match:
        return match.group(1).strip()
    fm_title = extract_front_matter_title(front_matter)
    if fm_title:
        return fm_title
    raise SystemExit("Could not find a top-level '# Title' in the markdown file.")


def remove_first_h1(text: str) -> str:
    return re.sub(r"^#\s+.+?\n+", "", text, count=1, flags=re.MULTILINE).lstrip()


def is_remote_asset(path: str) -> bool:
    return path.startswith(("http://", "https://", "//", "/"))


def sync_local_images(body: str, source_path: Path, repo: Path, slug: str) -> str:
    uploads_dir = repo / "source" / "uploads" / slug
    uploads_dir.mkdir(parents=True, exist_ok=True)

    def replace(match: re.Match[str]) -> str:
        alt = match.group(1)
        raw_path = match.group(2).strip()
        if is_remote_asset(raw_path):
            return match.group(0)

        source_asset = (source_path.parent / raw_path).resolve()
        if not source_asset.exists() or not source_asset.is_file():
            return match.group(0)

        target_asset = uploads_dir / source_asset.name
        shutil.copy2(source_asset, target_asset)
        new_path = f"/uploads/{slug}/{target_asset.name}"
        return f"![{alt}]({new_path})"

    return re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", replace, body)


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value)
    ascii_only = normalized.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", ascii_only).strip("-").lower()
    if slug:
        return slug
    compact = re.sub(r"\s+", "-", value.strip())
    compact = re.sub(r"[^0-9A-Za-z\u4e00-\u9fff-]+", "", compact).strip("-")
    compact = compact.lower()
    if compact:
        return compact
    raise SystemExit("Could not derive a slug from the title. Please pass --slug.")


def yaml_quote(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def strip_front_matter_keys(front_matter: str, keys_to_remove: set[str]) -> list[str]:
    """Remove top-level YAML keys (including any indented list/block continuation lines)."""
    kept: list[str] = []
    skipping_block = False
    for line in front_matter.splitlines():
        key_match = re.match(r"^([A-Za-z0-9_]+)\s*:", line)
        if key_match:
            key = key_match.group(1)
            skipping_block = key in keys_to_remove
            if not skipping_block:
                kept.append(line)
        else:
            if not skipping_block:
                kept.append(line)
    return kept


def build_post_markdown(
    title: str,
    published: date,
    body: str,
    *,
    existing_front_matter: str | None = None,
    kind: str | None = None,
    author: str | None = None,
    source_name: str | None = None,
    original_url: str | None = None,
    original_title: str | None = None,
    license_text: str | None = None,
    repost_note: str | None = None,
    canonical_original: bool | None = None,
    categories: list[str] | None = None,
    tags: list[str] | None = None,
) -> str:
    managed_keys = {"title", "date"}
    if kind:
        managed_keys.add("kind")
    if author:
        managed_keys.add("author")
    if source_name:
        managed_keys.add("source_name")
    if original_url:
        managed_keys.add("original_url")
    if original_title:
        managed_keys.add("original_title")
    if license_text:
        managed_keys.add("license")
    if repost_note:
        managed_keys.add("repost_note")
    if canonical_original is not None:
        managed_keys.add("canonical_original")
    if categories:
        managed_keys.add("categories")
    if tags:
        managed_keys.add("tags")

    fm_lines = [
        f"title: {yaml_quote(title) if ':' in title or '\"' in title else title}",
        f"date: {published.isoformat()} 00:00:00",
    ]

    if kind:
        fm_lines.append(f"kind: {kind}")
    if categories:
        fm_lines.append("categories:")
        for cat in categories:
            fm_lines.append(f"  - {cat}")
    if tags:
        fm_lines.append("tags:")
        for tag in tags:
            fm_lines.append(f"  - {tag}")
    if author:
        fm_lines.append(f"author: {yaml_quote(author)}")
    if source_name:
        fm_lines.append(f"source_name: {yaml_quote(source_name)}")
    if original_url:
        fm_lines.append(f"original_url: {original_url.strip()}")
    if original_title:
        fm_lines.append(f"original_title: {yaml_quote(original_title)}")
    if license_text:
        fm_lines.append(f"license: {yaml_quote(license_text)}")
    if repost_note:
        fm_lines.append(f"repost_note: {yaml_quote(repost_note)}")
    if canonical_original is not None:
        fm_lines.append(f"canonical_original: {'true' if canonical_original else 'false'}")

    if existing_front_matter:
        preserved = strip_front_matter_keys(existing_front_matter, managed_keys)
        fm_lines.extend([line for line in preserved if line.strip()])

    header = "---\n" + "\n".join(fm_lines) + "\n---\n\n"
    return header + body.rstrip() + "\n"


def is_local_proxy_listening(host: str = "127.0.0.1", port: int = 6789, timeout: float = 0.25) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def resolve_git_proxy(proxy_arg: str | None, no_proxy: bool = False) -> str | None:
    if no_proxy:
        return None
    raw = (proxy_arg or "").strip()
    if not raw or raw.lower() in ("none", "off", "false", "direct"):
        return None
    if raw.lower() == "auto":
        return "http://127.0.0.1:6789" if is_local_proxy_listening() else None
    return raw


def run_git(repo: Path, args: list[str]) -> None:
    result = subprocess.run(["git", "-C", str(repo), *args], check=False)
    if result.returncode != 0:
        raise SystemExit(result.returncode)


def commit_and_push(
    repo: Path,
    post_path: Path,
    slug: str,
    title: str,
    push: bool,
    proxy: str | None,
) -> None:
    paths_to_add = [str(post_path)]
    uploads_dir = repo / "source" / "uploads" / slug
    if uploads_dir.exists() and any(uploads_dir.iterdir()):
        paths_to_add.append(str(uploads_dir))
    run_git(repo, ["add", *paths_to_add])
    run_git(repo, ["commit", "-m", f"Publish {title}"])
    if push:
        cmd = ["git", "-C", str(repo)]
        if proxy:
            cmd.extend(["-c", f"http.proxy={proxy}", "-c", f"https.proxy={proxy}"])
        cmd.extend(["push", "origin", "master"])
        result = subprocess.run(cmd, check=False)
        if result.returncode != 0:
            raise SystemExit(result.returncode)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    repo = Path(args.repo).resolve()
    source = Path(args.source).expanduser().resolve()
    published = parse_publish_date(args.date)

    resolved_kind = "repost" if args.repost else args.kind
    resolved_categories = list(args.categories) if args.categories else None
    has_existing_categories = False

    existing_fm, text = split_existing_front_matter(read_text(source))
    if existing_fm and re.search(r"^categories\s*:", existing_fm, re.MULTILINE):
        has_existing_categories = True
    if resolved_kind == "repost" and not resolved_categories and not has_existing_categories:
        resolved_categories = ["转载"]

    canonical_original: bool | None = None
    if args.no_canonical_original:
        canonical_original = False
    elif resolved_kind == "repost":
        canonical_original = True

    title = args.title or extract_title(text, existing_fm)
    slug = args.slug or slugify(title)
    body = remove_first_h1(text)
    body = sync_local_images(body, source, repo, slug)

    target_dir = repo / "source" / "_posts"
    target_dir.mkdir(parents=True, exist_ok=True)
    post_path = target_dir / f"{slug}.md"

    if source != post_path:
        shutil.copy2(source, post_path)
        existing_fm, text = split_existing_front_matter(read_text(post_path))
        body = remove_first_h1(text)
        body = sync_local_images(body, source, repo, slug)

    write_text(
        post_path,
        build_post_markdown(
            title,
            published,
            body,
            existing_front_matter=existing_fm,
            kind=resolved_kind,
            author=args.author,
            source_name=args.source_name,
            original_url=args.original_url,
            original_title=args.original_title,
            license_text=args.license,
            repost_note=args.repost_note,
            canonical_original=canonical_original,
            categories=resolved_categories,
            tags=args.tags,
        ),
    )

    if args.with_audio:
        from generate_audio import generate_audio_for_post

        generate_audio_for_post(
            post_path=post_path,
            repo=repo,
            slug=slug,
            mode=args.audio_mode,
            voice_id=args.voice_id,
            highlights_provider="none" if args.skip_highlights else "auto",
            agy_model=args.agy_model,
        )
    elif args.with_highlights or not args.skip_highlights:
        from generate_audio import find_agy_bin, generate_highlights_for_post_file

        if args.with_highlights or find_agy_bin():
            try:
                generate_highlights_for_post_file(
                    post_path=post_path,
                    repo=repo,
                    slug=slug,
                    provider="agy" if args.with_highlights else "auto",
                    agy_model=args.agy_model,
                )
            except Exception as exc:
                if args.with_highlights:
                    raise
                print(f"[Publish] Skipping local agy highlights pre-generation ({exc}); CI will handle it.")

    if args.push:
        args.commit = True
    if args.commit:
        resolved_proxy = resolve_git_proxy(args.proxy, no_proxy=args.no_proxy)
        commit_and_push(
            repo,
            post_path,
            slug=slug,
            title=title,
            push=args.push,
            proxy=resolved_proxy,
        )

    print(
        "\n".join(
            [
                "Published:",
                f"  title: {title}",
                f"  date: {published.isoformat()}",
                f"  kind: {resolved_kind or 'original'}",
                f"  slug: {slug}",
                f"  post: {post_path}",
                f"  url: /{published:%Y/%m/%d}/{slug}/",
            ]
        )
    )


if __name__ == "__main__":
    main()
