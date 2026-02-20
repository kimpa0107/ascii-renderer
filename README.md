# ASCII Renderer

A JavaScript library for rendering text and images using special ASCII characters.

## Features

- Render text as ASCII art with bitmap font or banner style
- Multiple character sets (simple, block, detailed, shaded, matrix)
- Image to ASCII conversion
- Configurable output dimensions
- Browser-based demo with interactive controls

## Installation

Include the library in your HTML:

```html
<script src="ascii-renderer.js"></script>
```

Or use as a Node.js module:

```javascript
const AsciiRenderer = require('./ascii-renderer.js');
```

## Usage

### Basic Example

```javascript
// Create a renderer instance
const renderer = new AsciiRenderer({
  width: 80,
  height: 24,
  font: 'simple' // 'simple', 'block', 'detailed', 'shaded', 'matrix'
});

// Render text
const asciiArt = renderer.renderText('Hello World!');
console.log(asciiArt);

// Render text with specific mode
const bitmapArt = renderer.renderText('HELLO', 'bitmap'); // 'bitmap' or 'banner'
console.log(bitmapArt);
```

### Image Conversion

```javascript
// In browser environment with canvas
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');

// Draw image on canvas
ctx.drawImage(imageElement, 0, 0, width, height);

// Get image data
const imageData = ctx.getImageData(0, 0, width, height);

// Convert to ASCII
const asciiArt = renderer.renderImage(imageData);
console.log(asciiArt);
```

## API

### Constructor

`new AsciiRenderer(options)`

Options:
- `charset`: Custom character set string (default: '@#%&*+=-:. ')
- `width`: Output width in characters (default: 80)
- `height`: Output height in characters (default: 24)
- `font`: Font style name (default: 'simple')

### Methods

- `renderText(text, mode='auto')`: Render text as ASCII art
  - `mode`: 'auto', 'bitmap', or 'banner'
- `renderImage(imageData)`: Convert ImageData to ASCII art
- `setCharset(charset)`: Change character set
- `setFont(font)`: Change font style
- `setDimensions(width, height)`: Change output dimensions

### Font Styles

- `simple`: '@#%&*+=-:. '
- `block`: '█▓▒░ '
- `detailed`: '╬╠╣║╗╝╚╔╩╦╣╠║█▓▒░ '
- `shaded`: '▓▒░ '
- `matrix`: '01'

## Demo

Open `index.html` in a browser to use the interactive demo. Features include:
- Text input with real-time rendering
- Font style selection
- Render mode selection (auto, bitmap, banner)
- Example buttons
- Image upload and conversion

## Bitmap Font

The bitmap font supports uppercase letters (A-Z), spaces, and basic punctuation (! ? . ,). In bitmap mode, text is automatically converted to uppercase.

## License

MIT