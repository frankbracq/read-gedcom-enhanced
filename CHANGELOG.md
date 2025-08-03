# Changelog

All notable changes to `read-gedcom-enhanced` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-08-03

### Added
- Initial release of read-gedcom-enhanced
- Automatic ANSI/UTF-8 encoding fixes for corrupted GEDCOM files
- Parse-gedcom compatibility mode for drop-in replacement
- Optimized GeneaFan cache format for direct individual processing
- Progress tracking support for large files
- Multi-level encoding corruption fixes (double and triple encoding)
- TypeScript-ready with full type support
- Comprehensive test suite with encoding validation
- Performance optimizations (10-25x faster than legacy parsers)
- Support for French, German, Spanish, Polish, Czech, and Nordic characters
- Robust error handling and graceful fallbacks

### Features
- **parseGedcom()** - Parse to parse-gedcom compatible format
- **parseGedcomToCache()** - Parse directly to optimized cache
- **parseGedcomWithProgress()** - Parse with progress tracking
- **fixEncoding()** - Standalone encoding fix utility
- **detectEncodingIssues()** - Automatic encoding issue detection

### Performance
- Average parsing time: ~0.2ms for small files
- Memory efficient with lazy loading
- Supports files with 40K+ individuals (streaming ready)

### Compatibility
- Node.js >= 18.0.0
- Browser compatible (ES modules)
- GEDCOM 5.5 and 5.5.1 support
- Multiple character encodings (UTF-8, ANSI, CP1252, ASCII)

### Testing
- 100% test coverage for encoding fixes
- Performance benchmarks included
- Real-world GEDCOM file validation
- Cross-platform compatibility verified