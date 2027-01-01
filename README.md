# 🎨 Pixel Art Creator

Draw with adjustable opacity and erase pixels to transparency. Build a loop on the timeline, then export a sprite sheet or animated PNG.

**[Open the editor](https://hsr88.github.io/pixel-art-creator/)** · [Download the standalone editor](./pixel-art-creator.html?raw=true) · [X · @hsrvibe](https://x.com/hsrvibe)

[![Pixel Art Creator — Jelly Jump, frame 5 of 12](docs/editor.png)](https://hsr88.github.io/pixel-art-creator/)

## Getting started

Open `index.html` or download `pixel-art-creator.html` to work offline. Start with the landscape, choose **New** for a transparent or white canvas, or click **Try animation** to edit the 12-frame Jelly Jump example.

- Drag with a mouse, pen or finger. Right-click or right-drag to erase without switching tools.
- Choose a square canvas with sides of 16, 32, 48 or 64 pixels and a brush width of 1 to 4 pixels.
- Adjust **Opacity** or enter a hex color such as `#FF000080` for semi-transparent red. The eyedropper samples opacity too. Erasing clears pixels, including on a white canvas.
- **Save** keeps the frames and playback speed in your browser. **Gallery** also opens older drawings as single frames. Export a JSON project before switching browsers or clearing site data.

## Animate a sprite

1. Draw a frame. Use **Duplicate** to edit a copy or **+** on the timeline to add a blank frame. Each project can hold up to 64 frames.
2. Turn on **Onion skin** to see the previous frame behind your drawing. Use the arrows to reorder frames. You can undo frame edits and deletions.
3. Choose 1–60 FPS and press **Space** to play or pause. Click a thumbnail to edit that frame.

## Export

- **Current frame** saves a PNG. Choose 1× for the original resolution or scale up with crisp edges.
- **Sprite sheet** places frames left to right, then top to bottom. Choose the number of columns and check the dimensions in the preview. Unused cells stay transparent.
- **Animation** exports a looping animated PNG (APNG) with transparency. Requires at least two frames and a browser with `CompressionStream`.
- **Editable project** saves a JSON file with all frames and the playback speed. Use **Gallery → Open project file** to resume editing.

The checkerboard, grid and onion skin never appear in exported images.

### Jelly Jump

| Animation · APNG · 12 FPS | Sprite sheet · PNG · 4 × 3 |
| :---: | :---: |
| [![Jelly Jump animation](docs/jelly-jump.png)](docs/jelly-jump.png?raw=true) | [![Jelly Jump sprite sheet](docs/jelly-jump-sheet.png)](docs/jelly-jump-sheet.png?raw=true) |

## Shortcuts

| Tool | Key |
| --- | --- |
| Pencil, eraser, fill, eyedropper | B, E, F, I |
| Line, rectangle, circle | L, R, C |
| Pan | H |
| Zoom in, zoom out, fit | +, -, 0 |
| Toggle grid | G |
| Undo, redo | Ctrl+Z, Ctrl+Shift+Z |
| Save to gallery | Ctrl+S |
| Add / duplicate frame | N / D |
| Previous / next frame | , / . |
| Play / pause | Space |
| Onion skin | O |
| Shortcuts | ? |

Use Command in place of Ctrl on macOS.

## Development

Built with vanilla JavaScript, HTML, and CSS.

Edit `index.html`, `style.css`, `drawing.js` (pixel operations), `landscape.js` (examples), `animation.js` (timeline), `export.js` (file formats) and `script.js` (editor controls). Run `python3 tools/build.py` to refresh the standalone file. Use `python3 tools/build.py --check` to check that it matches the source.

Serve the project with `python3 -m http.server --bind 127.0.0.1` and open [the drawing, animation and export tests](http://127.0.0.1:8000/tests/strokes.html) to check both versions.

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Ideas for Contributions
- Implement layers system
- Add more drawing tools (spray, gradient)
- Add export to different formats (SVG, GIF)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

[GitHub · @hsr88](https://github.com/hsr88) · [X · @hsrvibe](https://x.com/hsrvibe)

## 🙏 Acknowledgments

- Inspired by classic pixel art editors
- Built with ❤️ for the pixel art community

## 📊 Stats

![GitHub stars](https://img.shields.io/github/stars/hsr88/pixel-art-creator?style=social)
![GitHub forks](https://img.shields.io/github/forks/hsr88/pixel-art-creator?style=social)
