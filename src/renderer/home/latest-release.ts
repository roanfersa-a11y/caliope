/** Single source for the homepage changelog dialog and release badge. */
import heroImageUrl from "../assets/release-1.0.0-hero.jpg";

export const latestRelease = {
  version: "1.0.7",
  title: "A screen studio that stays on this computer",
  releasedAt: "December 7, 2026",
  summary:
    "Calíope records the screen locally. Claude Code can apply one edit plan, and the audio stays in sync with the picture.",
  heroImageUrl,
  changes: [
    "Claude Code reads the open project and applies one validated edit plan. The whole plan rolls back in one step.",
    "Split, delete, move, and trim keep the recording's audio in sync with the picture.",
    "The corner button opens this project's issue tracker. Updates come from the Calíope release, not from another app.",
    "Camera layouts and backgrounds still render in the preview. Export does not composite them yet.",
    "Timeline thumbnails stay sharp when zoomed and show each clip's own footage."
  ]
} as const;
