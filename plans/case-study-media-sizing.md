# TODO — Shared sizing for case study examples

Compare Cutline’s replay and review panel with examples in other studies before changing the shared Astro framework.

- Identify which figures need the full article width, a contained layout or a focused view of a single control.
- Let available article width determine when the text and illustration stack. Keep labels readable and check the height of the whole example, including controls and captions.
- Check narrow phones, 485–620 px windows, tablets and desktop in both themes. Verify that overlays follow the image crop and changing scenarios keeps the controls in place.

Cutline’s current adjustments live in src/studies/cutline. Keep those rules local until the same need appears in another study.
