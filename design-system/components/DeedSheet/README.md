The sheet that rises from the dock to ask what you did.

Pass `win`, and optionally your own `deeds`. One tap on a deed logs the win and should close the sheet. "Something else" takes a one-off, and its button only appears once there is text.

- `logged`: the deed already logged. It fills with the win color and "Undo win" appears.
- `onLog(id, deed)` and `onUndo(id)`.
- Keep to five deeds or fewer. If the list scrolls, it is too long.
