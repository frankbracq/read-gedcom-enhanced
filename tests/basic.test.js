/**
 * Basic functionality tests for read-gedcom-enhanced
 */

import { parseGedcom, parseGedcomToCache, getParserInfo } from '../src/index.js';
import { fixEncoding, detectEncodingIssues } from '../src/encoding.js';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Mock GEDCOM data for testing
const mockGedcomBuffer = Buffer.from(`0 HEAD
1 SOUR TEST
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
0 TRLR
`);

console.log('🧪 Running basic tests...\n');

// Test 1: Parser info
console.log('📋 Test 1: Parser info');
try {
    const info = getParserInfo();
    console.log(`✅ Parser: ${info.name} v${info.version}`);
    console.log(`✅ Features: ${info.features.length} features`);
    console.log(`✅ Encodings: ${info.supportedEncodings.join(', ')}`);
} catch (error) {
    console.error('❌ Parser info failed:', error.message);
}

// Test 2: Encoding fixes
console.log('\n🔤 Test 2: Encoding fixes');
try {
    const testText = 'RenÃ©e Marie FranÃ§ois ThÃ©rÃ¨se';
    const fixed = fixEncoding(testText);
    const expected = 'Renée Marie François Thérèse';
    
    console.log(`Original: "${testText}"`);
    console.log(`Fixed: "${fixed}"`);
    console.log(`✅ Encoding fix: ${fixed === expected ? 'PASS' : 'FAIL'}`);
    
    const detection = detectEncodingIssues(testText);
    console.log(`✅ Detection: ${detection.hasIssues ? 'Issues found' : 'No issues'} (${detection.confidence}% confidence)`);
} catch (error) {
    console.error('❌ Encoding test failed:', error.message);
}

// Test 3: Parse to parse-gedcom format
console.log('\n📜 Test 3: Parse to parse-gedcom format');
try {
    const result = await parseGedcom(mockGedcomBuffer, { verbose: false });
    const individuals = result.filter(r => r.tag === 'INDI');
    
    console.log(`✅ Total records: ${result.length}`);
    console.log(`✅ Individuals: ${individuals.length}`);
    
    if (individuals.length > 0) {
        const nameRecord = individuals[0].tree?.find(child => child.tag === 'NAME');
        const nameFixed = nameRecord?.data?.includes('Renée');
        console.log(`✅ Name encoding: ${nameFixed ? 'FIXED' : 'ISSUE'} - "${nameRecord?.data}"`);
    }
} catch (error) {
    console.error('❌ Parse-gedcom format test failed:', error.message);
}

// Test 4: Parse to cache format
console.log('\n💾 Test 4: Parse to cache format');
try {
    const cache = await parseGedcomToCache(mockGedcomBuffer, { verbose: false });
    
    console.log(`✅ Cache size: ${cache.size} individuals`);
    
    if (cache.size > 0) {
        const firstIndividual = Array.from(cache.values())[0];
        console.log(`✅ Sample individual:`);
        console.log(`   ID: ${firstIndividual.id}`);
        console.log(`   Name: "${firstIndividual.name}" "${firstIndividual.surname}"`);
        console.log(`   Gender: ${firstIndividual.gender}`);
        console.log(`   Birth: ${firstIndividual.birthYear}`);
        console.log(`   Death: ${firstIndividual.deathYear}`);
        console.log(`   Towns: ${firstIndividual.individualTowns.length}`);
        
        const nameFixed = firstIndividual.name.includes('Renée');
        console.log(`✅ Name encoding: ${nameFixed ? 'FIXED' : 'ISSUE'}`);
    }
} catch (error) {
    console.error('❌ Cache format test failed:', error.message);
}

// Test 5: Performance test
console.log('\n⚡ Test 5: Performance test');
try {
    const iterations = 10;
    const times = [];
    
    for (let i = 0; i < iterations; i++) {
        const start = Date.now();
        await parseGedcomToCache(mockGedcomBuffer, { verbose: false });
        const time = Date.now() - start;
        times.push(time);
    }
    
    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    
    console.log(`✅ Average time: ${avgTime.toFixed(1)}ms`);
    console.log(`✅ Min time: ${minTime}ms`);
    console.log(`✅ Max time: ${maxTime}ms`);
    console.log(`✅ Performance: ${avgTime < 50 ? 'EXCELLENT' : avgTime < 100 ? 'GOOD' : 'ACCEPTABLE'}`);
} catch (error) {
    console.error('❌ Performance test failed:', error.message);
}

console.log('\n🎉 Basic tests completed!');