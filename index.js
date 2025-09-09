import * as transformer from './build/transformer.js';

// Get the JSON input from command line arguments
const inputJson = process.argv[2];

if (!inputJson) {
  console.error('Usage: npm start -- \'{"input": {...}, "outputTemplate": {...}, "mappings": [...]}\'');
  console.error('Note: outputTemplate should be a TypeScript object, not a JSON string');
  process.exit(1);
}

try {
  const result = JSON.parse(transformer.run(inputJson));
  console.log('result:', result);
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}
