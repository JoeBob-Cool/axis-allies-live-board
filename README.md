# Live board

An unofficial fan-made tracker for playing Axis & Allies: Anniversary Edition with friends who are in different places. Everyone with the game link sees the same board and can make moves.

## Set up live sync

1. Go to https://console.firebase.google.com and create a project. You can turn Google Analytics off.
2. Open **Realtime Database**, press **Create Database**, and choose **locked mode**.
3. On the **Rules** tab, replace everything with the contents of `database.rules.json`, then press **Publish**.
4. On the **Data** tab, copy the address that ends in `firebaseio.com` or `firebasedatabase.app`.
5. Paste it between the quotes in `config.js` and commit.

## Play

Open the site, choose a scenario, then press **Copy invite link** and send it. Anyone with that link can change the board, so share it only with your players.

## Credits

Map outlines and unit icons come from the open-source [TripleA](https://github.com/triplea-game/triplea) project's [World War II v3 map](https://github.com/triplea-maps/world_war_ii_v3). This project isn't affiliated with the publisher of Axis & Allies.
