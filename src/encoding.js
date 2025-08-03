/**
 * Encoding utilities for fixing ANSI/UTF-8 issues in GEDCOM files
 */

/**
 * Common encoding fixes for ANSI/CP1252 → UTF-8 conversion issues
 */
export const ENCODING_FIXES = {
    // Multi-level encoding corruption (read-gedcom specific)
    'RenÃƒÂ©e': 'Renée',          // Triple encoded é
    'FranÃƒÂ§ois': 'François',    // Triple encoded ç
    'ThÃƒÂ©rÃƒÂ¨se': 'Thérèse',  // Triple encoded é and è
    
    // Double encoding corruption  
    'Ã©': 'é',  // 195,169 → 233 (e acute)
    'Ã¨': 'è',  // 195,168 → 232 (e grave) 
    'Ã ': 'à',  // 195,160 → 224 (a grave)
    'Ã¢': 'â',  // 195,162 → 226 (a circumflex)
    'Ã´': 'ô',  // 195,180 → 244 (o circumflex)
    'Ã®': 'î',  // 195,174 → 238 (i circumflex)
    'Ã¹': 'ù',  // 195,185 → 249 (u grave)
    'Ã»': 'û',  // 195,187 → 251 (u circumflex)
    
    // Triple encoding patterns (most common)
    'ÃƒÂ©': 'é',  // Triple encoded é
    'ÃƒÂ¨': 'è',  // Triple encoded è
    'ÃƒÂ ': 'à',  // Triple encoded à
    'ÃƒÂ¢': 'â',  // Triple encoded â
    'ÃƒÂ´': 'ô',  // Triple encoded ô
    'ÃƒÂ®': 'î',  // Triple encoded î
    'ÃƒÂ¹': 'ù',  // Triple encoded ù
    'ÃƒÂ»': 'û',  // Triple encoded û
    'ÃƒÂ§': 'ç',  // Triple encoded ç
    
    // French vowels uppercase
    'Ã‰': 'É',  // 195,137 → 201 (E acute)
    'Ãˆ': 'È',  // 195,136 → 200 (E grave)
    'Ã€': 'À',  // 195,128 → 192 (A grave)
    'Ã‚': 'Â',  // 195,130 → 194 (A circumflex)
    'Ã"': 'Ô',  // 195,148 → 212 (O circumflex)
    'Ã®': 'Î',  // 195,142 → 206 (I circumflex)
    'Ã™': 'Ù',  // 195,153 → 217 (U grave)
    'Ã›': 'Û',  // 195,155 → 219 (U circumflex)
    
    // Special consonants
    'Ã§': 'ç',  // 195,167 → 231 (c cedilla)
    'Ã‡': 'Ç',  // 195,135 → 199 (C cedilla)
    
    // German/European characters
    'Ã¤': 'ä',  // a umlaut
    'Ã¶': 'ö',  // o umlaut  
    'Ã¼': 'ü',  // u umlaut
    'Ã„': 'Ä',  // A umlaut
    'Ã–': 'Ö',  // O umlaut
    'Ãœ': 'Ü',  // U umlaut
    'ÃŸ': 'ß',  // German sharp s
    
    // Spanish characters
    'Ã±': 'ñ',  // n tilde
    'Ã\u0091': 'Ñ',  // N tilde
    
    // Special punctuation (common in Word exports)
    'â€™': "'",  // right single quotation mark
    'â€œ': '"',  // left double quotation mark
    'â€': '"',   // right double quotation mark
    'â€"': '–',  // en dash
    'â€"': '—',  // em dash
    'â€¦': '…',  // horizontal ellipsis
    
    // Currency and symbols
    'â‚¬': '€',  // Euro symbol
    'Â£': '£',   // Pound symbol
    'Â©': '©',   // Copyright symbol
    'Â®': '®',   // Registered trademark
    'Â°': '°',   // Degree symbol
};

/**
 * Extended encoding fixes for less common cases
 */
export const EXTENDED_ENCODING_FIXES = {
    // Polish characters
    'Ä…': 'ą', 'Ä„': 'Ą',
    'Ä‡': 'ć', 'Ä†': 'Ć',
    'Ä™': 'ę', 'Ä˜': 'Ę',
    'Ł': 'ł', 'Å': 'Ł',
    'Å„': 'ń', 'Åƒ': 'Ń',
    'Ãš': 'ó', 'Ó': 'Ó',
    'Å›': 'ś', 'Åš': 'Ś',
    'Åº': 'ź', 'Å¹': 'Ź',
    'Å¼': 'ż', 'Å»': 'Ż',
    
    // Czech characters
    'Äˆ': 'č', 'ÄŒ': 'Č',
    'Ä›': 'ě', 'Äš': 'Ě',
    'Å™': 'ř', 'Å˜': 'Ř',
    'Å¡': 'š', 'Å ': 'Š',
    'Å¾': 'ž', 'Å½': 'Ž',
    
    // Nordic characters  
    'Ã¥': 'å', 'Ã…': 'Å',
    'Ã¦': 'æ', 'Ã†': 'Æ',
    'Ã¸': 'ø', 'Ã˜': 'Ø',
};

/**
 * Fix encoding issues in a text string
 * @param {string} text - Text to fix
 * @param {Object} options - Fix options
 * @returns {string} Fixed text
 */
export function fixEncoding(text, options = {}) {
    if (!text || typeof text !== 'string') {
        return text;
    }
    
    const { 
        extended = false,
        aggressive = false,
        preserveOriginal = false 
    } = options;
    
    let fixed = text;
    
    // Apply basic fixes
    for (const [corrupted, correct] of Object.entries(ENCODING_FIXES)) {
        fixed = fixed.replace(new RegExp(escapeRegex(corrupted), 'g'), correct);
    }
    
    // Apply extended fixes if requested
    if (extended) {
        for (const [corrupted, correct] of Object.entries(EXTENDED_ENCODING_FIXES)) {
            fixed = fixed.replace(new RegExp(escapeRegex(corrupted), 'g'), correct);
        }
    }
    
    // Aggressive mode: try to fix other common patterns
    if (aggressive) {
        // Fix remaining Ã combinations that might be missed
        fixed = fixed.replace(/Ã([\u0080-\u00FF])/g, (match, char) => {
            const code = char.charCodeAt(0);
            // Convert from CP1252 extended range  
            if (code >= 128 && code <= 255) {
                return String.fromCharCode(code);
            }
            return match;
        });
    }
    
    return fixed;
}

/**
 * Escape special regex characters
 * @param {string} string - String to escape
 * @returns {string} Escaped string
 */
function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Detect if text likely has encoding issues
 * @param {string} text - Text to analyze
 * @returns {Object} Detection results
 */
export function detectEncodingIssues(text) {
    if (!text || typeof text !== 'string') {
        return { hasIssues: false, confidence: 0, issues: [] };
    }
    
    const issues = [];
    let score = 0;
    
    // Check for common corrupted patterns
    for (const corrupted of Object.keys(ENCODING_FIXES)) {
        if (text.includes(corrupted)) {
            issues.push(`Found "${corrupted}"`);
            score += 10;
        }
    }
    
    // Check for suspicious byte sequences
    const suspiciousPatterns = [
        /Ã[\u0080-\u00FF]/g,  // Ã followed by extended ASCII
        /â€/g,                // Smart quote corruption
        /Â[£©®°]/g            // Currency/symbol corruption
    ];
    
    for (const pattern of suspiciousPatterns) {
        const matches = text.match(pattern);
        if (matches) {
            issues.push(`Found ${matches.length} instances of pattern ${pattern.source}`);
            score += matches.length * 5;
        }
    }
    
    const confidence = Math.min(score / 10, 100);
    
    return {
        hasIssues: issues.length > 0,
        confidence,
        issues,
        recommendedAction: confidence > 70 ? 'fix' : confidence > 30 ? 'review' : 'none'
    };
}

/**
 * Fix encoding recursively in an object structure
 * @param {any} obj - Object to fix
 * @param {Object} options - Fix options
 * @returns {any} Fixed object
 */
export function fixObjectEncoding(obj, options = {}) {
    if (!obj) return obj;
    
    if (typeof obj === 'string') {
        return fixEncoding(obj, options);
    }
    
    if (Array.isArray(obj)) {
        return obj.map(item => fixObjectEncoding(item, options));
    }
    
    if (typeof obj === 'object') {
        const fixed = {};
        for (const [key, value] of Object.entries(obj)) {
            fixed[key] = fixObjectEncoding(value, options);
        }
        return fixed;
    }
    
    return obj;
}

/**
 * Get statistics about encoding fixes applied
 * @param {string} originalText - Original text
 * @param {string} fixedText - Fixed text
 * @returns {Object} Fix statistics
 */
export function getFixStatistics(originalText, fixedText) {
    const fixes = [];
    let totalFixes = 0;
    
    for (const [corrupted, correct] of Object.entries(ENCODING_FIXES)) {
        const originalCount = (originalText.match(new RegExp(escapeRegex(corrupted), 'g')) || []).length;
        const fixedCount = (fixedText.match(new RegExp(escapeRegex(corrupted), 'g')) || []).length;
        const applied = originalCount - fixedCount;
        
        if (applied > 0) {
            fixes.push({
                from: corrupted,
                to: correct,
                count: applied
            });
            totalFixes += applied;
        }
    }
    
    return {
        totalFixes,
        fixes,
        originalLength: originalText.length,
        fixedLength: fixedText.length,
        changeRatio: totalFixes / originalText.length
    };
}