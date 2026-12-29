# 🎨 Pixel Art Creator

A modern, feature-rich pixel art editor built with vanilla JavaScript, HTML, and CSS. Create retro-style pixel art directly in your browser with an intuitive interface and powerful drawing tools.

[Open the editor](https://hsr88.github.io/pixel-art-creator/) · [Download the standalone editor](https://github.com/hsr88/pixel-art-creator/raw/refs/heads/main/pixel-art-creator.html)

## Getting started

Open `index.html` or download `pixel-art-creator.html` to work offline. Start with the editable landscape or choose **New** for a blank canvas.

- Drag with a mouse, pen or finger. Right-click or right-drag to erase without switching tools.
- Choose a 16, 32, 48 or 64 pixel square and a brush width from 1 to 4 pixels.
- Pick a color from a palette, enter a hex value or sample the canvas with the eyedropper.
- **Save** stores a copy in this browser. Open a saved drawing from **Gallery** on the same site and device. Clearing browser data removes local copies.
- **Export PNG** downloads an image without grid lines. Choose 1× for the original resolution or a larger scale for sharing.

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
| Shortcuts | ? |

Use Command in place of Ctrl on macOS.

## Development

Edit `index.html`, `style.css`, `drawing.js` (pixel operations), `landscape.js` (starter artwork) and `script.js` (editor controls). Run `python3 tools/build.py` to refresh the standalone file. Use `python3 tools/build.py --check` to check that it matches the source.

Serve the project with `python3 -m http.server --bind 127.0.0.1` and open [the drawing tests](http://127.0.0.1:8000/tests/strokes.html) to check both versions.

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
- Create animation frames support
- Add export to different formats (SVG, GIF)

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**hsr88**
- GitHub: [@hsr88](https://github.com/hsr88)

## 🙏 Acknowledgments

- Inspired by classic pixel art editors
- Built with ❤️ for the pixel art community

## 📊 Stats

![GitHub stars](https://img.shields.io/github/stars/hsr88/pixel-art-creator?style=social)
![GitHub forks](https://img.shields.io/github/forks/hsr88/pixel-art-creator?style=social)
