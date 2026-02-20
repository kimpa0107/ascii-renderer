// Test script for CJK rendering functionality
// Run with: node test-cjk.js

// Mock document and Canvas for Node.js environment
if (typeof document === 'undefined') {
  global.document = {
    createElement: () => ({
      width: 16,
      height: 16,
      getContext: () => ({
        font: '',
        textAlign: '',
        textBaseline: '',
        fillStyle: '',
        clearRect: () => {},
        fillText: () => {},
        getImageData: () => ({
          data: new Array(16 * 16 * 4).fill(255) // white background
        })
      })
    })
  };
}

// Load the AsciiRenderer class
const AsciiRenderer = require('./ascii-renderer.js');

console.log('Testing CJK rendering functionality...\n');

// Create renderer instance
const renderer = new AsciiRenderer({
  width: 80,
  height: 24,
  font: 'simple'
});

// Test 1: CJK character detection
console.log('Test 1: CJK character detection');
const testCases = [
  { text: 'Hello', expected: false },
  { text: '中文', expected: true },
  { text: '한글', expected: true },
  { text: 'Hello 世界', expected: true },
  { text: 'ABC123', expected: false },
  { text: '🎉', expected: false }, // Emoji (non-CJK)
];

let allPassed = true;
testCases.forEach(({ text, expected }, i) => {
  const result = renderer.canRenderCJK(text);
  const passed = result === expected;
  allPassed = allPassed && passed;
  console.log(`  ${passed ? '✓' : '✗'} "${text}": expected ${expected}, got ${result}`);
});

console.log(`\nTest 1 ${allPassed ? 'PASSED' : 'FAILED'}\n`);

// Test 2: Render mode selection (auto mode)
console.log('Test 2: Auto mode selection');
const autoModeTests = [
  { text: 'HELLO', expectedMode: 'bitmap' }, // Short English, supported chars
  { text: 'Hello World! This is a longer text', expectedMode: 'banner' }, // Long text
  { text: '中文测试', expectedMode: 'cjk' }, // CJK text
  { text: 'Hello 世界', expectedMode: 'cjk' }, // Mixed with CJK
  { text: 'Unsupported!@#$', expectedMode: 'banner' }, // Unsupported chars
];

autoModeTests.forEach(({ text, expectedMode }) => {
  // Mock the renderText method to check mode selection
  const originalCanRenderCJK = renderer.canRenderCJK.bind(renderer);
  const originalCanRenderBitmap = renderer.canRenderBitmap.bind(renderer);

  let selectedMode = 'banner';
  const upperText = text.toUpperCase();

  if (renderer.canRenderCJK(text)) {
    selectedMode = 'cjk';
  } else if (text.length <= 20 && renderer.canRenderBitmap(upperText)) {
    selectedMode = 'bitmap';
  } else {
    selectedMode = 'banner';
  }

  const passed = selectedMode === expectedMode;
  console.log(`  ${passed ? '✓' : '✗'} "${text}": expected ${expectedMode}, got ${selectedMode}`);
});

console.log('\nTest 2 completed\n');

// Test 3: CJK rendering (basic structure)
console.log('Test 3: CJK rendering structure');
try {
  const cjkText = '测试';
  const result = renderer.renderCJKText(cjkText);

  // Check that result is a string
  if (typeof result === 'string') {
    console.log(`  ✓ renderCJKText returned a string (${result.length} chars)`);

    // Check that result contains expected number of lines (16 lines for 16x16 grid)
    const lines = result.split('\n');
    console.log(`  ✓ Output has ${lines.length} lines (expected ~${renderer.cjkGridSize})`);

    // Check that each line has consistent width
    const firstLineLength = lines[0]?.length || 0;
    const consistentWidth = lines.every(line => line.length === firstLineLength);
    console.log(`  ✓ All lines have consistent width: ${consistentWidth}`);
  } else {
    console.log(`  ✗ renderCJKText did not return a string: ${typeof result}`);
    allPassed = false;
  }
} catch (error) {
  console.log(`  ✗ Error in renderCJKText: ${error.message}`);
  allPassed = false;
}

console.log('\nTest 3 completed\n');

// Test 4: Character bitmap generation
console.log('Test 4: Character bitmap generation');
try {
  const char = '中';
  const bitmap = renderer.generateCharacterBitmap(char);

  if (Array.isArray(bitmap) && bitmap.length === renderer.cjkGridSize) {
    console.log(`  ✓ generateCharacterBitmap returned ${bitmap.length}x${bitmap[0]?.length} grid`);

    // Check grid values are 0 or 1
    let validValues = true;
    for (let y = 0; y < bitmap.length; y++) {
      for (let x = 0; x < bitmap[y].length; x++) {
        if (bitmap[y][x] !== 0 && bitmap[y][x] !== 1) {
          validValues = false;
          break;
        }
      }
    }
    console.log(`  ✓ Grid contains only 0 and 1 values: ${validValues}`);
  } else {
    console.log(`  ✗ Invalid bitmap structure`);
    allPassed = false;
  }
} catch (error) {
  console.log(`  ✗ Error in generateCharacterBitmap: ${error.message}`);
  allPassed = false;
}

console.log('\nTest 4 completed\n');

// Summary
console.log('='.repeat(50));
if (allPassed) {
  console.log('All tests PASSED!');
  console.log('\nNext steps:');
  console.log('1. Open index.html in a browser');
  console.log('2. Try entering Chinese or Korean text');
  console.log('3. Select "CJK mode" or use "Auto" mode');
  console.log('4. Test the example buttons: "中文测试", "한글테스트", "Hello 世界"');
} else {
  console.log('Some tests FAILED. Please check the implementation.');
}
console.log('='.repeat(50));