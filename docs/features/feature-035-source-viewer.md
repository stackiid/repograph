# 035 - Source viewer

Macro-phase 5. Baseline status PARTIAL.

## Observed boundary

Text and line view lacks outline. Evidence location: src/features/source-viewer/SourceViewerModal.tsx. Acceptance suite absent.

## Requirement

Show imported local source safely with syntax highlighting, line numbers, and outline. Render untrusted source strictly as text, never executable HTML. Handle large and binary files safely.

## Acceptance pending

XSS-oriented fixtures, large/binary-file handling, line navigation, and keyboard access.
