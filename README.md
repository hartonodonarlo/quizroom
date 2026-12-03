# QuizRoom

A live quiz game for rooms and events. The host builds a quiz and puts the game on a big screen. The audience scans a QR code to play on their phones, and a scoreboard updates after every question.

It is a static site with no backend: it runs entirely on **GitHub Pages**.

## Features

- **Quiz editor**: 2–4 answers per question, a time limit for each question (5–90 s), and reordering. Quizzes are saved in the host's browser and can be exported or imported as JSON.
- **Join by QR code**: players need no app or account, just a nickname. It works on Wi-Fi or mobile data.
- **Live game**: a countdown, a live answer count, and auto-reveal when everyone has answered or time runs out.
- **Scoring**: up to 1000 points for a correct answer (faster is worth more, minimum 500), plus a streak bonus of +100 per answer in a row (max +500).
- **Scoreboard** after each question shows rank changes, and the game ends on a final podium.
- **Resilient**: if the host reloads the page, the game resumes and players reconnect automatically.

## How it works

The host's browser tab **is** the game server. Phones reach it through free public message relays (MQTT over secure websockets: EMQX, HiveMQ and Mosquitto public brokers), so players can be on **Wi-Fi or mobile data**, on any network.

```
 phone ──┐                                      ┌──► host tab
 phone ──┼──► public relay (the first that answers)┤   (game state, timer, scoring)
 phone ──┘                                      └── listens on all 3 relays
```

- Every message is **encrypted** (AES-GCM) with a random key that only travels inside the QR code link, after the `#`, which browsers never send to any server. The relays can't read or fake game messages.
- The host listens on all three relays, and each phone uses whichever one answers first. If a relay goes down, phones switch to another.
- **Keep the host tab open** during the game. If it's reloaded, the game resumes and phones reconnect on their own.
- Quizzes live in the host browser's `localStorage`. Use **Export all** to back them up.
- Public relays are free and best-effort. Don't use this for anything secret.

## Deploy on GitHub Pages

1. Push this repository to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source: Deploy from a branch** with branch **main** and folder **/ (root)**, then click **Save**.
4. After about a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

Open that URL on the computer connected to the projector, pick a quiz, and press **Host live**.

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. To test with real phones, use the GitHub Pages URL, because the QR code points at whatever address the host page was opened from.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Host app: quiz library, editor, and the game engine and big-screen view |
| `play.html` | Player app for phones |
| `common.js` | Shared helpers, relay list and encryption |
| `style.css` | Shared styles |

If you fork this project, change the `quizroom1/` topic prefix in `common.js` so your rooms use their own namespace on the public relays.
