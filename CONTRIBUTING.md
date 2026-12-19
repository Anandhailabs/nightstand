# Contributing

Thanks for helping. A few rules keep Nightstand calm and readable from across a dark room.

- **Use tokens.** Colors, spacing, radii and type come from `src/theme/tokens.ts`. No raw hex values in components.
- **Night mode is a rule.** At night every color comes from the red `ember` scale. If you add a color, add its night value too.
- **Readable at a metre.** Nothing on the ambient display smaller than `bodyLg` (18 sp).
- **Nothing bright stays still.** New always-on elements must drift with the display or hide after a few seconds.
- **No network, no tracking.** Features that need the internet must be opt-in and explain why.

Before opening a pull request, run `npm run typecheck && npm run lint && npm test`. Describe how you tested on a device (model and Android version).
