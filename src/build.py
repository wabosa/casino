"""Genera ../casino.html (y una copia ../index.html para GitHub Pages): un único archivo con la página principal, los juegos y Patrimonio dentro.
Uso: python3 build.py
"""
import json, pathlib

here = pathlib.Path(__file__).parent
games = {"ruleta": "ruleta.html", "blackjack": "blackjack.html", "caballos": "caballos.html", "patrimonio": "patrimonio.html"}

data = {gid: (here / f).read_text(encoding="utf-8") for gid, f in games.items()}
# los juegos cargan sfx.js por separado; en el archivo único va incrustado
import base64
chip_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "colocarficha.m4a").read_bytes()).decode()
lose_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "apuestaperdida.m4a").read_bytes()).decode()
win_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "apuestaganada.m4a").read_bytes()).decode()
ball_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "bola.m4a").read_bytes()).decode()
fire_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "fuego.m4a").read_bytes()).decode()
pay_uri = "data:audio/mp4;base64," + base64.b64encode((here / "assets" / "recarga.m4a").read_bytes()).decode()
sfx = f"window.PAY_SRC={json.dumps(pay_uri)};window.CHIP_SRC={json.dumps(chip_uri)};window.LOSE_SRC={json.dumps(lose_uri)};window.WIN_SRC={json.dumps(win_uri)};window.FIRE_SRC={json.dumps(fire_uri)};window.BALL_SRC={json.dumps(ball_uri)};\n" + (here / "sfx.js").read_text(encoding="utf-8")
# Patrimonio lleva dentro sus cuentas y sus dibujos, y solo los dos audios que usa
cuentas = "<script>\n" + (here / "patrimonio.js").read_text(encoding="utf-8") + "</script>"
arte = "<script>\n" + (here / "patrimonio-arte.js").read_text(encoding="utf-8") + "</script>"
joseo = "<script>\n" + (here / "joseo.js").read_text(encoding="utf-8") + "</script>"
sfx_pat = f"window.CHIP_SRC={json.dumps(chip_uri)};window.FIRE_SRC={json.dumps(fire_uri)};window.PAY_SRC=window.LOSE_SRC=window.WIN_SRC=window.BALL_SRC='data:,';\n" + (here / "sfx.js").read_text(encoding="utf-8")
data["patrimonio"] = (data["patrimonio"].replace('<script src="sfx.js"></script>', "<script>\n" + sfx_pat + "</script>")
                      .replace('<script src="patrimonio.js"></script>', cuentas).replace('<script src="patrimonio-arte.js"></script>', arte)
                      .replace('<script src="joseo.js"></script>', joseo))
data = {gid: html.replace('<script src="sfx.js"></script>', "<script>\n" + sfx + "</script>") for gid, html in data.items()}
# los audios de Lamine solo van en Derby Crash
uri = lambda f: json.dumps("data:audio/mp4;base64," + base64.b64encode((here / "assets" / f).read_bytes()).decode())
data["caballos"] = data["caballos"].replace("<script>\nwindow.PAY_SRC", f"<script>\nwindow.LAMINE_RUN_SRC={uri('lamine-corriendo.m4a')};window.LAMINE_WIN_SRC={uri('lamine-gana.m4a')};\nwindow.PAY_SRC", 1)
payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
# la página principal lleva las visitas de BuckMe: sus cuentas, sus dibujos y los sonidos (sin los audios de los juegos)
sfx_shell = "<script>\n" + (here / "sfx.js").read_text(encoding="utf-8") + "</script>"
eventos = "<script>\n" + (here / "eventos.js").read_text(encoding="utf-8") + "</script>"
shell = ((here / "shell.html").read_text(encoding="utf-8").replace('<script src="patrimonio.js"></script>', cuentas)
         .replace('<script src="sfx.js"></script>', sfx_shell).replace('<script src="patrimonio-arte.js"></script>', arte).replace('<script src="eventos.js"></script>', eventos))
out = shell.replace("<script>", f"<script>window.GAME_SRC={payload};</script>\n<script>", 1)
for name in ("casino.html", "index.html"):
    (here.parent / name).write_text(out, encoding="utf-8")
print("casino.html e index.html generados")
