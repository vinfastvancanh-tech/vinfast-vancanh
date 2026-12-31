"""Read-only stock candidate generator. Input must be manually restricted to C:Q."""
from __future__ import annotations

import argparse
import json
import math
import os
import re
import sys
import unicodedata
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Ho_Chi_Minh")
OBSERVATION_MAX_AGE = timedelta(hours=12)
SOURCE_MAX_AGE = timedelta(hours=24)
UTC_TIMESTAMP = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$")
COLORS = ("Đen", "Trắng", "Xám", "Hồng", "Đỏ", "Vàng", "Nâu",
          "Vàng Cát", "Xanh Rêu", "Xanh Than", "Xanh Oliu", "Tím")
SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
MAX_QTY = 1_000_000
MAX_ROWS = 1_500
MAX_INPUT_BYTES = 256 * 1024


def norm(text: object) -> str:
    if not isinstance(text, str):
        return ""
    return " ".join(unicodedata.normalize("NFC", text).split()).casefold()


def blank(value: object) -> bool:
    return value is None or value == ""


def quantity(value: object, at: str, *, optional: bool = False) -> int | None:
    if optional and blank(value):
        return None
    if (isinstance(value, bool) or not isinstance(value, (int, float))
            or not math.isfinite(value) or value != int(value)
            or not 0 <= value <= MAX_QTY):
        raise ValueError(f"{at}: số lượng không hợp lệ.")
    return int(value)


def slug(value: object) -> str:
    if not isinstance(value, str) or len(value) > 128 or not SLUG_RE.fullmatch(value):
        raise ValueError("Slug không hợp lệ.")
    return value


def timestamp(value: object) -> datetime:
    if not isinstance(value, str) or not UTC_TIMESTAMP.fullmatch(value):
        raise ValueError("Thiếu mốc thời gian UTC xác minh.")
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        raise ValueError("Mốc thời gian UTC không hợp lệ.") from None


def iso_ms(value: datetime) -> str:
    return value.astimezone(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def freshness(observed: object, modified: object, now: datetime) -> tuple[datetime, datetime, datetime]:
    observed_at, modified_at = timestamp(observed), timestamp(modified)
    if modified_at > observed_at or observed_at > now:
        raise ValueError("Mốc quan sát/sửa nguồn ở tương lai hoặc sai thứ tự.")
    valid_until = min(observed_at + OBSERVATION_MAX_AGE, modified_at + SOURCE_MAX_AGE)
    if now >= valid_until:
        raise ValueError("Nguồn hoặc lần đối chiếu đã quá hạn; dừng.")
    return observed_at, modified_at, valid_until


def validate_candidate(data: dict, now: datetime | None = None) -> tuple[dict, dict]:
    """Only a validated, current, manually mapped subset may become a candidate.
    The returned diagnostics stay private. The snapshot is safe to review for public use,
    but this script never publishes it or changes the existing catalogue.
    """
    now = now or datetime.now(TZ)
    if now.tzinfo is None:
        raise ValueError("Thời gian kiểm tra phải có múi giờ.")
    if not isinstance(data, dict) or set(data) != {"observedAt", "sourceModifiedAt", "grid", "aliases", "publishedSlugs"}:
        raise ValueError("Chỉ chấp nhận observedAt, sourceModifiedAt, grid C:Q, aliases và publishedSlugs.")
    observed_at, modified_at, valid_until = freshness(data["observedAt"], data["sourceModifiedAt"], now)
    grid = data["grid"]
    if not isinstance(grid, list) or not 2 <= len(grid) <= MAX_ROWS:
        raise ValueError("Số dòng nguồn không hợp lệ.")
    # Sheets API may omit trailing empty cells. Do not allow a wider row or infer
    # rearranged columns. C/model, D/ignored summary, E:P/12 colors, Q/total.
    rows = []
    for r in grid:
        if not isinstance(r, list) or len(r) > 15:
            raise ValueError("Nguồn không đúng phạm vi C:Q.")
        rows.append(r + [None] * (15 - len(r)))
    header = rows[0]
    if (norm(header[0]) != norm("Loại xe") or
            tuple(norm(x) for x in header[2:14]) != tuple(norm(x) for x in COLORS)
            or norm(header[14]) != norm("TỒN TẠI CH")):
        raise ValueError("Tiêu đề C:Q không khớp; dừng.")

    published = data["publishedSlugs"]
    if not isinstance(published, list) or not published or len(published) > MAX_ROWS:
        raise ValueError("Thiếu danh sách slug đang công khai đã xác minh.")
    published_ids = set(slug(v) for v in published)
    if len(published_ids) != len(published):
        raise ValueError("Danh sách slug công khai bị trùng.")

    aliases = data["aliases"]
    if not isinstance(aliases, list) or len(aliases) > MAX_ROWS:
        raise ValueError("Danh sách ánh xạ không hợp lệ.")
    lookup, used_slugs = {}, set()
    for item in aliases:
        if not isinstance(item, dict) or set(item) != {"model", "slug"}:
            raise ValueError("Chỉ ánh xạ tên nhóm và slug đã duyệt.")
        key, target = norm(item["model"]), slug(item["slug"])
        if not key or len(key) > 128 or key == norm("Tổng") or key in lookup or target in used_slugs:
            raise ValueError("Ánh xạ bị trùng hoặc nhiều nhóm dùng cùng slug.")
        if target not in published_ids:
            raise ValueError("Ánh xạ trỏ đến slug chưa xác nhận công khai.")
        lookup[key] = target
        used_slugs.add(target)

    seen, candidate, missing = set(), [], []
    total_groups, matched_groups = 0, 0
    grand_total = None
    group_sum = 0
    for n, row in enumerate(rows[1:], start=4):
        model = norm(row[0])
        q = row[14]
        if model == norm("Tổng"):
            if grand_total is not None:
                raise ValueError("Có nhiều dòng Tổng.")
            grand_total = quantity(q, f"Dòng {n}")
            continue
        if blank(q):
            # Product SKU/detail lines and notes are never emitted or interpreted.
            continue
        if grand_total is not None:
            raise ValueError("Có dòng nhóm tồn sau dòng Tổng.")
        if not model or len(model) > 128 or model in seen:
            raise ValueError(f"Dòng {n}: thiếu hoặc trùng tên nhóm.")
        seen.add(model)
        aggregate = quantity(q, f"Dòng {n}")
        counts = [quantity(v, f"Dòng {n}, màu {i + 1}", optional=True) for i, v in enumerate(row[2:14])]
        if sum(v or 0 for v in counts) != aggregate:
            raise ValueError(f"Dòng {n}: tổng màu không khớp tồn nhóm.")
        total_groups += 1
        group_sum += aggregate
        target = lookup.get(model)
        if target is None:
            # Private diagnostics: model group label only; never include quantities.
            missing.append(str(row[0]).strip())
            continue
        matched_groups += 1
        if aggregate:
            candidate.append({"slug": target, "availableColorGroups": [
                label for label, count in zip(COLORS, counts) if count is not None and count > 0]})

    if grand_total is None or total_groups == 0 or group_sum != grand_total:
        raise ValueError("Thiếu dòng tổng hoặc tổng tồn không khớp.")
    snapshot = {
        "observedAt": iso_ms(observed_at),
        "sourceModifiedAt": iso_ms(modified_at),
        "validUntil": iso_ms(valid_until),
        "models": sorted(candidate, key=lambda row: row["slug"]),
    }
    diagnostics = {
        "groupRows": total_groups,
        "matchedGroups": matched_groups,
        "candidateModels": len(candidate),
        "unmappedModelGroups": sorted(missing),
    }
    return snapshot, diagnostics


def write_new(path: Path, snapshot: dict) -> None:
    # Refuse overwrites or symlinks, create file private even with permissive umask.
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            json.dump(snapshot, stream, ensure_ascii=False, indent=2)
            stream.write("\n")
    except BaseException:
        path.unlink(missing_ok=True)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description="Kiểm tra tồn màu; không ghi CMS.")
    parser.add_argument("input", type=Path, help="JSON cục bộ, chỉ chứa phạm vi C:Q đã giới hạn")
    parser.add_argument("--candidate", type=Path, help="File mới chứa nhóm màu có hàng, không phải số lượng")
    args = parser.parse_args()
    try:
        if args.input.stat().st_size > MAX_INPUT_BYTES:
            raise ValueError("Nguồn quá giới hạn.")
        data = json.loads(args.input.read_text(encoding="utf-8"))
        result, diagnostics = validate_candidate(data)
        if args.candidate:
            write_new(args.candidate, result)
        print(json.dumps(diagnostics, ensure_ascii=False))
        return 0
    except (ValueError, OSError, TypeError, OverflowError) as exc:
        # A malformed JSON error may include source content via exception context.
        # Keep messages from OS/JSON deliberately generic.
        if isinstance(exc, (OSError, json.JSONDecodeError)):
            print("Không đọc được nguồn/không ghi được file candidate.", file=sys.stderr)
        else:
            print(str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
