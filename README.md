# ASCII Renderer

A TypeScript library for rendering text and images using special ASCII characters.

## Features

- Render text as ASCII art with bitmap font or banner style
- Multiple character sets (simple, block, detailed, shaded, matrix)
- Image to ASCII conversion
- Configurable output dimensions
- Browser-based demo with interactive controls
- Full TypeScript support with strict type checking

## Installation

### Development

```bash
npm install
```

### Usage in Browser

Include the built files or use with a bundler:

```html
<script type="module" src="js/app.ts"></script>
```

## Development Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Run TypeScript type checking
npm run type-check

# Run ESLint
npm run lint

# Fix ESLint errors automatically
npm run lint:fix

# Format code with Prettier
npm run format

# Check code formatting
npm run format:check

# Preview production build
npm run preview
```

## Usage

### Basic Example

```typescript
import { AsciiRenderer } from './ascii-renderer.js';
import { CONFIG } from './config.js';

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

```typescript
import { AsciiRenderer } from './ascii-renderer.js';

const renderer = new AsciiRenderer();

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
- `cjkGridSize`: Grid size for CJK rendering (default: 32)
- `cjkFontSize`: Font size for CJK rendering (default: 48)
- `cjkRenderQuality`: Quality level for CJK rendering (default: 'high')

### Methods

- `renderText(text, mode='auto')`: Render text as ASCII art
  - `mode`: 'auto', 'bitmap', 'cjk', or 'banner'
- `renderImage(imageData, options)`: Convert ImageData to ASCII art
- `setFont(font)`: Change font style
- `setDimensions(width, height)`: Change output dimensions
- `setCJKConfig(config)`: Configure CJK rendering options

### Font Styles

- `simple`: '@#%&*+=-:. '
- `block`: '█▓▒░ '
- `detailed`: '╬╠╣║╗╝╚╔╩╦╣╠║█▓▒░ '
- `shaded`: '▓▒░ '
- `matrix`: '01'

### Render Modes

- `auto`: Automatically detect best rendering mode
- `bitmap`: Use bitmap font for short text (A-Z, 0-9, basic punctuation)
- `cjk`: Render CJK (Chinese, Japanese, Korean) characters
- `banner`: Simple banner style for any text

## Demo

Open `index.html` in a browser to use the interactive demo. Features include:
- Text input with real-time rendering
- Font style selection
- Render mode selection (auto, bitmap, cjk, banner)
- CJK quality settings
- Example buttons
- Image upload and conversion
- Multi-language support (English, 中文，日本語，한국어)

## Bitmap Font

The bitmap font supports:
- Uppercase letters (A-Z)
- Numbers (0-9)
- Spaces and basic punctuation (! ? . ,)

In bitmap mode, text is automatically converted to uppercase.

## Project Structure

```
text-rendering-js/
├── js/
│   ├── app.ts              # Main application
│   ├── ascii-renderer.ts   # Core ASCII renderer
│   ├── bitmap-font.ts      # Bitmap font data
│   ├── config.ts           # Configuration and types
│   ├── dropdown.ts         # Custom dropdown component
│   ├── image-handler.ts    # Image loading and conversion
│   ├── ui.ts               # UI managers
│   ├── utils.ts            # Utility functions
│   └── i18n/
│       └── index.ts        # Internationalization
├── css/
│   └── dropdown.css        # Dropdown styles
├── index.html              # Demo page
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── eslint.config.js        # ESLint configuration
└── .prettierrc             # Prettier configuration
```

## Code Quality

This project uses:
- **TypeScript** with strict mode for type safety
- **ESLint** with `@typescript-eslint` for linting
- **Prettier** for code formatting

Run `npm run lint` and `npm run format` to ensure code quality.

## License

MIT
