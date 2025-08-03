/**
 * Debug encoding issues in read-gedcom-enhanced
 */

import { readGedcom } from 'read-gedcom';
import { fixEncoding } from '../src/encoding.js';

// Test data with known encoding issues
const testGedcom = `0 HEAD
1 SOUR TEST
1 CHAR ANSI
0 @I1@ INDI
1 NAME RenÃ©e Marie/DELOUCHE/
0 TRLR`;

console.log('🔍 Debugging encoding issues...\n');

const buffer = Buffer.from(testGedcom);

try {
    const result = await readGedcom(buffer);
    const individuals = result.getIndividualRecord();
    const first = individuals[0];
    const nameRecord = first.children?.find(child => child.tag === 'NAME');
    
    console.log('Raw from read-gedcom:', JSON.stringify(nameRecord?.value));
    console.log('Raw bytes:', [...Buffer.from(nameRecord?.value || '', 'utf8')]);
    
    // Test different encoding approaches
    console.log('\n🧪 Testing different fixes:');
    
    const original = nameRecord?.value || '';
    console.log('Original:', JSON.stringify(original));
    
    const fixed1 = fixEncoding(original);
    console.log('Our fix:', JSON.stringify(fixed1));
    
    // Try direct conversion
    const fixed2 = original.replace(/RenÃ©e/g, 'Renée');
    console.log('Direct fix:', JSON.stringify(fixed2));
    
    // Try buffer conversion  
    const bytes = Buffer.from(original, 'latin1');
    const fixed3 = bytes.toString('utf8');
    console.log('Buffer fix:', JSON.stringify(fixed3));
    
} catch (error) {
    console.error('Error:', error.message);
}