/**
 * GeneaFan adapter - converts read-gedcom to optimized GeneaFan cache format
 */

import { fixEncoding } from '../encoding.js';

export class GeneaFanAdapter {
    constructor(options = {}) {
        this.options = {
            fixEncoding: true,
            includeEvents: false,
            compressGenders: true,
            normalizePlaces: true,
            extractYears: true,
            includeTownKeys: true,
            ...options
        };
    }

    /**
     * Convert read-gedcom data to GeneaFan individualsCache format
     * @param {Object} readGedcomData - Data from read-gedcom
     * @returns {Map} Map of individual ID → individual object
     */
    convertToCache(readGedcomData) {
        const individualsObj = readGedcomData.getIndividualRecord();
        const individualsCache = new Map();

        for (let i = 0; i < individualsObj.length; i++) {
            const individual = individualsObj[i];
            const converted = this.convertIndividual(individual);
            if (converted) {
                individualsCache.set(converted.id, converted);
            }
        }

        return individualsCache;
    }

    /**
     * Convert a single individual to GeneaFan format
     * @param {Object} individual - read-gedcom individual record
     * @returns {Object|null} GeneaFan individual object
     */
    convertIndividual(individual) {
        if (!individual || individual.tag !== 'INDI') {
            return null;
        }

        const { name, surname } = this.extractName(individual);
        const gender = this.extractGender(individual);
        const birth = this.extractEvent(individual, 'BIRT');
        const death = this.extractEvent(individual, 'DEAT');

        // Create town keys set
        const townKeys = new Set();
        if (birth.placeKey) townKeys.add(birth.placeKey);
        if (death.placeKey) townKeys.add(death.placeKey);

        return {
            id: individual.pointer,
            name,
            surname,
            gender,
            
            // Birth information
            birthDate: birth.date,
            birthYear: birth.year,
            birthTownKey: birth.placeKey,
            
            // Death information  
            deathDate: death.date,
            deathYear: death.year,
            deathTownKey: death.placeKey,
            
            // Towns (Phase 8 GeneaFan compatibility)
            individualTowns: [...townKeys],
            
            // Events (placeholder for Phase 6 Cloud compression)
            individualEvents: this.options.includeEvents ? this.extractEvents(individual) : [],
            
            // Metadata
            _source: 'read-gedcom-enhanced',
            _version: '1.0.0'
        };
    }

    /**
     * Extract name information from individual
     * @param {Object} individual - Individual record
     * @returns {Object} {name, surname}
     */
    extractName(individual) {
        const nameRecord = individual.children?.find(child => child.tag === 'NAME');
        if (!nameRecord?.value) {
            return { name: '', surname: '' };
        }

        const nameValue = this.fixText(nameRecord.value);
        
        // Parse GEDCOM name format "Given Names/SURNAME/"
        const match = nameValue.match(/^([^/]*?)\/([^/]*)\/?$/);
        if (match) {
            return {
                name: match[1].trim(),
                surname: match[2].trim()
            };
        }

        // Fallback: try GIVN and SURN tags
        const givnRecord = nameRecord.children?.find(child => child.tag === 'GIVN');
        const surnRecord = nameRecord.children?.find(child => child.tag === 'SURN');
        
        return {
            name: givnRecord?.value ? this.fixText(givnRecord.value) : '',
            surname: surnRecord?.value ? this.fixText(surnRecord.value) : ''
        };
    }

    /**
     * Extract gender with optional compression
     * @param {Object} individual - Individual record
     * @returns {string} Gender code
     */
    extractGender(individual) {
        const sexRecord = individual.children?.find(child => child.tag === 'SEX');
        const rawGender = sexRecord?.value || 'U';
        
        if (this.options.compressGenders) {
            // Phase 14 GeneaFan compression
            return rawGender === 'M' ? 'M' : rawGender === 'F' ? 'F' : 'U';
        }
        
        return rawGender;
    }

    /**
     * Extract event information (birth, death, etc.)
     * @param {Object} individual - Individual record
     * @param {string} eventTag - Event tag (BIRT, DEAT, etc.)
     * @returns {Object} Event information
     */
    extractEvent(individual, eventTag) {
        const eventRecord = individual.children?.find(child => child.tag === eventTag);
        if (!eventRecord) {
            return { date: '', year: '', place: '', placeKey: '' };
        }

        const date = this.extractDate(eventRecord);
        const place = this.extractPlace(eventRecord);
        
        return {
            date: date.formatted,
            year: date.year,
            place: place.original,
            placeKey: place.key
        };
    }

    /**
     * Extract date information from event
     * @param {Object} event - Event record
     * @returns {Object} Date information
     */
    extractDate(event) {
        const dateRecord = event.children?.find(child => child.tag === 'DATE');
        if (!dateRecord?.value) {
            return { formatted: '', year: '' };
        }

        const dateValue = this.fixText(dateRecord.value);
        
        // Extract year (4 digits)
        const yearMatch = dateValue.match(/\b(\d{4})\b/);
        const year = yearMatch ? yearMatch[1] : '';
        
        return {
            formatted: dateValue,
            year
        };
    }

    /**
     * Extract place information from event
     * @param {Object} event - Event record  
     * @returns {Object} Place information
     */
    extractPlace(event) {
        const placeRecord = event.children?.find(child => child.tag === 'PLAC');
        if (!placeRecord?.value) {
            return { original: '', key: '' };
        }

        const place = this.fixText(placeRecord.value);
        const placeKey = this.options.normalizePlaces ? this.normalizePlace(place) : '';
        
        return {
            original: place,
            key: placeKey
        };
    }

    /**
     * Extract all events from individual (for Phase 6 Cloud compression)
     * @param {Object} individual - Individual record
     * @returns {Array} Array of events
     */
    extractEvents(individual) {
        const events = [];
        const eventTags = ['BIRT', 'DEAT', 'MARR', 'OCCU', 'RESI', 'BAPM', 'BURI'];
        
        for (const tag of eventTags) {
            const eventRecords = individual.children?.filter(child => child.tag === tag) || [];
            
            for (const eventRecord of eventRecords) {
                const date = this.extractDate(eventRecord);
                const place = this.extractPlace(eventRecord);
                
                if (date.formatted || place.original) {
                    events.push({
                        type: tag.toLowerCase(),
                        date: date.formatted,
                        year: date.year,
                        place: place.original,
                        placeKey: place.key
                    });
                }
            }
        }
        
        return events;
    }

    /**
     * Normalize place name to create consistent key
     * @param {string} place - Original place name
     * @returns {string} Normalized place key
     */
    normalizePlace(place) {
        if (!place) return '';
        
        return place
            .toLowerCase()
            .normalize('NFD')                    // Decompose accented characters
            .replace(/[\u0300-\u036f]/g, '')     // Remove accent marks
            .replace(/[^a-z0-9]/g, '')           // Keep only alphanumeric
            .substring(0, 50);                   // Limit length
    }

    /**
     * Fix text encoding if enabled
     * @param {string} text - Text to fix
     * @returns {string} Fixed text
     */
    fixText(text) {
        if (!this.options.fixEncoding || !text) {
            return text || '';
        }
        
        return fixEncoding(text, {
            extended: this.options.extendedEncoding,
            aggressive: this.options.aggressiveEncoding
        });
    }

    /**
     * Get cache statistics
     * @param {Map} individualsCache - Generated cache
     * @returns {Object} Statistics
     */
    getCacheStats(individualsCache) {
        if (!individualsCache.size) {
            return { empty: true };
        }

        const individuals = Array.from(individualsCache.values());
        
        const withBirth = individuals.filter(i => i.birthYear).length;
        const withDeath = individuals.filter(i => i.deathYear).length;
        const withPlaces = individuals.filter(i => i.individualTowns.length > 0).length;
        const males = individuals.filter(i => i.gender === 'M').length;
        const females = individuals.filter(i => i.gender === 'F').length;
        const unknown = individuals.length - males - females;
        
        // Calculate cache size
        const cacheSize = JSON.stringify(individuals).length;
        const cacheSizeKB = Math.round(cacheSize / 1024);
        const cacheSizeMB = (cacheSize / (1024 * 1024)).toFixed(2);
        
        return {
            totalIndividuals: individuals.length,
            withBirth,
            withDeath,
            withPlaces,
            gender: { males, females, unknown },
            completeness: {
                birth: Math.round(withBirth / individuals.length * 100),
                death: Math.round(withDeath / individuals.length * 100),
                places: Math.round(withPlaces / individuals.length * 100)
            },
            cacheSize: {
                bytes: cacheSize,
                kb: cacheSizeKB,
                mb: cacheSizeMB
            }
        };
    }
}