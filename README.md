# Nebula model results

How well local AI models do on small tasks, tested by people on their own computers with **Nebula AI Studio**. Nebula uses these scores when it suggests models for a team.

## How a result gets here

1. In Nebula, open **Model Hub → This PC** and press **Test this model**.
2. When the test is done, press **Share my results**. Nebula shows exactly what would be shared.
3. Your browser opens a filled-in issue in this repository. Nothing is shared until you submit it yourself.

## What is shared

- The model's name and file size
- Its scores for coding, finding bugs, reasoning, planning and writing, and its speed
- Your graphics card, the amount of video memory and RAM, and Nebula's version

Chats, files and your name on the computer are never included. Issues are public, so **your GitHub name is visible** next to your result. To take a result back, edit the issue and remove its content, or ask for it to be deleted.

## How scores are combined

- Every task has an answer that can be checked, so no AI gives the marks.
- Only the newest result per person and model counts.
- A model appears in [`results.json`](results.json) once at least **3 people** have shared a result for it.
- The middle value (median) is used, so a single odd result does not change much.

Scores are a guide, not proof: every task is tried only once per test, and smaller files of the same model do a little worse.
