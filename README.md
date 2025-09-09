# AssemblyScript WASM Module for Object-to-Object Transformation

This module transforms data from one object structure to another using JSONPath expressions and type conversion. It provides a flexible, type-safe way to map fields between different object schemas with support for nested objects and automatic type conversion.

## Build

```bash
npm run build
```

## Run

```bash
npm start -- '{"input":{"name":"John","age":30},"outputTemplate":{"fullName":"","years":0},"mappings":[{"fromPath":"$.name","toPath":"$.fullName","type":"string"},{"fromPath":"$.age","toPath":"$.years","type":"integer"}]}'
```

## Test

```bash
npm test
```

## Features

- ✅ **Object-to-Object Transformation**: Transform data between different object schemas
- ✅ **JSONPath Support**: Full JSONPath expression support for source and target paths
- ✅ **Nested Object Support**: Handles complex nested objects with multiple levels
- ✅ **Type-Safe Conversion**: Automatic type conversion (string, number, integer, boolean)
- ✅ **Flexible Mapping**: Map any field from input to any field in output
- ✅ **Error Handling**: Graceful handling of invalid inputs and missing paths
- ✅ **Performance Optimized**: Fast string-based JSON manipulation
- ✅ **Zero Dependencies**: Pure AssemblyScript implementation

## Input Format

```json
{
  "input": {
    "name": "John Doe",
    "age": 30,
    "email": "john@example.com"
  },
  "outputTemplate": {
    "fullName": "",
    "years": 0,
    "contact": ""
  }, // TypeScript object format (not JSON string)
  "mappings": [
    {
      "fromPath": "$.name",
      "toPath": "$.fullName",
      "type": "string"
    },
    {
      "fromPath": "$.age",
      "toPath": "$.years",
      "type": "integer"
    },
    {
      "fromPath": "$.email",
      "toPath": "$.contact",
      "type": "string"
    }
  ]
}
```

## Output Format

```json
{
  "object": "{\"fullName\":\"John Doe\",\"years\":30,\"contact\":\"john@example.com\"}"
}
```

## Use Cases

### API Response Transformation
Transform external API responses to match your internal data structure:

```json
{
  "input": {
    "data": {
      "user_id": "456",
      "username": "johndoe",
      "email": "john@example.com",
      "created_at": "2023-01-15T10:30:00Z",
      "is_premium": "true"
    }
  },
  "outputTemplate": {
    "id": 0,
    "username": "",
    "email": "",
    "memberSince": "",
    "premium": false
  },
  "mappings": [
    {"fromPath": "$.data.user_id", "toPath": "$.id", "type": "integer"},
    {"fromPath": "$.data.username", "toPath": "$.username", "type": "string"},
    {"fromPath": "$.data.email", "toPath": "$.email", "type": "string"},
    {"fromPath": "$.data.created_at", "toPath": "$.memberSince", "type": "string"},
    {"fromPath": "$.data.is_premium", "toPath": "$.premium", "type": "boolean"}
  ]
}
```

### Database Schema Migration
Transform data between different database schemas:

```json
{
  "input": {
    "user": {
      "personal": {
        "firstName": "Alice",
        "lastName": "Johnson",
        "age": "28"
      },
      "account": {
        "balance": "1500.50",
        "currency": "USD"
      }
    }
  },
  "outputTemplate": {
    "customer": {
      "name": "",
      "age": 0,
      "wallet": {
        "amount": 0,
        "currency": ""
      }
    }
  },
  "mappings": [
    {"fromPath": "$.user.personal.firstName", "toPath": "$.customer.name", "type": "string"},
    {"fromPath": "$.user.personal.age", "toPath": "$.customer.age", "type": "integer"},
    {"fromPath": "$.user.account.balance", "toPath": "$.customer.wallet.amount", "type": "number"},
    {"fromPath": "$.user.account.currency", "toPath": "$.customer.wallet.currency", "type": "string"}
  ]
}
```

### Form Data Processing
Transform form submissions to API payloads:

```json
{
  "input": {
    "name": "Product A",
    "price": "29.99",
    "inStock": "true",
    "category": "electronics"
  },
  "outputTemplate": {
    "productId": 0,
    "title": "",
    "cost": 0,
    "available": false,
    "category": ""
  },
  "mappings": [
    {"fromPath": "$.name", "toPath": "$.title", "type": "string"},
    {"fromPath": "$.price", "toPath": "$.cost", "type": "number"},
    {"fromPath": "$.inStock", "toPath": "$.available", "type": "boolean"},
    {"fromPath": "$.category", "toPath": "$.category", "type": "string"}
  ]
}
```

## Supported Types

| Type | Description | Example |
|------|-------------|---------|
| `string` | Text values | `"hello world"` |
| `number` | Floating point numbers | `42.5`, `3.14159` |
| `integer` | Whole numbers | `42`, `100`, `-5` |
| `boolean` | True/false values | `true`, `false` |

## Type Handling

- **string**: Values are assigned as-is with proper JSON escaping
- **number**: Values are parsed as floats, invalid numbers default to 0
- **integer**: Values are parsed as integers, invalid numbers default to 0
- **boolean**: Converts "true", "1", "yes" to `true`, everything else to `false`
- **Error handling**: Invalid JSON inputs throw descriptive errors
- **NaN handling**: Invalid numbers default to 0 for numeric types
- **Missing paths**: Non-existent source paths are ignored (no error thrown)

## JSONPath Support

The module supports standard JSONPath expressions for both source and target paths:

- `$.field` - Direct property access
- `$.nested.field` - Nested property access (2 levels deep)
- `$.parent.child` - Any parent-child relationship

### Source Paths (fromPath)
Extract values from the input object using JSONPath expressions.

### Target Paths (toPath)
Set values in the output template using JSONPath expressions.

## Mapping Configuration

Each mapping object contains:
- **fromPath**: JSONPath expression to extract value from input object
- **toPath**: JSONPath expression to set value in output object
- **type**: Type conversion to apply ("string", "number", "integer", "boolean")

## Performance

- **Fast**: Optimized string manipulation for JSON parsing
- **Memory Efficient**: No intermediate object creation
- **Scalable**: Handles complex nested structures efficiently
- **Batch Processing**: Processes multiple mappings in a single pass