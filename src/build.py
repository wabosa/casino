"""Genera ../casino.html (y una copia ../index.html para GitHub Pages): un único archivo con la página principal y todos los juegos dentro.
Uso: python3 build.py
"""
import json, pathlib

here = pathlib.Path(__file__).parent
games = {"ruleta": "ruleta.html", "blackjack": "blackjack.html", "caballos": "caballos.html"}

data = {gid: (here / f).read_text(encoding="utf-8") for gid, f in games.items()}
payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
shell = (here / "shell.html").read_text(encoding="utf-8")
out = shell.replace("<script>", f"<script>window.GAME_SRC={payload};</script>\n<script>", 1)
for name in ("casino.html", "index.html"):
    (here.parent / name).write_text(out, encoding="utf-8")
print("casino.html e index.html generados")
