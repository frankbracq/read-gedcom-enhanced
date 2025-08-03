/**
 * Basic usage examples for read-gedcom-enhanced
 */

import { 
    parseGedcom, 
    parseGedcomToCache, 
    parseGedcomWithProgress,
    getParserInfo 
} from '../src/index.js';
import { fixEncoding, detectEncodingIssues } from '../src/encoding.js';

console.log('📚 read-gedcom-enhanced - Basic Usage Examples\n');

// Example GEDCOM data with encoding issues
const exampleGedcom = `0 HEAD
1 SOUR EXAMPLE
1 CHAR ANSI
0 @I1@ INDI
1 NAME RenÃ©e Marie/DELOUCHE/
2 GIVN RenÃ©e Marie
2 SURN DELOUCHE
1 SEX F
1 BIRT
2 DATE 08 JUN 1910
2 PLAC Bertignolles, 10110, France
1 DEAT
2 DATE 15 JUL 1956
2 PLAC Bertignolles, 10110, France
0 @I2@ INDI
1 NAME FranÃ§ois/MARTIN/
2 GIVN FranÃ§ois
2 SURN MARTIN  
1 SEX M
1 BIRT
2 DATE 15 MAR 1875
2 PLAC Paris, France
0 TRLR`;

const gedcomBuffer = Buffer.from(exampleGedcom);

// Example 1: Get parser information
console.log('📋 Example 1: Parser Information');
const info = getParserInfo();
console.log(`Parser: ${info.name} v${info.version}`);
console.log(`Based on: ${info.basedOn}`);
console.log(`Features: ${info.features.join(', ')}`);
console.log();

// Example 2: Test encoding detection and fixes
console.log('🔤 Example 2: Encoding Detection & Fixes');
const testText = 'RenÃ©e Marie FranÃ§ois ThÃ©rÃ¨se';
console.log(`Original text: "${testText}"`);

const detection = detectEncodingIssues(testText);
console.log(`Has issues: ${detection.hasIssues}`);
console.log(`Confidence: ${detection.confidence}%`);
console.log(`Issues found: ${detection.issues.length}`);

const fixedText = fixEncoding(testText);
console.log(`Fixed text: "${fixedText}"`);
console.log();

// Example 3: Parse to parse-gedcom compatible format
console.log('📜 Example 3: Parse-gedcom Compatible Format');
try {
    const gedcomData = await parseGedcom(gedcomBuffer, { 
        verbose: true,
        fixEncoding: true 
    });
    
    console.log(`Total records: ${gedcomData.length}`);
    
    const individuals = gedcomData.filter(record => record.tag === 'INDI');
    console.log(`Individuals found: ${individuals.length}`);
    
    // Show first individual
    if (individuals.length > 0) {
        const first = individuals[0];
        console.log('\nFirst individual:');
        console.log(`  ID: ${first.pointer}`);
        
        const nameRecord = first.tree.find(child => child.tag === 'NAME');
        if (nameRecord) {
            console.log(`  Name: ${nameRecord.data}`);
        }
        
        const sexRecord = first.tree.find(child => child.tag === 'SEX');
        if (sexRecord) {
            console.log(`  Gender: ${sexRecord.data}`);
        }
    }
} catch (error) {
    console.error('Parse error:', error.message);
}
console.log();

// Example 4: Parse to optimized cache format
console.log('💾 Example 4: Optimized Cache Format');
try {
    const individualsCache = await parseGedcomToCache(gedcomBuffer, {
        verbose: true,
        fixEncoding: true,
        compressGenders: true,
        normalizePlaces: true
    });
    
    console.log(`Individuals in cache: ${individualsCache.size}`);
    
    // Show all individuals
    individualsCache.forEach((individual, id) => {
        console.log(`\n${individual.name} ${individual.surname} (${id}):`);
        console.log(`  Gender: ${individual.gender}`);
        console.log(`  Born: ${individual.birthDate} (${individual.birthYear})`);
        console.log(`  Died: ${individual.deathDate} (${individual.deathYear})`);
        console.log(`  Places: ${individual.individualTowns.join(', ')}`);
    });
} catch (error) {
    console.error('Cache parse error:', error.message);
}
console.log();

// Example 5: Parse with progress tracking
console.log('📊 Example 5: Progress Tracking');
try {
    let lastProgress = -1;
    
    const result = await parseGedcomWithProgress(
        gedcomBuffer,
        (progress) => {
            if (progress !== lastProgress) {
                console.log(`Progress: ${progress}%`);
                lastProgress = progress;
            }
        },
        {
            outputFormat: 'cache',
            verbose: false
        }
    );
    
    console.log('\nParsing completed!');
    console.log(`Parse time: ${result.metadata.parseTime}ms`);
    console.log(`Individuals: ${result.metadata.individualsCount}`);
    console.log(`Encoding: ${result.metadata.encoding}`);
    console.log(`Source: ${result.metadata.source}`);
} catch (error) {
    console.error('Progress parse error:', error.message);
}
console.log();

// Example 6: Error handling
console.log('⚠️  Example 6: Error Handling');
try {
    // Try to parse invalid data
    const invalidBuffer = Buffer.from('This is not GEDCOM data');
    await parseGedcom(invalidBuffer);
} catch (error) {
    console.log(`✅ Error properly caught: ${error.message}`);
}
console.log();

// Example 7: Performance comparison
console.log('⚡ Example 7: Performance Test');
const iterations = 5;
const times = [];

for (let i = 0; i < iterations; i++) {
    const start = Date.now();
    await parseGedcomToCache(gedcomBuffer, { verbose: false });
    const time = Date.now() - start;
    times.push(time);
}

const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
console.log(`Average parse time over ${iterations} runs: ${avgTime.toFixed(1)}ms`);
console.log(`Performance rating: ${avgTime < 10 ? 'Excellent' : avgTime < 50 ? 'Very Good' : avgTime < 100 ? 'Good' : 'Acceptable'}`);

console.log('\n🎉 Examples completed successfully!');
console.log('\n📖 For more advanced usage, check the documentation at:');
console.log('   https://github.com/frankbracq/read-gedcom-enhanced');