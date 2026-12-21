#!/usr/bin/env python3
"""Generate blog post audio narration locally using MiniMax Token Plan APIs.

Workflow:
1. Read a Hexo markdown post (with or without front-matter).
2. Either:
   - `podcast` mode (default): Use MiniMax Chat Completions API to condense and
     rewrite the technical article into a natural, spoken-style guided narration
     script (saving the script to `source/uploads/<slug>/audio-script.txt`), OR
   - `full` mode: Clean markdown syntax, code blocks, Mermaid diagrams, and tables
     for direct read-aloud.
3. Call MiniMax T2A v2 API (`POST /v1/t2a_v2`, model `speech-2.8-hd`) in chunks,
   decode hex MP3 bytes, and save `source/uploads/<slug>/audio.mp3`.
4. Inject `audio`, `audio_mode`, and `audio_duration` into the post's front-matter.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


DEFAULT_API_HOST = "https://api.minimaxi.com"
DEFAULT_LLM_MODEL = "MiniMax-M3.1-Flash"
DEFAULT_TTS_MODEL = "speech-2.8-hd"
DEFAULT_VOICE_ID = "presenter_male"
DEFAULT_AGY_MODEL = "gemini-4-carbon-high"
MAX_TTS_CHUNK_CHARS = 4500

AGY_MODEL_ALIASES: dict[str, str] = {
    "carbon": "gemini-4-carbon-high",
    "carbon-high": "gemini-4-carbon-high",
    "carbon-medium": "gemini-4-carbon-medium",
    "carbon-low": "gemini-4-carbon-low",
    "neon": "gemini-4-neon-high",
    "neon-xhigh": "gemini-4-neon-xhigh",
    "neon-high": "gemini-4-neon-high",
    "neon-medium": "gemini-4-neon-medium",
    "hydrogen": "gemini-4-hydrogen-high",
    "helium": "gemini-helium-high",
    "orchestrator": "Orchestrator (Carbon)",
    "orchestrator-carbon": "Orchestrator (Carbon)",
}

HIGHLIGHTS_JSON_SCHEMA: dict[str, Any] = {
    "type": "object",
    "properties": {
        "highlights": {
            "type": "array",
            "items": {"type": "string"},
            "minItems": 4,
            "maxItems": 6,
        }
    },
    "required": ["highlights"],
}

HIGHLIGHTS_SYSTEM_PROMPT = """你是一位资深系统架构师与技术主编，负责为技术博客音频播放器的「核心要点速览」面板提炼高信息密度的核心洞察。
请直接基于文章完整技术原文，提炼出 **5 条**（允许 4~6 条）最具技术含金量与可带走价值的工程要点。

硬性质量标准（严禁水话与播客口语）：
1. **统一采用「核心命题：机制取舍与论据」结构**：
   - 每条必须以 **4~14 字的凝练概念/机制短语** 开头，紧跟全角冒号 `：`，后接 **45~95 字的具体技术机制、设计取舍、关键量化指标或反直觉结论**（单条总字数控制在 55~115 字）。
   - 示例："双层解耦架构：常驻 Router 层维护跨信道全局连续性并支持事件批处理，隔离 Worker 层专注高并发任务执行，让 Session 退化为底层实现细节。"
2. **拒绝空洞套话与口播寒暄**：
   - 严禁出现“本文介绍了……”、“作者探讨了……”、“总而言之……”、“嗨欢迎收听……”等废话开场，直接亮出具体架构判断、协议细节、数据对比或方法论边界。
3. **覆盖文章完整论证弧线**：
   - 5 条要点应依次覆盖：核心破题洞察/反直觉主论点 → 关键架构或机制拆解（2~3 条，保留关键术语与量化数据） → 落地边界/演进启示。
4. **纯文本格式**：
   - 不要带序号（如 `1.`、`01`、`-`），不要包含 Markdown 加粗 `**`、反引号 `` ` `` 或换行符。
   - 严格返回符合 Schema 的 JSON 对象：`{"highlights": ["要点1", "要点2", ...]}`。"""

PODCAST_SYSTEM_PROMPT = """你是一位极具感染力的技术播客主理人，正在像跟一位懂技术的老朋友喝咖啡聊天一样，带听众精读一篇硬核技术文章。
你的任务是将输入的技术博客文章改写为一段**生动、有聊天感、有画面感的单人音频导读稿**（时长 4~6 分钟，总字数约 1400~2000 字）。

改写原则（拒绝干巴的“论文摘要腔”）：
1. **聊天的语气，而不是念报告**：
   - 开场自然打个招呼（比如“嗨，欢迎收听本期的技术精读。今天咱们来聊一篇特别有意思的文章……”），立刻用一个开发者每天都会抓狂的真实场景切入，拉近和听众“你”的距离。
   - 严禁使用“第一个洞察是……第二个关键洞察是……综上所述……”这种生硬的八股提纲词！用自然的问题推进节奏（比如“那你可能会问了，这事儿到底难在哪儿？”、“好玩的地方就在这儿”、“你想想看”）。
2. **把枯燥数据和图表翻译成直觉**：
   - 千万不要连续播报小数点表格（比如不要念“从二点五秒涨到三点九秒，从六点四秒降到一点六秒”），而是直接讲背后的体感与反直觉结论（比如“哪怕并发一下子暴涨四十倍，平摊到每次决策上的耗时反而降到了原来的四分之一”）。
   - 遇到架构图或源码机制，用打比方或生活化的工程直觉讲清楚“为什么非得这么拆不可”。
3. **短段落、短句子（兼顾呼吸感与字幕体验）**：
   - **每一段控制在 2~3 句话（约 60~110 字）**，全文分成 18~24 个自然段，段落之间空一行。这样既能让语音合成有自然的换气停顿，也能让播放器上的实时字幕一段一段轻快跳动。
   - 多用口语短句、设问和感叹，把长定语拆开。
4. **纯口播正文**：
   - 直接输出主播要读出来的文字，不要包含任何 Markdown 符号（#、**、-）、代码块或括号舞台提示（如“【笑】”、“主播：”）。"""


def load_dotenv(repo: Path) -> None:
    """Load simple KEY=VALUE pairs from .env in repo root if present."""
    env_file = repo / ".env"
    if not env_file.exists():
        return
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip("'").strip('"')
        if key and key not in os.environ:
            os.environ[key] = value


def split_front_matter(markdown_text: str) -> tuple[str | None, str]:
    """Return (front_matter_content_without_delimiters, body)."""
    if markdown_text.startswith("---\n"):
        end = markdown_text.find("\n---\n", 4)
        if end != -1:
            fm = markdown_text[4:end]
            body = markdown_text[end + 5 :]
            return fm, body
    return None, markdown_text


def extract_title_from_post(front_matter: str | None, body: str, fallback: str) -> str:
    if front_matter:
        match = re.search(r"^title:\s*(.+?)\s*$", front_matter, re.MULTILINE)
        if match:
            return match.group(1).strip().strip("'").strip('"')
    h1_match = re.search(r"^#\s+(.+?)\s*$", body, re.MULTILINE)
    if h1_match:
        return h1_match.group(1).strip()
    return fallback


def _extract_fm_scalar(front_matter: str, key: str) -> str:
    match = re.search(rf"^{re.escape(key)}:\s*(.+?)\s*$", front_matter, re.MULTILINE)
    if not match:
        return ""
    raw = match.group(1).strip()
    if raw in ("''", '""', "~", "null"):
        return ""
    return raw.strip("'").strip('"').strip()


def extract_origin_context_from_front_matter(front_matter: str | None) -> dict[str, str]:
    """Extract repost/translation attribution metadata from front-matter for audio narration."""
    if not front_matter:
        return {"kind": "original"}

    explicit_kind = (
        _extract_fm_scalar(front_matter, "kind")
        or _extract_fm_scalar(front_matter, "post_type")
        or _extract_fm_scalar(front_matter, "origin_type")
    ).lower()
    repost_flag = _extract_fm_scalar(front_matter, "repost").lower() in ("true", "yes", "1")

    kind = "original"
    if explicit_kind in ("repost", "reprint", "转载") or repost_flag:
        kind = "repost"
    elif explicit_kind in ("translate", "translation", "翻译", "译文"):
        kind = "translate"
    else:
        if re.search(r"(?:^|\s|\[|,)转载(?:\s|$|\]|,)", front_matter, re.MULTILINE) or re.search(
            r"(?:^|\s|\[|,)Repost(?:\s|$|\]|,)", front_matter, re.MULTILINE | re.IGNORECASE
        ):
            kind = "repost"
        elif re.search(
            r"(?:^|\s|\[|,)(?:中文翻译|翻译|译文|Translate|Translation)(?:\s|$|\]|,)",
            front_matter,
            re.MULTILINE | re.IGNORECASE,
        ):
            kind = "translate"

    return {
        "kind": kind,
        "author": _extract_fm_scalar(front_matter, "author")
        or _extract_fm_scalar(front_matter, "original_author"),
        "source_name": _extract_fm_scalar(front_matter, "source_name")
        or _extract_fm_scalar(front_matter, "original_site"),
        "original_url": _extract_fm_scalar(front_matter, "original_url")
        or _extract_fm_scalar(front_matter, "source_url"),
        "repost_note": _extract_fm_scalar(front_matter, "repost_note")
        or _extract_fm_scalar(front_matter, "editor_note"),
    }


def clean_markdown_for_speech(markdown_body: str) -> str:
    """Strip code blocks, tables, HTML, images, and markdown formatting for TTS."""
    text = markdown_body

    # Remove Hexo raw tags
    text = re.sub(r"\{%\s*raw\s*%\}|\{%\s*endraw\s*%\}", "\n", text)

    # Remove fenced code blocks (including mermaid, bash, python, etc.)
    text = re.sub(r"```[\s\S]*?```", "\n", text)
    text = re.sub(r"~~~[\s\S]*?~~~", "\n", text)
    text = re.sub(r"<pre[\s\S]*?</pre>", "\n", text, flags=re.IGNORECASE)

    # Preserve paragraph breaks for block-level HTML elements before stripping tags
    text = re.sub(
        r"</(p|div|h[1-6]|li|blockquote|tr|section|article)>",
        "\n\n",
        text,
        flags=re.IGNORECASE,
    )
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.IGNORECASE)

    # Remove HTML tags and comments
    text = re.sub(r"<!--[\s\S]*?-->", "", text)
    text = re.sub(r"<[^>]+>", "", text)

    # Remove images ![alt](url)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", text)

    # Replace links [label](url) with label
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)

    # Remove markdown tables
    lines = []
    for line in text.splitlines():
        stripped = line.strip()
        if stripped.startswith("|") and stripped.endswith("|"):
            continue
        if re.match(r"^\|?[\s:|-]+\|[\s:|-]*$", stripped):
            continue
        lines.append(line)
    text = "\n".join(lines)

    # Strip heading markers, blockquotes, list markers, bold/italic, inline code
    text = re.sub(r"^#{1,6}\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"^>\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"^[\s]*[-*+]\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"^[\s]*\d+\.\s+", "", text, flags=re.MULTILINE)
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)
    text = re.sub(r"\*([^*]+)\*", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"^---+$", "", text, flags=re.MULTILINE)

    # Collapse multiple blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def strip_thinking_blocks(text: str) -> str:
    """Remove <think>...</think> blocks emitted by reasoning models."""
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", text, flags=re.IGNORECASE)
    return cleaned.strip()


def split_text_into_tts_chunks(text: str, max_chars: int = MAX_TTS_CHUNK_CHARS) -> list[str]:
    """Split spoken text into paragraph/sentence chunks under max_chars."""
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    chunks: list[str] = []
    current = ""

    def flush() -> None:
        nonlocal current
        if current.strip():
            chunks.append(current.strip())
        current = ""

    for para in paragraphs:
        if len(para) <= max_chars:
            if not current:
                current = para
            elif len(current) + 2 + len(para) <= max_chars:
                current = f"{current}\n\n{para}"
            else:
                flush()
                current = para
        else:
            flush()
            # Split long paragraph by sentence boundaries
            sentences = re.split(r"(?<=[。！？.!?\n])", para)
            for sent in sentences:
                sent = sent.strip()
                if not sent:
                    continue
                if len(sent) > max_chars:
                    for i in range(0, len(sent), max_chars):
                        chunks.append(sent[i : i + max_chars])
                elif not current:
                    current = sent
                elif len(current) + len(sent) <= max_chars:
                    current = f"{current}{sent}"
                else:
                    flush()
                    current = sent
            flush()

    flush()
    return chunks


def format_duration_ms(duration_ms: int) -> str:
    total_seconds = max(1, round(duration_ms / 1000))
    minutes, seconds = divmod(total_seconds, 60)
    hours, minutes = divmod(minutes, 60)
    if hours > 0:
        return f"{hours:d}:{minutes:02d}:{seconds:02d}"
    return f"{minutes:02d}:{seconds:02d}"


def upsert_front_matter_fields(markdown_text: str, updates: dict[str, str]) -> str:
    """Insert or update key-value fields inside YAML front-matter."""
    fm, body = split_front_matter(markdown_text)
    if fm is None:
        fm_lines = [f"{k}: {v}" for k, v in updates.items()]
        return "---\n" + "\n".join(fm_lines) + "\n---\n\n" + body.lstrip()

    lines = fm.splitlines()
    remaining = dict(updates)
    updated_lines: list[str] = []

    for line in lines:
        matched_key = None
        for key in list(remaining.keys()):
            if re.match(rf"^{re.escape(key)}\s*:", line):
                matched_key = key
                break
        if matched_key is not None:
            updated_lines.append(f"{matched_key}: {remaining.pop(matched_key)}")
        else:
            updated_lines.append(line)

    for key, value in remaining.items():
        updated_lines.append(f"{key}: {value}")

    new_fm = "\n".join(updated_lines)
    return f"---\n{new_fm}\n---\n{body}"


def http_post_json(
    url: str,
    api_key: str,
    payload: dict[str, Any],
    timeout: int = 120,
) -> dict[str, Any]:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw)
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code} calling {url}: {err_body}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Network error calling {url}: {exc}") from exc


def build_podcast_user_prompt(
    title: str,
    markdown_body: str,
    origin_context: dict[str, str] | None = None,
) -> str:
    trimmed_body = markdown_body[:45000]
    ctx = origin_context or {}
    kind = ctx.get("kind", "original")
    origin_lines: list[str] = []

    if kind in ("repost", "translate"):
        kind_label = "转载文章" if kind == "repost" else "海外技术译文"
        origin_lines.append(f"文章性质：{kind_label}（非主播本人撰写的原创，而是精选分享）")
        if ctx.get("author"):
            origin_lines.append(f"原作者：{ctx['author']}")
        if ctx.get("source_name"):
            origin_lines.append(f"来源：{ctx['source_name']}")
        if ctx.get("repost_note"):
            origin_lines.append(f"博主推荐按语：{ctx['repost_note']}")
        origin_lines.append(
            "口播视角提示：请在开场自然点明原作者或出处（若有），以“今天带大家精读一篇来自……的好文”切入，"
            "不要把原文中的第一人称“我/我们”当成主播自己的亲身经历。"
        )

    origin_block = ("\n".join(origin_lines) + "\n\n") if origin_lines else ""
    return (
        f"文章标题：《{title}》\n"
        f"{origin_block}"
        f"文章正文如下，请将其改写为 4~6 分钟的单人技术播客导读口播稿：\n\n"
        f"{trimmed_body}"
    )


def generate_podcast_script_via_minimax(
    *,
    title: str,
    markdown_body: str,
    api_key: str,
    api_host: str = DEFAULT_API_HOST,
    llm_model: str = DEFAULT_LLM_MODEL,
    origin_context: dict[str, str] | None = None,
) -> str:
    """Call MiniMax OpenAI-compatible chat completions endpoint to produce podcast script."""
    url = f"{api_host.rstrip('/')}/v1/chat/completions"
    user_prompt = build_podcast_user_prompt(title, markdown_body, origin_context)
    payload = {
        "model": llm_model,
        "messages": [
            {"role": "system", "content": PODCAST_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.65,
        "stream": False,
    }
    res = http_post_json(url, api_key=api_key, payload=payload, timeout=180)
    base_resp = res.get("base_resp") or {}
    if base_resp.get("status_code") not in (None, 0):
        raise RuntimeError(f"MiniMax LLM error: {base_resp}")

    choices = res.get("choices") or []
    if not choices:
        raise RuntimeError(f"Unexpected MiniMax LLM response: {res}")

    content = choices[0].get("message", {}).get("content", "")
    script = strip_thinking_blocks(content)
    script = clean_markdown_for_speech(script)
    if not script:
        raise RuntimeError("MiniMax LLM returned an empty script.")
    return script


def resolve_agy_model_slug(model_arg: str | None) -> str:
    raw = (model_arg or os.environ.get("AGY_HIGHLIGHTS_MODEL") or DEFAULT_AGY_MODEL).strip()
    if not raw:
        return DEFAULT_AGY_MODEL
    return AGY_MODEL_ALIASES.get(raw.lower(), raw)


def find_agy_bin(agy_bin: str | None = None) -> str | None:
    candidate = (agy_bin or os.environ.get("AGY_BIN") or "agy").strip()
    if not candidate:
        return None
    if os.path.sep in candidate:
        p = Path(candidate).expanduser()
        return str(p) if (p.exists() and os.access(p, os.X_OK)) else None
    return shutil.which(candidate)


def normalize_highlight_item(item: Any) -> str:
    text = str(item or "").strip()
    if not text:
        return ""
    # Strip leading bullets / numbering (e.g. "1. ", "01 ", "- ", "• ")
    text = re.sub(r"^(?:[-*•]\s*|\d{1,2}[.、)\]:：]\s*)", "", text)
    # Strip markdown bold/code markers
    text = text.replace("**", "").replace("`", "")
    text = re.sub(r"\s+", " ", text).strip()
    # Normalize ASCII colon after a short lead-in title into full-width Chinese colon
    text = re.sub(r"^([^:：。！？!?\n]{2,32}):\s*", r"\1：", text)
    return text


def normalize_highlights_list(raw_items: Any) -> list[str]:
    if not isinstance(raw_items, list):
        return []
    cleaned: list[str] = []
    seen: set[str] = set()
    for raw in raw_items:
        item = normalize_highlight_item(raw)
        if len(item) < 16:
            continue
        if item in seen:
            continue
        seen.add(item)
        cleaned.append(item)
    return cleaned[:6]


def parse_highlights_json_payload(raw_text: str) -> list[str]:
    text = strip_thinking_blocks(str(raw_text or "")).strip()
    if not text:
        return []

    # Strip optional markdown code fences
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text, re.IGNORECASE)
    candidates = [text]
    if fence_match:
        candidates.insert(0, fence_match.group(1).strip())

    obj_match = re.search(r"\{[\s\S]*\}", text)
    if obj_match:
        candidates.append(obj_match.group(0))
    arr_match = re.search(r"\[[\s\S]*\]", text)
    if arr_match:
        candidates.append(arr_match.group(0))

    for candidate in candidates:
        try:
            parsed = json.loads(candidate)
        except Exception:
            continue
        if isinstance(parsed, dict) and "highlights" in parsed:
            items = normalize_highlights_list(parsed.get("highlights"))
            if items:
                return items
        elif isinstance(parsed, list):
            items = normalize_highlights_list(parsed)
            if items:
                return items
    return []


def build_highlights_prompt(
    title: str,
    markdown_body: str,
    origin_context: dict[str, str] | None = None,
    *,
    include_system_instructions: bool = False,
) -> str:
    # Keep technical terminology, headings, and metrics intact; only remove base64/SVG noise
    compact_body = re.sub(r"data:image/[^)]+", "image", markdown_body)
    compact_body = compact_body[:45000].strip()

    ctx = origin_context or {}
    meta_lines = [f"文章标题：《{title}》"]
    if ctx.get("kind") in ("repost", "translate"):
        if ctx.get("author"):
            meta_lines.append(f"原作者：{ctx['author']}")
        if ctx.get("source_name"):
            meta_lines.append(f"来源：{ctx['source_name']}")
        if ctx.get("repost_note"):
            meta_lines.append(f"博主按：{ctx['repost_note']}")

    parts: list[str] = []
    if include_system_instructions:
        parts.append(HIGHLIGHTS_SYSTEM_PROMPT)
        parts.append(
            "执行约束：不要调用任何读写文件或终端命令工具，仅根据下方直接提供的文章原文提炼，并立即输出符合 JSON Schema 的结果。"
        )
    parts.append("\n".join(meta_lines))
    parts.append(f"文章原文如下：\n\n{compact_body}")
    return "\n\n".join(parts)


def _invoke_agy_json(
    *,
    agy_executable: str,
    prompt: str,
    model_slug: str,
    schema_path: Path,
    timeout: int,
) -> subprocess.CompletedProcess[str]:
    cmd = [
        agy_executable,
        "-p",
        prompt,
        "--model",
        model_slug,
        "--output-format",
        "json",
        "--json-schema",
        str(schema_path),
        "--print-timeout",
        f"{max(30, int(timeout))}s",
    ]
    return subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        timeout=max(35, int(timeout) + 15),
        check=False,
    )


def generate_highlights_via_agy(
    *,
    title: str,
    markdown_body: str,
    origin_context: dict[str, str] | None = None,
    agy_bin: str | None = None,
    agy_model: str | None = DEFAULT_AGY_MODEL,
    timeout: int = 300,
) -> tuple[list[str], str]:
    """Generate structured article highlights using Antigravity CLI (`agy`) + Gemini 4 Carbon."""
    resolved_bin = find_agy_bin(agy_bin)
    if not resolved_bin:
        raise RuntimeError("`agy` CLI binary not found on PATH (or AGY_BIN).")

    requested_raw = (agy_model or os.environ.get("AGY_HIGHLIGHTS_MODEL") or DEFAULT_AGY_MODEL).strip()
    primary_slug = resolve_agy_model_slug(requested_raw)
    candidate_models = [primary_slug]
    if primary_slug == "gemini-4-carbon-high" and requested_raw.lower() in (
        "",
        "carbon",
        "gemini-4-carbon-high",
    ):
        candidate_models.append("gemini-4-carbon-medium")

    prompt = build_highlights_prompt(
        title,
        markdown_body,
        origin_context,
        include_system_instructions=True,
    )

    with tempfile.NamedTemporaryFile(
        mode="w", suffix="-highlights-schema.json", encoding="utf-8", delete=False
    ) as tmp_schema:
        json.dump(HIGHLIGHTS_JSON_SCHEMA, tmp_schema, ensure_ascii=False)
        schema_path = Path(tmp_schema.name)

    last_error = ""
    try:
        for idx, model_slug in enumerate(candidate_models):
            res = _invoke_agy_json(
                agy_executable=resolved_bin,
                prompt=prompt,
                model_slug=model_slug,
                schema_path=schema_path,
                timeout=timeout,
            )
            stdout_raw = (res.stdout or "").strip()
            stderr_raw = (res.stderr or "").strip()

            envelope: dict[str, Any] = {}
            if stdout_raw:
                # Parse the last JSON line/envelope emitted on stdout
                for line in reversed(stdout_raw.splitlines()):
                    line = line.strip()
                    if line.startswith("{") and line.endswith("}"):
                        try:
                            envelope = json.loads(line)
                            break
                        except Exception:
                            continue
                if not envelope:
                    try:
                        envelope = json.loads(stdout_raw)
                    except Exception:
                        envelope = {}

            status = str(envelope.get("status") or "").upper()
            err_msg = str(envelope.get("error") or stderr_raw or f"exit code {res.returncode}")

            if res.returncode == 0 and (not status or status == "SUCCESS"):
                structured = envelope.get("structured_output")
                items: list[str] = []
                if isinstance(structured, dict):
                    items = normalize_highlights_list(structured.get("highlights"))
                if not items:
                    items = parse_highlights_json_payload(
                        str(envelope.get("response") or stdout_raw)
                    )
                if len(items) >= 3:
                    return items, f"agy:{model_slug}"
                last_error = f"agy ({model_slug}) returned fewer than 3 valid highlights"
            else:
                last_error = f"agy ({model_slug}) failed: {err_msg}"
                if idx + 1 < len(candidate_models) and (
                    "not recognized" in err_msg.lower() or "invalid model" in err_msg.lower()
                ):
                    continue
                break
    finally:
        try:
            schema_path.unlink(missing_ok=True)
        except OSError:
            pass

    raise RuntimeError(last_error or "agy highlights generation failed.")


def generate_highlights_via_minimax(
    *,
    title: str,
    markdown_body: str,
    api_key: str,
    api_host: str = DEFAULT_API_HOST,
    llm_model: str = DEFAULT_LLM_MODEL,
    origin_context: dict[str, str] | None = None,
) -> tuple[list[str], str]:
    """Fallback structured highlights generation via MiniMax OpenAI-compatible API."""
    url = f"{api_host.rstrip('/')}/v1/chat/completions"
    user_prompt = build_highlights_prompt(
        title,
        markdown_body,
        origin_context,
        include_system_instructions=False,
    )
    payload = {
        "model": llm_model,
        "messages": [
            {"role": "system", "content": HIGHLIGHTS_SYSTEM_PROMPT},
            {"role": "user", "content": user_prompt},
        ],
        "temperature": 0.35,
        "stream": False,
    }
    res = http_post_json(url, api_key=api_key, payload=payload, timeout=180)
    base_resp = res.get("base_resp") or {}
    if base_resp.get("status_code") not in (None, 0):
        raise RuntimeError(f"MiniMax highlights LLM error: {base_resp}")

    choices = res.get("choices") or []
    if not choices:
        raise RuntimeError(f"Unexpected MiniMax highlights response: {res}")

    content = choices[0].get("message", {}).get("content", "")
    items = parse_highlights_json_payload(content)
    if len(items) < 3:
        raise RuntimeError("MiniMax LLM did not return valid structured JSON highlights.")
    return items, f"minimax:{llm_model}"


def generate_post_highlights(
    *,
    title: str,
    markdown_body: str,
    origin_context: dict[str, str] | None = None,
    provider: str = "auto",
    agy_model: str | None = DEFAULT_AGY_MODEL,
    agy_bin: str | None = None,
    api_key: str | None = None,
    api_host: str = DEFAULT_API_HOST,
    llm_model: str = DEFAULT_LLM_MODEL,
) -> tuple[list[str], str]:
    mode = (provider or "auto").strip().lower()
    if mode == "none":
        return [], ""

    if mode == "agy":
        resolved_slug = resolve_agy_model_slug(agy_model)
        print(f"[Highlights] Generating core takeaways via agy + {resolved_slug}...")
        return generate_highlights_via_agy(
            title=title,
            markdown_body=markdown_body,
            origin_context=origin_context,
            agy_bin=agy_bin,
            agy_model=agy_model,
        )

    if mode == "minimax":
        if not api_key:
            raise RuntimeError("MiniMax API key is required when --highlights-provider=minimax.")
        print(f"[Highlights] Generating core takeaways via MiniMax ({llm_model})...")
        return generate_highlights_via_minimax(
            title=title,
            markdown_body=markdown_body,
            api_key=api_key,
            api_host=api_host,
            llm_model=llm_model,
            origin_context=origin_context,
        )

    # provider == "auto": prefer local `agy` + Carbon whenever available
    if find_agy_bin(agy_bin):
        resolved_slug = resolve_agy_model_slug(agy_model)
        print(f"[Highlights] Trying agy + {resolved_slug} for core takeaways...")
        try:
            return generate_highlights_via_agy(
                title=title,
                markdown_body=markdown_body,
                origin_context=origin_context,
                agy_bin=agy_bin,
                agy_model=agy_model,
            )
        except Exception as exc:
            print(f"[Highlights] agy + {resolved_slug} unavailable ({exc}); checking fallback...")

    if api_key:
        print(f"[Highlights] Falling back to MiniMax ({llm_model}) for core takeaways...")
        return generate_highlights_via_minimax(
            title=title,
            markdown_body=markdown_body,
            api_key=api_key,
            api_host=api_host,
            llm_model=llm_model,
            origin_context=origin_context,
        )

    raise RuntimeError(
        "Could not generate highlights: `agy` CLI is unavailable/unauthenticated and MINIMAX_API_KEY is not set."
    )


def generate_highlights_for_post_file(
    *,
    post_path: Path,
    repo: Path,
    slug: str | None = None,
    provider: str = "auto",
    agy_model: str | None = DEFAULT_AGY_MODEL,
    agy_bin: str | None = None,
    api_key: str | None = None,
    api_host: str = DEFAULT_API_HOST,
    llm_model: str = DEFAULT_LLM_MODEL,
    force: bool = False,
) -> dict[str, Any]:
    """Generate or refresh `highlights` in `source/uploads/<slug>/audio-meta.json` without TTS."""
    load_dotenv(repo)
    resolved_key = (
        api_key
        or os.environ.get("MINIMAX_API_KEY")
        or os.environ.get("MINIMAX_TOKEN")
    )
    resolved_host = os.environ.get("MINIMAX_API_HOST", api_host)

    post_path = post_path.resolve()
    if not post_path.exists():
        raise SystemExit(f"Post file not found: {post_path}")

    resolved_slug = slug or post_path.stem
    uploads_dir = repo / "source" / "uploads" / resolved_slug
    uploads_dir.mkdir(parents=True, exist_ok=True)
    meta_path = uploads_dir / "audio-meta.json"

    meta_payload: dict[str, Any] = {"slug": resolved_slug}
    if meta_path.exists():
        try:
            loaded = json.loads(meta_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                meta_payload = loaded
        except Exception:
            pass

    existing = meta_payload.get("highlights")
    if isinstance(existing, list) and len(existing) >= 3 and not force:
        print(f"[Highlights] Keeping existing {len(existing)} highlights in {meta_path}")
        return {
            "post_path": post_path,
            "meta_path": meta_path,
            "highlights": existing,
            "source": meta_payload.get("highlights_source", "existing"),
            "updated": False,
        }

    raw_markdown = post_path.read_text(encoding="utf-8")
    fm, body = split_front_matter(raw_markdown)
    title = extract_title_from_post(fm, body, fallback=resolved_slug)
    origin_context = extract_origin_context_from_front_matter(fm)

    highlights, source_tag = generate_post_highlights(
        title=title,
        markdown_body=body,
        origin_context=origin_context,
        provider=provider,
        agy_model=agy_model,
        agy_bin=agy_bin,
        api_key=resolved_key,
        api_host=resolved_host,
        llm_model=llm_model,
    )
    if not highlights:
        return {
            "post_path": post_path,
            "meta_path": meta_path,
            "highlights": [],
            "source": "",
            "updated": False,
        }

    meta_payload["slug"] = meta_payload.get("slug") or resolved_slug
    meta_payload["highlights"] = highlights
    meta_payload["highlights_source"] = source_tag
    meta_path.write_text(
        json.dumps(meta_payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[Highlights] Saved {len(highlights)} highlights ({source_tag}) -> {meta_path}")
    return {
        "post_path": post_path,
        "meta_path": meta_path,
        "highlights": highlights,
        "source": source_tag,
        "updated": True,
    }


def synthesize_tts_chunks_via_minimax(
    *,
    chunks: list[str],
    api_key: str,
    api_host: str = DEFAULT_API_HOST,
    tts_model: str = DEFAULT_TTS_MODEL,
    voice_id: str = DEFAULT_VOICE_ID,
    speed: float = 1.0,
) -> tuple[bytes, int]:
    """Synthesize each text chunk via MiniMax /v1/t2a_v2 and concatenate MP3 bytes.

    Returns (combined_mp3_bytes, total_duration_ms).
    """
    url = f"{api_host.rstrip('/')}/v1/t2a_v2"
    audio_parts: list[bytes] = []
    total_duration_ms = 0

    for idx, chunk in enumerate(chunks, start=1):
        print(f"  [MiniMax TTS] Synthesizing chunk {idx}/{len(chunks)} ({len(chunk)} chars)...")
        payload = {
            "model": tts_model,
            "text": chunk,
            "stream": False,
            "output_format": "hex",
            "voice_setting": {
                "voice_id": voice_id,
                "speed": speed,
                "vol": 1.0,
                "pitch": 0,
            },
            "audio_setting": {
                "sample_rate": 32000,
                "bitrate": 128000,
                "format": "mp3",
                "channel": 1,
            },
        }
        res = http_post_json(url, api_key=api_key, payload=payload, timeout=180)
        base_resp = res.get("base_resp") or {}
        if base_resp.get("status_code", 0) != 0:
            raise RuntimeError(
                f"MiniMax T2A error on chunk {idx}: "
                f"{base_resp.get('status_code')} {base_resp.get('status_msg')}"
            )

        hex_audio = (res.get("data") or {}).get("audio")
        if not hex_audio:
            raise RuntimeError(f"MiniMax T2A returned empty audio on chunk {idx}: {res}")

        audio_parts.append(bytes.fromhex(hex_audio))
        extra_info = res.get("extra_info") or {}
        total_duration_ms += int(extra_info.get("audio_length") or 0)

    return b"".join(audio_parts), total_duration_ms


def compute_cache_hash(
    *,
    spoken_text: str,
    tts_model: str,
    voice_id: str,
    speed: float,
) -> str:
    payload = json.dumps(
        {
            "text": spoken_text,
            "tts_model": tts_model,
            "voice_id": voice_id,
            "speed": speed,
        },
        ensure_ascii=False,
        sort_keys=True,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


def generate_audio_for_post(
    *,
    post_path: Path,
    repo: Path,
    slug: str | None = None,
    mode: str = "podcast",
    api_key: str | None = None,
    api_host: str = DEFAULT_API_HOST,
    llm_model: str = DEFAULT_LLM_MODEL,
    tts_model: str = DEFAULT_TTS_MODEL,
    voice_id: str = DEFAULT_VOICE_ID,
    speed: float = 1.0,
    regenerate_script: bool = False,
    regenerate_highlights: bool = False,
    highlights_provider: str = "auto",
    agy_model: str | None = DEFAULT_AGY_MODEL,
    agy_bin: str | None = None,
    force: bool = False,
) -> dict[str, Any]:
    """End-to-end audio generation and front-matter update for a post."""
    load_dotenv(repo)
    resolved_key = (
        api_key
        or os.environ.get("MINIMAX_API_KEY")
        or os.environ.get("MINIMAX_TOKEN")
    )
    if not resolved_key:
        raise SystemExit(
            "Missing MiniMax API key. Please set MINIMAX_API_KEY in your environment "
            "or in a .env file at the repository root."
        )

    resolved_host = os.environ.get("MINIMAX_API_HOST", api_host)
    post_path = post_path.resolve()
    if not post_path.exists():
        raise SystemExit(f"Post file not found: {post_path}")

    resolved_slug = slug or post_path.stem
    uploads_dir = repo / "source" / "uploads" / resolved_slug
    uploads_dir.mkdir(parents=True, exist_ok=True)

    script_path = uploads_dir / "audio-script.txt"
    mp3_path = uploads_dir / "audio.mp3"
    meta_path = uploads_dir / "audio-meta.json"
    public_audio_url = f"/uploads/{resolved_slug}/audio.mp3"

    raw_markdown = post_path.read_text(encoding="utf-8")
    fm, body = split_front_matter(raw_markdown)
    title = extract_title_from_post(fm, body, fallback=resolved_slug)
    origin_context = extract_origin_context_from_front_matter(fm)

    if mode == "podcast":
        if script_path.exists() and not regenerate_script:
            print(f"[Audio] Using existing podcast script: {script_path}")
            spoken_text = script_path.read_text(encoding="utf-8").strip()
        else:
            print(f"[Audio] Generating podcast narration script with {llm_model}...")
            readable_body = clean_markdown_for_speech(body)
            spoken_text = generate_podcast_script_via_minimax(
                title=title,
                markdown_body=readable_body,
                api_key=resolved_key,
                api_host=resolved_host,
                llm_model=llm_model,
                origin_context=origin_context,
            )
            script_path.write_text(spoken_text + "\n", encoding="utf-8")
            print(f"[Audio] Saved podcast script ({len(spoken_text)} chars) -> {script_path}")
    elif mode == "full":
        lead = f"{title}。"
        if origin_context.get("kind") == "repost":
            meta_bits = ["本文为转载文章"]
            if origin_context.get("author"):
                meta_bits.append(f"原作者：{origin_context['author']}")
            if origin_context.get("source_name"):
                meta_bits.append(f"来源：{origin_context['source_name']}")
            lead = f"{title}。{'，'.join(meta_bits)}。"
        spoken_text = f"{lead}\n\n{clean_markdown_for_speech(body)}"
    else:
        raise ValueError(f"Unsupported mode: {mode}")

    cache_hash = compute_cache_hash(
        spoken_text=spoken_text,
        tts_model=tts_model,
        voice_id=voice_id,
        speed=speed,
    )

    old_meta: dict[str, Any] = {}
    if meta_path.exists():
        try:
            loaded_meta = json.loads(meta_path.read_text(encoding="utf-8"))
            if isinstance(loaded_meta, dict):
                old_meta = loaded_meta
        except Exception:
            old_meta = {}

    existing_highlights = (
        old_meta.get("highlights")
        if isinstance(old_meta.get("highlights"), list) and old_meta.get("highlights")
        else None
    )
    existing_highlights_source = str(old_meta.get("highlights_source") or "")

    duration_label = ""
    if mp3_path.exists() and old_meta and not force:
        if old_meta.get("cache_hash") == cache_hash:
            duration_label = str(old_meta.get("duration") or "")
            print(f"[Audio] Cache hit ({cache_hash}), skipping TTS synthesis: {mp3_path}")

    if not duration_label or not mp3_path.exists() or force:
        chunks = split_text_into_tts_chunks(spoken_text)
        if not chunks:
            raise RuntimeError("No speakable text extracted from the article.")
        mp3_bytes, duration_ms = synthesize_tts_chunks_via_minimax(
            chunks=chunks,
            api_key=resolved_key,
            api_host=resolved_host,
            tts_model=tts_model,
            voice_id=voice_id,
            speed=speed,
        )
        mp3_path.write_bytes(mp3_bytes)
        if len(chunks) > 1 and shutil.which("ffmpeg"):
            tmp_fixed = mp3_path.with_suffix(".fixed.mp3")
            res_ff = subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(mp3_path),
                    "-c",
                    "copy",
                    "-write_xing",
                    "1",
                    str(tmp_fixed),
                ],
                check=False,
            )
            if res_ff.returncode == 0 and tmp_fixed.exists():
                tmp_fixed.replace(mp3_path)
        duration_label = format_duration_ms(duration_ms) if duration_ms > 0 else ""
        meta_payload: dict[str, Any] = {
            "slug": resolved_slug,
            "mode": mode,
            "tts_model": tts_model,
            "voice_id": voice_id,
            "speed": speed,
            "chars": len(spoken_text),
            "chunks": len(chunks),
            "duration_ms": duration_ms,
            "duration": duration_label,
            "cache_hash": cache_hash,
        }
        print(f"[Audio] Saved MP3 ({len(mp3_bytes) / 1024:.1f} KB, {duration_label}) -> {mp3_path}")
    else:
        meta_payload = dict(old_meta)

    resolved_highlights = existing_highlights
    resolved_highlights_source = existing_highlights_source
    if highlights_provider != "none" and (not resolved_highlights or regenerate_highlights):
        try:
            new_highlights, new_source = generate_post_highlights(
                title=title,
                markdown_body=body,
                origin_context=origin_context,
                provider=highlights_provider,
                agy_model=agy_model,
                agy_bin=agy_bin,
                api_key=resolved_key,
                api_host=resolved_host,
                llm_model=llm_model,
            )
            if new_highlights:
                resolved_highlights = new_highlights
                resolved_highlights_source = new_source
        except Exception as exc:
            if highlights_provider == "agy":
                raise
            print(f"[Highlights] Warning: failed to generate highlights ({exc})")

    if resolved_highlights:
        meta_payload["highlights"] = resolved_highlights
        if resolved_highlights_source:
            meta_payload["highlights_source"] = resolved_highlights_source

    meta_path.write_text(
        json.dumps(meta_payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    fm_updates = {
        "audio": public_audio_url,
        "audio_mode": mode,
    }
    if duration_label:
        fm_updates["audio_duration"] = f'"{duration_label}"'

    updated_markdown = upsert_front_matter_fields(raw_markdown, fm_updates)
    if updated_markdown != raw_markdown:
        post_path.write_text(updated_markdown, encoding="utf-8")
        print(f"[Audio] Updated front-matter in {post_path}")

    return {
        "post_path": post_path,
        "mp3_path": mp3_path,
        "script_path": script_path if mode == "podcast" else None,
        "audio_url": public_audio_url,
        "mode": mode,
        "duration": duration_label,
        "highlights": resolved_highlights or [],
    }


def discover_audio_posts(repo: Path) -> list[Path]:
    """Find all markdown posts under source/_posts that have audio configured."""
    posts_dir = repo / "source" / "_posts"
    found: list[Path] = []
    for md in sorted(posts_dir.glob("*.md")):
        raw = md.read_text(encoding="utf-8")
        fm, _ = split_front_matter(raw)
        if fm and re.search(r"^audio:\s*\S+", fm, re.MULTILINE):
            found.append(md)
    return found


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate MiniMax audio narration and agy + Carbon core takeaways for Hexo posts."
    )
    parser.add_argument(
        "post",
        nargs="?",
        help="Path to the markdown post (e.g. source/_posts/my-post.md). Optional when --highlights-only --all is used.",
    )
    parser.add_argument("--repo", default=str(Path(__file__).resolve().parents[1]))
    parser.add_argument("--slug", help="Override asset folder slug (defaults to post filename stem).")
    parser.add_argument(
        "--mode",
        choices=["podcast", "full"],
        default="podcast",
        help="'podcast' (default): AI guided summary narration; 'full': cleaned full-text read-aloud.",
    )
    parser.add_argument(
        "--voice-id",
        default=DEFAULT_VOICE_ID,
        help=f"MiniMax voice_id (default: {DEFAULT_VOICE_ID}).",
    )
    parser.add_argument(
        "--tts-model",
        default=DEFAULT_TTS_MODEL,
        help=f"MiniMax T2A model (default: {DEFAULT_TTS_MODEL}).",
    )
    parser.add_argument(
        "--llm-model",
        default=DEFAULT_LLM_MODEL,
        help=f"MiniMax LLM model for podcast script / fallback highlights (default: {DEFAULT_LLM_MODEL}).",
    )
    parser.add_argument(
        "--highlights-provider",
        choices=["auto", "agy", "minimax", "none"],
        default="auto",
        help="Core takeaways generator: 'auto' (prefers agy + Carbon, falls back to MiniMax), 'agy', 'minimax', or 'none'.",
    )
    parser.add_argument(
        "--agy-model",
        default=DEFAULT_AGY_MODEL,
        help=f"Antigravity CLI model slug or alias ('carbon' -> {DEFAULT_AGY_MODEL}).",
    )
    parser.add_argument(
        "--agy-bin",
        default=None,
        help="Optional path to `agy` CLI executable (defaults to AGY_BIN or `agy` on PATH).",
    )
    parser.add_argument(
        "--highlights-only",
        action="store_true",
        help="Only generate/update `highlights` in audio-meta.json (skips TTS MP3 synthesis).",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        dest="all_audio_posts",
        help="With --highlights-only, process all posts that currently have audio.",
    )
    parser.add_argument(
        "--regenerate-highlights",
        action="store_true",
        help="Regenerate core takeaways even if audio-meta.json already defines `highlights`.",
    )
    parser.add_argument(
        "--speed",
        type=float,
        default=1.0,
        help="Speech synthesis speed multiplier (default: 1.0).",
    )
    parser.add_argument(
        "--api-host",
        default=DEFAULT_API_HOST,
        help=f"MiniMax API host (default: {DEFAULT_API_HOST}).",
    )
    parser.add_argument(
        "--regenerate-script",
        action="store_true",
        help="Regenerate the podcast script even if audio-script.txt already exists.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Force re-synthesizing MP3 (or regenerating highlights in --highlights-only mode).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> None:
    args = parse_args(argv)
    repo = Path(args.repo).resolve()

    if args.highlights_only:
        if args.all_audio_posts:
            targets = discover_audio_posts(repo)
            if not targets:
                print("[Highlights] No posts with `audio:` found.")
                return
            for post in targets:
                m = re.search(
                    r"^audio:\s*/uploads/([^/\s]+)/",
                    post.read_text(encoding="utf-8"),
                    re.MULTILINE,
                )
                post_slug = m.group(1) if m else post.stem
                generate_highlights_for_post_file(
                    post_path=post,
                    repo=repo,
                    slug=post_slug,
                    provider=args.highlights_provider,
                    agy_model=args.agy_model,
                    agy_bin=args.agy_bin,
                    api_host=args.api_host,
                    llm_model=args.llm_model,
                    force=args.force or args.regenerate_highlights,
                )
            return

        if not args.post:
            raise SystemExit("Please specify a post path or pass --all with --highlights-only.")
        generate_highlights_for_post_file(
            post_path=Path(args.post),
            repo=repo,
            slug=args.slug,
            provider=args.highlights_provider,
            agy_model=args.agy_model,
            agy_bin=args.agy_bin,
            api_host=args.api_host,
            llm_model=args.llm_model,
            force=args.force or args.regenerate_highlights,
        )
        return

    if not args.post:
        raise SystemExit("Please specify a post path (e.g. source/_posts/my-post.md).")

    generate_audio_for_post(
        post_path=Path(args.post),
        repo=Path(args.repo).resolve(),
        slug=args.slug,
        mode=args.mode,
        api_host=args.api_host,
        llm_model=args.llm_model,
        tts_model=args.tts_model,
        voice_id=args.voice_id,
        speed=args.speed,
        regenerate_script=args.regenerate_script,
        regenerate_highlights=args.regenerate_highlights,
        highlights_provider=args.highlights_provider,
        agy_model=args.agy_model,
        agy_bin=args.agy_bin,
        force=args.force,
    )


if __name__ == "__main__":
    main()
