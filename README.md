# QuizRoom

A live quiz game for rooms and events. The host builds a quiz and puts the game on a big screen. The audience scans a QR code to play on their phones, and a scoreboard updates after every question.

It is a static site with no backend: it runs entirely on **GitHub Pages**.

## Features

- **Quiz editor**: 2–4 answers per question, a time limit for each question (5–90 s), and reordering. Quizzes are saved in the host's browser and can be exported or imported as JSON.
- **Join by QR code or PIN**: players need no app or account, just a nickname.
- **Live game**: a countdown, a live answer count, and auto-reveal when everyone has answered or time runs out.
- **Scoring**: up to 1000 points for a correct answer (faster is worth more, minimum 500), plus a streak bonus of +100 per answer in a row (max +500).
- **Scoreboard** after each question shows rank changes, and the game ends on a final podium.
- **Resilient**: if the host reloads the page, the game resumes and players reconnect automatically.

## How it works

The host's browser tab **is** the game server. Phones connect to it directly over WebRTC using [PeerJS](https://peerjs.com). The free public PeerJS broker is only used to introduce players to the host. Quiz questions and answers go straight from browser to browser.

```
 phone ──┐
 phone ──┼── WebRTC data channels ──► host tab (game state, timer, scoring)
 phone ──┘          ▲
                    └─ 0.peerjs.com (connection setup only)
```

Things to know:
- **Keep the host tab open** and in the foreground during the game. Closing it ends the game.
- Players can be on any network (Wi-Fi or mobile data). A small share of very strict networks, such as some corporate firewalls, block direct WebRTC connections. If one player can't connect, they can switch to mobile data.
- Quizzes live in the host browser's `localStorage`. Use **Export all** to back them up.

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
| `common.js` | Shared helpers and PeerJS settings (`PEER_PREFIX`) |
| `style.css` | Shared styles |

If you fork this project, change `PEER_PREFIX` in `common.js` so your game rooms use their own namespace on the public broker.
