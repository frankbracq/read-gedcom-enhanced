/**
 * Standard adapter - converts read-gedcom to parse-gedcom compatible format
 */

import { fixEncoding } from '../encoding.js';

export class StandardAdapter {
    constructor(options = {}) {
        this.options = {
            fixEncoding: true,
            includeHeader: true,
            includeFamilies: true,
            includeNotes: false,
            includeSources: false,
            ...options
        };
    }

    /**
     * Convert read-gedcom data to parse-gedcom compatible format
     * @param {Object} readGedcomData - Data from read-gedcom
     * @returns {Array} Parse-gedcom compatible array
     */
    convert(readGedcomData) {
        const result = [];

        // Add header if requested
        if (this.options.includeHeader) {
            const headerRecord = {
                tag: 'HEAD',
                pointer: '',
                data: '',
                tree: this.convertHeader(readGedcomData.getHeader())
            };
            result.push(headerRecord);
        }

        // Convert individuals
        const individualsObj = readGedcomData.getIndividualRecord();
        for (let i = 0; i < individualsObj.length; i++) {
            const individual = individualsObj[i];
            const converted = this.convertRecord(individual);
            result.push(converted);
        }

        // Convert families if requested
        if (this.options.includeFamilies) {
            const familiesObj = readGedcomData.getFamilyRecord();
            for (let i = 0; i < familiesObj.length; i++) {
                const family = familiesObj[i];
                const converted = this.convertRecord(family);
                result.push(converted);
            }
        }

        // Convert notes if requested
        if (this.options.includeNotes) {
            try {
                const notesObj = readGedcomData.getNoteRecord();
                for (let i = 0; i < notesObj.length; i++) {
                    const note = notesObj[i];
                    const converted = this.convertRecord(note);
                    result.push(converted);
                }
            } catch (e) {
                // Notes might not exist in all files
            }
        }

        // Convert sources if requested
        if (this.options.includeSources) {
            try {
                const sourcesObj = readGedcomData.getSourceRecord();
                for (let i = 0; i < sourcesObj.length; i++) {
                    const source = sourcesObj[i];
                    const converted = this.convertRecord(source);
                    result.push(converted);
                }
            } catch (e) {
                // Sources might not exist in all files
            }
        }

        return result;
    }

    /**
     * Convert a single record
     * @param {Object} record - read-gedcom record
     * @returns {Object} parse-gedcom compatible record
     */
    convertRecord(record) {
        return {
            tag: record.tag,
            pointer: record.pointer || '',
            data: this.fixRecordData(record.value || ''),
            tree: this.convertChildren(record.children || [])
        };
    }

    /**
     * Convert child records recursively
     * @param {Array} children - Array of child records
     * @returns {Array} Converted children
     */
    convertChildren(children) {
        if (!children || !Array.isArray(children)) {
            return [];
        }

        return children.map(child => ({
            tag: child.tag,
            pointer: child.pointer || '',
            data: this.fixRecordData(child.value || ''),
            tree: this.convertChildren(child.children)
        }));
    }

    /**
     * Convert header record
     * @param {Object} header - read-gedcom header
     * @returns {Array} Header tree structure
     */
    convertHeader(header) {
        // Convert header toString() back to tree structure
        const headerText = header.toString();
        const lines = headerText.split('\n').filter(line => line.trim());
        
        const tree = [];
        const stack = [{ level: -1, tree: tree }];
        
        for (const line of lines) {
            const match = line.match(/^(\s*)(\w+)(\s+(.*))?$/);
            if (!match) continue;
            
            const level = Math.floor(match[1].length / 2);
            const tag = match[2];
            const data = this.fixRecordData(match[4] || '');
            
            // Find the correct parent level
            while (stack.length > 1 && stack[stack.length - 1].level >= level) {
                stack.pop();
            }
            
            const record = {
                tag,
                pointer: '',
                data,
                tree: []
            };
            
            stack[stack.length - 1].tree.push(record);
            stack.push({ level, tree: record.tree });
        }
        
        return tree;
    }

    /**
     * Fix encoding in record data
     * @param {string} data - Raw record data
     * @returns {string} Fixed data
     */
    fixRecordData(data) {
        if (!this.options.fixEncoding || !data) {
            return data;
        }
        
        return fixEncoding(data, {
            extended: this.options.extendedEncoding,
            aggressive: this.options.aggressiveEncoding
        });
    }

    /**
     * Get conversion statistics
     * @param {Object} readGedcomData - Original data
     * @param {Array} convertedData - Converted data
     * @returns {Object} Statistics
     */
    getStats(readGedcomData, convertedData) {
        const individuals = convertedData.filter(r => r.tag === 'INDI').length;
        const families = convertedData.filter(r => r.tag === 'FAM').length;
        const notes = convertedData.filter(r => r.tag === 'NOTE').length;
        const sources = convertedData.filter(r => r.tag === 'SOUR').length;
        
        return {
            totalRecords: convertedData.length,
            individuals,
            families,
            notes,
            sources,
            encoding: readGedcomData.getHeader().toString().includes('CHAR ANSI') ? 'ANSI' : 'UTF-8',
            hasEncodingFixes: this.options.fixEncoding
        };
    }
}