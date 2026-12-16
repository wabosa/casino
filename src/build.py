"""Genera ../casino.html (y una copia ../index.html para GitHub Pages): un único archivo con la página principal y todos los juegos dentro.
Uso: python3 build.py
"""
import json, pathlib

here = pathlib.Path(__file__).parent
games = {"ruleta": "ruleta.html", "blackjack": "blackjack.html", "caballos": "caballos.html"}

data = {gid: (here / f).read_text(encoding="utf-8") for gid, f in games.items()}
# los juegos cargan sfx.js por separado; en el archivo único va incrustado
import base64
chip_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "colocarficha.m4a").read_bytes()).decode()
lose_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "apuestaperdida.m4a").read_bytes()).decode()
win_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "apuestaganada.m4a").read_bytes()).decode()
ball_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "bola.m4a").read_bytes()).decode()
fire_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "fuego.m4a").read_bytes()).decode()
sfx = f"window.CHIP_SRC={json.dumps(chip_uri)};window.LOSE_SRC={json.dumps(lose_uri)};window.WIN_SRC={json.dumps(win_uri)};window.FIRE_SRC={json.dumps(fire_uri)};window.BALL_SRC={json.dumps(ball_uri)};\n" + (here / "sfx.js").read_text(encoding="utf-8")
data = {gid: html.replace('<script src="sfx.js"></script>', "<script>\n" + sfx + "</script>") for gid, html in data.items()}
# los audios de Lamine solo van en Derby Crash
uri = lambda f: json.dumps("data:audio/mp4;base64," + base64.b64encode((here / "assets" / f).read_bytes()).decode())
data["caballos"] = data["caballos"].replace("<script>\nwindow.CHIP_SRC", f"<script>\nwindow.LAMINE_RUN_SRC={uri('lamine-corriendo.m4a')};window.LAMINE_WIN_SRC={uri('lamine-gana.m4a')};\nwindow.CHIP_SRC", 1)
payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
shell = (here / "shell.html").read_text(encoding="utf-8")
out = shell.replace("<script>", f"<script>window.GAME_SRC={payload};</script>\n<script>", 1)
for name in ("casino.html", "index.html"):
    (here.parent / name).write_text(out, encoding="utf-8")
print("casino.html e index.html generados")
