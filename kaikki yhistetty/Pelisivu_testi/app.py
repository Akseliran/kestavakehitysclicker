import os
import time
from flask import Flask, request, send_from_directory, jsonify, abort

app = Flask(__name__, static_folder=None)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def ascension_bonus():
    return 1.1 ** (game["ascension"] - 1)

def tick():
    now = time.monotonic()
    elapsed = now - game["last_update"]
    game["energy"] += game["eps"] * elapsed
    game["last_update"] = now

def new_game():
    return {
        "ascension": 1,
        "energy": 0.0,
        "click_power": 1,
        "cursorUpgrades": 1,
        "eps": 0,
        "cursorOwned": 0,
        "cursorOwned2": 0,
        "cursorOwned3": 0,
        "cursorOwned4": 0,
        "cursorOwned5": 0,
        "cursorOwned6": 0,
        "last_update": time.monotonic()
    }

def do_ascend():
    new_ascension = game["ascension"] + 1
    game.clear()
    game.update(new_game())
    game["ascension"] = new_ascension

game = new_game()

# kaikki nää jotenkin vibekoodattua, en jaksanu alkaa käyttää liikaa aikaa saada näitä kaikkia scriptejä toimimaan samalla tavalla.
@app.route('/')
def main_menu():
    return send_from_directory(BASE_DIR, 'main-menu.html')

@app.route('/game')
def play_game():
    return send_from_directory(BASE_DIR, 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    allowed = (
        "index.html", "style.css", "script.js", "settings.js",
        "main-menu.html", "main-menu.css", "main-menu.js"
    )
    if filename in allowed or filename.startswith(("img/", "sounds/")):
        return send_from_directory(BASE_DIR, filename)
    abort(404)

@app.route("/save")
def save():
    tick()
    return jsonify(game)

@app.route("/load", methods=["POST"])
def load():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify("Invalid save file"), 400

    for key, value in data.items():
        if key == "last_update":
            continue
        if key in game and isinstance(value, (int, float)) and isinstance(game[key], (int, float)):
            game[key] = value

    game["last_update"] = time.monotonic()
    return jsonify("Game loaded")

@app.route("/reset", methods=["POST"])
def reset():
    game.clear()
    game.update(new_game())
    return jsonify("Game reset")
## vibekoodatut app.routet loppuu

@app.route('/click')
def click():
    tick()
    gain = game["click_power"] + game["eps"] * 0.1 * game["cursorUpgrades"]
    game["energy"] += gain
    return jsonify(energy=game["energy"], gain=gain)

@app.route('/upgrade')
def buy_clickUpgrade():
    tick()
    price = 10 * 1.15**game["cursorOwned"]
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorOwned"] += 1
        game["eps"] += 0.1 * ascension_bonus()
        return jsonify(f"You bought Kampigeneraattori! Now you have {game['cursorOwned']} of them!")
    return jsonify("You don't have enough energy to buy that!")

@app.route('/upgrade2')
def buy_clickUpgrade2():
    tick()
    price = 100 * 1.15**game["cursorOwned2"]
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorOwned2"] += 1
        game["eps"] += 1 * ascension_bonus()
        return jsonify(f"You bought Aurinkopaneeli! Now you have {game['cursorOwned2']} of them!")
    return jsonify("You don't have enough energy to buy that!")

@app.route('/upgrade3')
def buy_clickUpgrade3():
    tick()
    price = 1000 * 1.15**game["cursorOwned3"]
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorOwned3"] += 1
        game["eps"] += 10 * ascension_bonus()
        return jsonify(f"You bought Tuulivoimala! Now you have {game['cursorOwned3']} of them!")
    return jsonify("You don't have enough energy to buy that!")

@app.route('/upgrade4')
def buy_clickUpgrade4():
    tick()
    price = 10_000 * 1.15**game["cursorOwned4"]
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorOwned4"] += 1
        game["eps"] += 100 * ascension_bonus()
        return jsonify(f"You bought Maalämpövoimala! Now you have {game['cursorOwned4']} of them!")
    return jsonify("You don't have enough energy to buy that!")

@app.route('/upgrade5')
def buy_clickUpgrade5():
    tick()
    price = 100_000 * 1.15**game["cursorOwned5"]
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorOwned5"] += 1
        game["eps"] += 1000 * ascension_bonus()
        return jsonify(f"You bought Vesivoimala! Now you have {game['cursorOwned5']} of them!")
    return jsonify("You don't have enough energy to buy that!")

@app.route('/upgrade6')
def buy_clickUpgrade6():
    tick()
    price = 1_000_000 * 1.15**game["cursorOwned6"]
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorOwned6"] += 1
        game["eps"] += 10000 * ascension_bonus()
        return jsonify(f"You bought Ydinvoimala! Now you have {game['cursorOwned6']} of them!")
    return jsonify("You don't have enough energy to buy that!")

@app.route("/clickUpgrade")
def buy_click_upgrade():
    tick()
    price = 10000
    if game["energy"] >= price:
        game["energy"] -= price
        game["cursorUpgrades"] *= 1.15
        return jsonify('You bought a click upgrade, your clicks are now 15% more powerful!')
    return jsonify("You don't have enough energy to buy that!")

@app.route('/eps')
def energy_per_second():
    tick()
    return jsonify(energy=game["energy"], eps=game["eps"])

@app.route("/status")
def checkStatus():
    tick()
    status = dict(game)
    status["prices"] = {
        "upgrade1": round(10 * 1.15**game["cursorOwned"], 1),
        "upgrade2": round(100 * 1.15**game["cursorOwned2"], 1),
        "upgrade3": round(1000 * 1.15**game["cursorOwned3"], 1),
        "upgrade4": round(10000 * 1.15**game["cursorOwned4"], 1),
        "upgrade5": round(100000 * 1.15**game["cursorOwned5"], 1),
        "upgrade6": round(1000000 * 1.15**game["cursorOwned6"], 1),
    }
    status["gains"] = {
        "upgrade1": 0.1 * ascension_bonus(),
        "upgrade2": 1 * ascension_bonus(),
        "upgrade3": 10 * ascension_bonus(),
        "upgrade4": 100 * ascension_bonus(),
        "upgrade5": 1000 * ascension_bonus(),
        "upgrade6": 10000 * ascension_bonus(),
    }
    return jsonify(status)


@app.route("/ascend")
def ascend():
    tick()
    if game["energy"] < 1_000_000:
        return jsonify("You need 1,000,000 energy to ascend!")
    do_ascend()
    return jsonify(f"You ascended! You are now at ascension {game['ascension']}.")

@app.route("/AscendCheck")
def ascend_check():
    return jsonify(ascension=game["ascension"], bonus=ascension_bonus())

if __name__ == '__main__':
    app.run(use_reloader=True, host='127.0.0.1', port=5000)