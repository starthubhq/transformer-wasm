import * as transformer from './build/transformer.js';

// Test cases for object-to-object transformation
const testCases = [
  {
    name: "Simple field mapping",
    input: '{"input":{"name":"John Doe","age":30},"outputTemplate":{"fullName":"","years":0},"mappings":[{"fromPath":"$.name","toPath":"$.fullName","type":"string"},{"fromPath":"$.age","toPath":"$.years","type":"integer"}]}',
    expected: { object: { fullName: "John Doe", years: 30 } }
  },
  {
    name: "Nested object mapping",
    input: '{"input":{"user":{"firstName":"Jane","lastName":"Smith","age":25}},"outputTemplate":{"profile":{"name":"","age":0}},"mappings":[{"fromPath":"$.user.firstName","toPath":"$.profile.name","type":"string"},{"fromPath":"$.user.age","toPath":"$.profile.age","type":"integer"}]}',
    expected: { object: { profile: { name: "Jane", age: 25 } } }
  },
  {
    name: "Type conversion - string to number",
    input: '{"input":{"price":"99.99","quantity":"5"},"outputTemplate":{"cost":0,"items":0},"mappings":[{"fromPath":"$.price","toPath":"$.cost","type":"number"},{"fromPath":"$.quantity","toPath":"$.items","type":"integer"}]}',
    expected: { object: { cost: 99.99, items: 5 } }
  },
  {
    name: "Boolean conversion",
    input: '{"input":{"active":"true","verified":"false"},"outputTemplate":{"isActive":false,"isVerified":false},"mappings":[{"fromPath":"$.active","toPath":"$.isActive","type":"boolean"},{"fromPath":"$.verified","toPath":"$.isVerified","type":"boolean"}]}',
    expected: { object: { isActive: true, isVerified: false } }
  },
  {
    name: "Multiple mappings with different types",
    input: '{"input":{"id":"123","name":"Product A","price":"29.99","inStock":"true"},"outputTemplate":{"productId":0,"title":"","cost":0,"available":false},"mappings":[{"fromPath":"$.id","toPath":"$.productId","type":"integer"},{"fromPath":"$.name","toPath":"$.title","type":"string"},{"fromPath":"$.price","toPath":"$.cost","type":"number"},{"fromPath":"$.inStock","toPath":"$.available","type":"boolean"}]}',
    expected: { object: { productId: 123, title: "Product A", cost: 29.99, available: true } }
  },
  {
    name: "Complex nested transformation",
    input: '{"input":{"user":{"personal":{"firstName":"Alice","lastName":"Johnson","age":"28"},"account":{"balance":"1500.50","currency":"USD"}}},"outputTemplate":{"customer":{"name":"","age":0,"wallet":{"amount":0,"currency":""}}},"mappings":[{"fromPath":"$.user.personal.firstName","toPath":"$.customer.name","type":"string"},{"fromPath":"$.user.personal.age","toPath":"$.customer.age","type":"integer"},{"fromPath":"$.user.account.balance","toPath":"$.customer.wallet.amount","type":"number"},{"fromPath":"$.user.account.currency","toPath":"$.customer.wallet.currency","type":"string"}]}',
    expected: { object: { customer: { name: "Alice", age: 28, wallet: { amount: 1500.50, currency: "USD" } } } }
  },
  {
    name: "API response transformation",
    input: '{"input":{"data":{"user_id":"456","username":"johndoe","email":"john@example.com","created_at":"2023-01-15T10:30:00Z","is_premium":"true"}},"outputTemplate":{"id":0,"username":"","email":"","memberSince":"","premium":false},"mappings":[{"fromPath":"$.data.user_id","toPath":"$.id","type":"integer"},{"fromPath":"$.data.username","toPath":"$.username","type":"string"},{"fromPath":"$.data.email","toPath":"$.email","type":"string"},{"fromPath":"$.data.created_at","toPath":"$.memberSince","type":"string"},{"fromPath":"$.data.is_premium","toPath":"$.premium","type":"boolean"}]}',
    expected: { object: { id: 456, username: "johndoe", email: "john@example.com", memberSince: "2023-01-15T10:30:00Z", premium: true } }
  },
  {
    name: "Zero and empty values",
    input: '{"input":{"count":"0","name":"","active":"false"},"outputTemplate":{"quantity":0,"title":"","enabled":false},"mappings":[{"fromPath":"$.count","toPath":"$.quantity","type":"integer"},{"fromPath":"$.name","toPath":"$.title","type":"string"},{"fromPath":"$.active","toPath":"$.enabled","type":"boolean"}]}',
    expected: { object: { quantity: 0, title: "", enabled: false } }
  },
  {
    name: "Negative numbers",
    input: '{"input":{"temperature":"-5.5","score":"-100"},"outputTemplate":{"temp":0,"points":0},"mappings":[{"fromPath":"$.temperature","toPath":"$.temp","type":"number"},{"fromPath":"$.score","toPath":"$.points","type":"integer"}]}',
    expected: { object: { temp: -5.5, points: -100 } }
  },
  {
    name: "Special characters in strings",
    input: '{"input":{"message":"Hello, World! @#$%^&*()","code":"ABC-123_XYZ"},"outputTemplate":{"text":"","identifier":""},"mappings":[{"fromPath":"$.message","toPath":"$.text","type":"string"},{"fromPath":"$.code","toPath":"$.identifier","type":"string"}]}',
    expected: { object: { text: "Hello, World! @#$%^&*()", identifier: "ABC-123_XYZ" } }
  },
  {
    name: "Slideshow transformation - nested to flattened",
    input: '{"input":{"slideshow":{"author":"Yours Truly","date":"date of publication","slides":[{"title":"Wake up to WonderWidgets!","type":"all"},{"items":["Why <em>WonderWidgets</em> are great","Who <em>buys</em> WonderWidgets"],"title":"Overview","type":"all"}],"title":"Sample Slide Show"}},"outputTemplate":{"author":"","date":"","slides":[]},"mappings":[{"fromPath":"$.slideshow.author","toPath":"$.author","type":"string"},{"fromPath":"$.slideshow.date","toPath":"$.date","type":"string"},{"fromPath":"$.slideshow.slides","toPath":"$.slides","type":"string"}]}',
    expected: { 
      object: { 
        author: "Yours Truly", 
        date: "date of publication", 
        slides: [
          {
            title: "Wake up to WonderWidgets!",
            type: "all"
          },
          {
            items: [
              "Why <em>WonderWidgets</em> are great",
              "Who <em>buys</em> WonderWidgets"
            ],
            title: "Overview",
            type: "all"
          }
        ]
      } 
    }
  }
];

// Error test cases
const errorTestCases = [
  {
    name: "Invalid JSON input",
    input: '{"input":{"name":"John"},"outputTemplate":{"fullName":""},"mappings":[{"fromPath":"$.name","toPath":"$.fullName","type":"string"}]', // Missing closing brace
    shouldThrow: true
  },
  {
    name: "Non-existent source path",
    input: '{"input":{"name":"John"},"outputTemplate":{"fullName":"","age":0},"mappings":[{"fromPath":"$.nonexistent","toPath":"$.fullName","type":"string"},{"fromPath":"$.age","toPath":"$.age","type":"integer"}]}',
    expected: { object: { fullName: "", age: 0 } } // Should not change the object for non-existent paths
  },
  {
    name: "Invalid number format",
    input: '{"input":{"count":"notanumber","name":"John"},"outputTemplate":{"quantity":0,"title":""},"mappings":[{"fromPath":"$.count","toPath":"$.quantity","type":"number"},{"fromPath":"$.name","toPath":"$.title","type":"string"}]}',
    expected: { object: { quantity: 0, title: "John" } } // Should default to 0 for invalid numbers
  },
  {
    name: "Missing required fields",
    input: '{"input":{"name":"John"},"outputTemplate":{"fullName":""}}', // Missing mappings
    shouldThrow: true
  }
];

console.log('🧪 Testing Object Transformer WASM Module\n');
console.log('=' .repeat(60));

let passed = 0;
let failed = 0;

// Run normal test cases
console.log('\n📋 Running Normal Test Cases:');
console.log('-'.repeat(40));

for (const testCase of testCases) {
  console.log(`\nTest: ${testCase.name}`);
  
  try {
    const result = JSON.parse(transformer.run(testCase.input));
    const success = JSON.stringify(result) === JSON.stringify(testCase.expected);
    
    if (success) {
      console.log('✅ PASSED');
      passed++;
    } else {
      console.log('❌ FAILED');
      console.log('Expected:', JSON.stringify(testCase.expected, null, 2));
      console.log('Got:', JSON.stringify(result, null, 2));
      failed++;
    }
  } catch (error) {
    console.log('❌ ERROR:', error.message);
    failed++;
  }
}

// Run error test cases
console.log('\n\n🚨 Running Error Test Cases:');
console.log('-'.repeat(40));

for (const testCase of errorTestCases) {
  console.log(`\nTest: ${testCase.name}`);
  
  try {
    const result = JSON.parse(transformer.run(testCase.input));
    
    if (testCase.shouldThrow) {
      console.log('❌ FAILED - Should have thrown an error');
      failed++;
    } else {
      const success = JSON.stringify(result) === JSON.stringify(testCase.expected);
      if (success) {
        console.log('✅ PASSED');
        passed++;
      } else {
        console.log('❌ FAILED');
        console.log('Expected:', JSON.stringify(testCase.expected, null, 2));
        console.log('Got:', JSON.stringify(result, null, 2));
        failed++;
      }
    }
  } catch (error) {
    if (testCase.shouldThrow) {
      console.log('✅ PASSED - Correctly threw error:', error.message);
      passed++;
    } else {
      console.log('❌ UNEXPECTED ERROR:', error.message);
      failed++;
    }
  }
}

// Performance test
console.log('\n\n⚡ Running Performance Test:');
console.log('-'.repeat(40));

const performanceInput = '{"input":{"name":"John Doe","age":30,"email":"john@example.com"},"outputTemplate":{"fullName":"","years":0,"contact":""},"mappings":[{"fromPath":"$.name","toPath":"$.fullName","type":"string"},{"fromPath":"$.age","toPath":"$.years","type":"integer"},{"fromPath":"$.email","toPath":"$.contact","type":"string"}]}';
const iterations = 10000;

console.log(`Running ${iterations} iterations...`);

// Warm up
for (let i = 0; i < 100; i++) {
  transformer.run(performanceInput);
}

// Benchmark
console.time('Performance Test');
for (let i = 0; i < iterations; i++) {
  transformer.run(performanceInput);
}
console.timeEnd('Performance Test');

// Final results
console.log('\n' + '='.repeat(60));
console.log(`\n📊 Final Results:`);
console.log(`✅ Passed: ${passed}`);
console.log(`❌ Failed: ${failed}`);
console.log(`📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

if (failed === 0) {
  console.log('\n🎉 All tests passed! The WASM module is working perfectly!');
  process.exit(0);
} else {
  console.log('\n💥 Some tests failed! Please check the implementation.');
  process.exit(1);
}