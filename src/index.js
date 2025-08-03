/**
 * read-gedcom-enhanced
 * Enhanced GEDCOM parser with automatic encoding fixes and performance optimizations
 */

import { readGedcom } from 'read-gedcom';
import { fixEncoding } from './encoding.js';
import { GeneaFanAdapter } from './adapters/geneafan.js';
import { StandardAdapter } from './adapters/standard.js';

/**
 * Parse GEDCOM to parse-gedcom compatible format
 * @param {ArrayBuffer} buffer - GEDCOM file buffer
 * @param {Object} options - Parsing options
 * @returns {Promise<Array>} Array of GEDCOM records
 */
export async function parseGedcom(buffer, options = {}) {
    try {
        const startTime = Date.now();
        
        // Parse with read-gedcom
        const readGedcomData = await readGedcom(buffer);
        
        // Convert to parse-gedcom format with encoding fixes
        const adapter = new StandardAdapter(options);
        const result = adapter.convert(readGedcomData);
        
        const parseTime = Date.now() - startTime;
        
        if (options.verbose) {
            const individuals = result.filter(r => r.tag === 'INDI').length;
            console.log(`✅ Parsed ${individuals} individuals in ${parseTime}ms`);
        }
        
        return result;
        
    } catch (error) {
        throw new Error(`GEDCOM parsing failed: ${error.message}`);
    }
}

/**
 * Parse GEDCOM directly to optimized individual cache
 * @param {ArrayBuffer} buffer - GEDCOM file buffer
 * @param {Object} options - Parsing options
 * @returns {Promise<Map>} Map of individual ID → individual object
 */
export async function parseGedcomToCache(buffer, options = {}) {
    try {
        const startTime = Date.now();
        
        // Parse with read-gedcom
        const readGedcomData = await readGedcom(buffer);
        
        // Convert to optimized cache
        const adapter = new GeneaFanAdapter(options);
        const individualsCache = adapter.convertToCache(readGedcomData);
        
        const parseTime = Date.now() - startTime;
        
        if (options.verbose) {
            const cacheSize = JSON.stringify([...individualsCache.values()]).length;
            const cacheSizeMB = (cacheSize / (1024 * 1024)).toFixed(2);
            console.log(`✅ Cached ${individualsCache.size} individuals in ${parseTime}ms (${cacheSizeMB} MB)`);
        }
        
        return individualsCache;
        
    } catch (error) {
        throw new Error(`GEDCOM cache parsing failed: ${error.message}`);
    }
}

/**
 * Parse GEDCOM with progress tracking for large files
 * @param {ArrayBuffer} buffer - GEDCOM file buffer
 * @param {Function} progressCallback - Progress callback (progress: 0-100)
 * @param {Object} options - Parsing options
 * @returns {Promise<Object>} Parsed data with metadata
 */
export async function parseGedcomWithProgress(buffer, progressCallback = null, options = {}) {
    try {
        const startTime = Date.now();
        
        // Simulate progress for now (real streaming implementation later)
        if (progressCallback) {
            progressCallback(10);
        }
        
        const readGedcomData = await readGedcom(buffer);
        
        if (progressCallback) {
            progressCallback(50);
        }
        
        const adapter = options.outputFormat === 'cache' 
            ? new GeneaFanAdapter(options)
            : new StandardAdapter(options);
            
        const result = options.outputFormat === 'cache'
            ? adapter.convertToCache(readGedcomData)
            : adapter.convert(readGedcomData);
            
        if (progressCallback) {
            progressCallback(100);
        }
        
        const parseTime = Date.now() - startTime;
        
        // Return with metadata
        const individuals = options.outputFormat === 'cache' 
            ? result.size 
            : result.filter(r => r.tag === 'INDI').length;
            
        return {
            data: result,
            metadata: {
                parseTime,
                individualsCount: individuals,
                encoding: readGedcomData.getHeader().toString().includes('CHAR ANSI') ? 'ANSI' : 'UTF-8',
                source: 'read-gedcom-enhanced'
            }
        };
        
    } catch (error) {
        throw new Error(`GEDCOM progressive parsing failed: ${error.message}`);
    }
}

/**
 * Parse GEDCOM with custom options
 * @param {ArrayBuffer} buffer - GEDCOM file buffer
 * @param {Object} options - Custom parsing options
 * @returns {Promise<Object>} Custom formatted data
 */
export async function parseGedcomCustom(buffer, options = {}) {
    const defaults = {
        includeEvents: false,
        normalizeNames: true,
        extractDates: 'gedcom', // 'gedcom' | 'iso' | 'object'
        includeFamilies: true,
        encoding: 'auto', // 'auto' | 'utf8' | 'ansi'
        verbose: false
    };
    
    const config = { ...defaults, ...options };
    
    // For now, delegate to existing methods
    if (config.outputFormat === 'cache') {
        return parseGedcomToCache(buffer, config);
    } else {
        return parseGedcom(buffer, config);
    }
}

/**
 * Get parser information and capabilities
 * @returns {Object} Parser info
 */
export function getParserInfo() {
    return {
        name: 'read-gedcom-enhanced',
        version: '1.0.0',
        basedOn: 'read-gedcom',
        features: [
            'Automatic ANSI/UTF-8 encoding fixes',
            'Parse-gedcom compatibility',
            'Optimized cache format',
            'Progress tracking',
            'Large file support'
        ],
        supportedEncodings: ['UTF-8', 'ANSI', 'CP1252', 'ASCII'],
        supportedFormats: ['GEDCOM 5.5', 'GEDCOM 5.5.1']
    };
}

// Re-export utilities
export { fixEncoding } from './encoding.js';
export { GeneaFanAdapter } from './adapters/geneafan.js';
export { StandardAdapter } from './adapters/standard.js';