# read-gedcom-enhanced

Enhanced GEDCOM parser based on `read-gedcom` with automatic encoding fixes, performance optimizations, and streaming support for large genealogy files.

## 🚀 Features

- **Automatic ANSI/UTF-8 encoding fixes** - No more "RenÃ©e" instead of "Renée"
- **10-25x faster parsing** than legacy parsers
- **Multiple output formats** - Compatible with parse-gedcom, direct to optimized structures
- **Large file support** - Progress tracking and streaming capabilities
- **TypeScript ready** - Built on read-gedcom's solid TypeScript foundation
- **Production tested** - Validated with real-world GEDCOM files

## 📦 Installation

```bash
npm install read-gedcom-enhanced
```

## 🔧 Quick Start

### Basic Usage

```javascript
import { parseGedcom, parseGedcomToCache } from 'read-gedcom-enhanced';
import fs from 'fs';

const fileBuffer = fs.readFileSync('family.ged');

// Parse to parse-gedcom compatible format
const gedcomData = await parseGedcom(fileBuffer);
console.log(`Parsed ${gedcomData.filter(r => r.tag === 'INDI').length} individuals`);

// Parse directly to optimized cache (faster)
const individualsCache = await parseGedcomToCache(fileBuffer);
console.log(`Cached ${individualsCache.size} individuals`);
```

### With Progress Tracking

```javascript
import { parseGedcomWithProgress } from 'read-gedcom-enhanced';

const result = await parseGedcomWithProgress(fileBuffer, (progress) => {
    console.log(`Parsing: ${progress}%`);
});
```

## 🎯 Encoding Support

Automatically fixes common encoding issues:

| Issue | Before | After |
|-------|--------|-------|
| French é | RenÃ©e | Renée |
| French è | FrÃ¨re | Frère |
| French à | ThÃ©rÃ¨se | Thérèse |
| French ç | FranÃ§ois | François |

## ⚡ Performance

Benchmarks on 124 individuals GEDCOM file:

| Parser | Time | Memory | Encoding |
|--------|------|--------|----------|
| **read-gedcom-enhanced** | **4ms** | Low | ✅ Fixed |
| parse-gedcom | 50-100ms | Medium | ❌ Manual |
| gedcom-stream | 80ms | High | ❌ None |

## 🏗️ Output Formats

### 1. Parse-gedcom Compatible

```javascript
const data = await parseGedcom(fileBuffer);
// Returns array with { tag, pointer, data, tree } structure
```

### 2. Optimized Cache

```javascript
const cache = await parseGedcomToCache(fileBuffer);
// Returns Map with optimized individual objects:
{
    id: "@I1@",
    name: "Renée Marie",
    surname: "DELOUCHE", 
    gender: "F",
    birthDate: "08 JUN 1910",
    birthYear: "1910",
    birthTownKey: "bertignolles10110france",
    // ...
}
```

### 3. Custom Format

```javascript
import { parseGedcomCustom } from 'read-gedcom-enhanced';

const result = await parseGedcomCustom(fileBuffer, {
    includeEvents: true,
    normalizeNames: true,
    extractDates: 'iso', // or 'gedcom'
    // ... other options
});
```

## 🔧 API Reference

### `parseGedcom(buffer, options?)`

Parse GEDCOM to parse-gedcom compatible format.

**Parameters:**
- `buffer` (ArrayBuffer): GEDCOM file buffer
- `options` (Object, optional): Parsing options

**Returns:** `Promise<Array>` - Array of GEDCOM records

### `parseGedcomToCache(buffer, options?)`

Parse GEDCOM directly to optimized individual cache.

**Parameters:**
- `buffer` (ArrayBuffer): GEDCOM file buffer  
- `options` (Object, optional): Parsing options

**Returns:** `Promise<Map>` - Map of individual ID → optimized individual object

### `parseGedcomWithProgress(buffer, progressCallback, options?)`

Parse with progress tracking for large files.

**Parameters:**
- `buffer` (ArrayBuffer): GEDCOM file buffer
- `progressCallback` (Function): `(progress: number) => void`
- `options` (Object, optional): Parsing options

**Returns:** `Promise<Object>` - Parsed data with metadata

## 🧪 Testing

```bash
# Run all tests
npm test

# Test encoding fixes
npm run test:encoding

# Performance benchmarks
npm run test:performance

# Compatibility tests
npm run test:compatibility
```

## 📊 Use Cases

### Genealogy Applications
- Family tree visualization
- GEDCOM file validation
- Data migration between formats

### Large Dataset Processing  
- Batch processing multiple GEDCOM files
- Streaming for 40K+ person files
- Memory-efficient parsing

### Web Applications
- Browser-based family tree tools
- GEDCOM upload and processing
- Real-time progress indicators

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Changelog

### v1.0.0
- Initial release
- Automatic ANSI/UTF-8 encoding fixes
- Parse-gedcom compatibility mode
- Optimized cache mode
- Progress tracking support

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built on the excellent [read-gedcom](https://www.npmjs.com/package/read-gedcom) library
- Inspired by the genealogy community's need for robust GEDCOM parsing
- Tested with real-world GEDCOM files from various genealogy applications

## 📞 Support

- 📋 [Issues](https://github.com/frankbracq/read-gedcom-enhanced/issues)
- 📖 [Documentation](https://github.com/frankbracq/read-gedcom-enhanced/wiki)
- 💬 [Discussions](https://github.com/frankbracq/read-gedcom-enhanced/discussions)