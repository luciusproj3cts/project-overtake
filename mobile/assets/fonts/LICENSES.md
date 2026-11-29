# Font licences

All fonts in this folder are bundled inside the OVERTAKE app. Each licence file must stay next to
its font. Before adding a font, check that its licence allows commercial use inside an app.

| Font file | Family (in code) | Licence | Source |
| --- | --- | --- | --- |
| `SpaceMono-Regular.ttf` | `SpaceMono` | SIL Open Font License 1.1 (`SpaceMono-OFL.txt`) | https://github.com/google/fonts/tree/main/ofl/spacemono |
| `SpaceMono-Bold.ttf` | `SpaceMono-Bold` | SIL Open Font License 1.1 (`SpaceMono-OFL.txt`) | https://github.com/google/fonts/tree/main/ofl/spacemono |
| `ArchivoBlack-Regular.ttf` | `ArchivoBlack` | SIL Open Font License 1.1 (`ArchivoBlack-OFL.txt`) | https://github.com/google/fonts/tree/main/ofl/archivoblack |

The OFL allows free use, including in commercial apps. The fonts may not be sold on their own.

**Pending:** DX Brutalist (Fontshare) is the approved display font (design-system.md §2). It replaces
Archivo Black once its licence has been checked and stored here. The swap only changes
`fontFamily.display` in `src/theme/tokens.ts` and the font map in `src/theme/fonts.ts`.
