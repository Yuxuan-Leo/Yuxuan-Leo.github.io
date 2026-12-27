# -*- coding: utf-8 -*-
"""Build the per-conversation index.json and (re)generate the archive index.

Usage:
    python make_index.py <conversation_dir> [--user-id yuxuan-liu --user-name "Yuxuan Liu"]
                         [--conv-id pi06-recap-chat --archive-dir . --path tmp/pi06-recap-chat]

The conversation directory is expected to contain history.json (raw platform data),
widgets/manifest.json and attachments/. Paths inside index.json are relative to the
conversation directory; the archive index stores the conversation directory relative
to the viewer page.
"""
import argparse, datetime, json, os, sys

sys.stdout.reconfigure(encoding="utf-8")
TZ = datetime.timezone(datetime.timedelta(hours=8))


def iso(ms):
    if not ms:
        return None
    return datetime.datetime.fromtimestamp(ms / 1000.0, tz=TZ).isoformat(timespec="seconds")


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def build_conv_index(conv_dir):
    hist = load(os.path.join(conv_dir, "history.json"))
    att_dir = os.path.join(conv_dir, "attachments")
    att_files = set(os.listdir(att_dir)) if os.path.isdir(att_dir) else set()

    files, images = {}, {}
    for m in hist["messages"]:
        if m.get("role") != "user":
            continue
        idx = m.get("self_idx", 0)
        for f in m.get("file_ids") or []:
            name = f["filename"]
            if name in att_files:
                files[f["id"]] = "attachments/" + name
            else:
                note = "note_%s.html" % f["id"][:8]
                files[f["id"]] = "attachments/" + (note if note in att_files else name)
        for k, iid in enumerate(m.get("image_ids") or []):
            name = "msg%02d_%d_%s.png" % (idx, k + 1, iid[:8])
            if name not in att_files:
                cand = [x for x in att_files if iid[:8] in x]
                if not cand:
                    continue
                name = cand[0]
            images[iid] = "attachments/" + name

    widgets = {}
    man_path = os.path.join(conv_dir, "widgets", "manifest.json")
    if os.path.exists(man_path):
        for w in load(man_path):
            widgets[w["call_id"]] = {"file": "widgets/" + w["file"], "title": w["title"]}

    first_user = next((m for m in hist["messages"] if m.get("role") == "user" and (m.get("content") or "").strip()), None)
    users = [m for m in hist["messages"] if m.get("role") == "user"]
    approaches = [m for m in hist["messages"] if m.get("role") == "approach"]
    models = []
    for a in approaches:
        if a.get("approach_id") and a["approach_id"] not in models:
            models.append(a["approach_id"])
    times = [m.get("created_at") for m in hist["messages"] if m.get("created_at")]
    rounds_meta = []
    for i, u in enumerate(users):
        ans = [x for x in approaches if x.get("parent_idx") == u.get("self_idx")]
        rounds_meta.append({
            "n": i + 1,
            "self_idx": u.get("self_idx"),
            "created_at": iso(u.get("created_at")),
            "answers": [
                {"model": x.get("approach_id"), "created_at": iso(x.get("created_at")),
                 "finished_at": iso(x.get("finished_at")), "status": x.get("status")}
                for x in ans
            ],
        })

    conv = {
        "id": hist.get("chat_session_id"),
        "title": hist.get("title"),
        "platform": "香港中文大学（深圳）AI 服务平台",
        "source_url": "https://ai.cuhk.edu.cn/chat/c/%s" % hist.get("chat_session_id"),
        "exported_at": datetime.datetime.now().astimezone().replace(microsecond=0).isoformat(),
        "summary": (first_user or {}).get("content", "")[:80],
        "stats": {
            "rounds": len(users),
            "answers": len(approaches),
            "figures": len({v["file"] for v in widgets.values()}),
            "attachments": len(files) + len(images),
            "models": models,
            "started_at": min(times) if times else None,
            "ended_at": max(times) if times else None,
        },
        "files": files,
        "images": images,
        "widgets": widgets,
        "started_at": iso(min(times)) if times else None,
        "updated_at": iso(max(times)) if times else None,
        "rounds": rounds_meta,
    }
    with open(os.path.join(conv_dir, "index.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(conv, f, ensure_ascii=False, indent=2)
    return conv


def build_archive_index(archive_dir, conv, conv_id, user_id, user_name, rel_dir, repo_path):
    idx_path = os.path.join(archive_dir, "data", "index.json")
    os.makedirs(os.path.dirname(idx_path), exist_ok=True)
    if os.path.exists(idx_path):
        data = load(idx_path)
    else:
        data = {"title": "会话存档", "repo": "Yuxuan-Leo/Yuxuan-Leo.github.io", "branch": "main", "users": []}
    data["generated_at"] = datetime.datetime.now().astimezone().replace(microsecond=0).isoformat()
    user = next((u for u in data["users"] if u["id"] == user_id), None)
    if user is None:
        user = {"id": user_id, "name": user_name, "conversations": []}
        data["users"].append(user)
    st = conv["stats"]
    entry = {
        "id": conv_id,
        "title": conv["title"],
        "dir": rel_dir,
        "path": repo_path,
        "date": datetime.datetime.fromtimestamp(st["ended_at"] / 1000).strftime("%Y-%m-%d") if st["ended_at"] else None,
        "started_at": iso(st.get("started_at")),
        "updated_at": iso(st.get("ended_at")),
        "summary": conv["summary"],
        "rounds": st["rounds"],
        "figures": st["figures"],
        "models": st["models"],
    }
    for i, c in enumerate(user["conversations"]):
        if c["id"] == conv_id:
            user["conversations"][i] = entry
            break
    else:
        user["conversations"].append(entry)
    user["conversations"].sort(key=lambda c: c.get("date") or "", reverse=True)
    with open(idx_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return data


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("conv_dir")
    ap.add_argument("--user-id", default="yuxuan-liu")
    ap.add_argument("--user-name", default="Yuxuan Liu")
    ap.add_argument("--conv-id", default=os.path.basename(os.path.abspath(".")))
    ap.add_argument("--archive-dir", default=".")
    ap.add_argument("--path", default="")
    a = ap.parse_args()

    conv_dir = os.path.abspath(a.conv_dir)
    archive_dir = os.path.abspath(a.archive_dir)
    conv = build_conv_index(conv_dir)
    print("conversation index:", os.path.join(conv_dir, "index.json"),
          "| rounds", conv["stats"]["rounds"], "figures", conv["stats"]["figures"],
          "attachments", conv["stats"]["attachments"], "widgets", len(conv["widgets"]))

    rel_dir = os.path.relpath(conv_dir, archive_dir).replace("\\", "/")
    data = build_archive_index(archive_dir, conv, a.conv_id, a.user_id, a.user_name, rel_dir, a.path)
    print("archive index:", os.path.join(archive_dir, "data", "index.json"),
          "| users", len(data["users"]), "conversations", sum(len(u["conversations"]) for u in data["users"]))
