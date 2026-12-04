import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';
import { arrayOfCounts } from '../utils.js';

describe('2026.4 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url));
    const example = lines(new URL('./example.txt', import.meta.url));
    const example2 = lines(new URL('./example2.txt', import.meta.url));

    describe('What is the total number of required instructions?', () => {
        it('has a lead', () => {
            assert.equal(total(example), 16);
        });
        it('is solved', () => {
            assert.equal(total(incoming), 8119);
        });
        it('max length of incoming lines', () => {
            const maxLength = Math.max(...incoming.map((line) => line.length));
            assert.equal(maxLength, 8);
        });
        it('duplicates in incoming lines', () => {
            const duplicates = incoming.filter(
                (line, index, self) => self.indexOf(line) !== index,
            );
            assert.equal(duplicates.length, 2060);
        });
        it('unique lines in incoming', () => {
            const uniqueLines = new Set(incoming);
            assert.equal(uniqueLines.size, 1965);
        });
    });
    describe('What is the fewest number of instructions required to reprint the single giant barcode?', () => {
        it.skip('has a lead', () => {
            assert.equal(required(example2.join('')), 16);
        });
    });
    describe('internals', () => {
        it('works with a single char', () => {
            assert.equal(required('v'), 1);
        });
        it('works with a single ?', () => {
            assert.equal(required('?'), 1);
        });
        it('works with twice the same char', () => {
            assert.equal(required('vv'), 1);
        });
        it('works with 2 chars starting with ?', () => {
            assert.equal(required('?v'), 1);
        });
        it('works with 2 chars ending with ?', () => {
            assert.equal(required('v?'), 1);
        });
        it('works with 2 ?', () => {
            assert.equal(required('??'), 1);
        });
        it('works with a single identified char', () => {
            assert.equal(required('??v???'), 1);
        });
        it('works with 2 different chars', () => {
            assert.equal(required('vo'), 2);
        });
        it('can detect the start of a cycle', () => {
            assert.equal(required('rgr'), 2);
        });
        it('can detect the start of a cycle with a starting ?', () => {
            assert.equal(required('?rv'), 2);
        });
        it('can detect the start of a cycle with a ending ?', () => {
            assert.equal(required('rv?'), 2);
        });
        it('can be reduced with 4 letters and inside ??', () => {
            assert.equal(required('r??v'), 2);
        });
        it('works with 3 different chars', () => {
            assert.equal(required('rgb'), 3);
        });
        it('can detect a cycle', () => {
            assert.equal(required('rgbrgbrgb'), 3);
        });
        it('can not be reduced with 2 letters and an inside ?', () => {
            assert.equal(required('r?v'), 3);
        });
        it('works with 3 distinct letters and several ?', () => {
            assert.equal(required('o??v???y'), 5);
        });
        it('works with 8 ?', () => {
            assert.equal(required('????????'), 1);
        });

        describe('permutations', () => {
            it('are known for 1 ?', () => {
                assert.deepEqual(permutations('v?', ['v']), ['vv']);
            });
            it('are known for 2 ?', () => {
                assert.deepEqual(permutations('rg??', ['r', 'g']), [
                    'rgrr',
                    'rgrg',
                    'rggr',
                    'rggg',
                ]);
            });
        });
    });
});

const univers = ['r', 'g', 'b', 'v', 'y', 'o'];

const total = (lines) => {
    const cache = {};
    for (const line of lines) {
        if (!(line in cache)) {
            cache[line] = required(line);
        }
    }
    return lines.reduce((sum, line) => sum + cache[line], 0);
};

const required = (line) => {
    const array = arrayOfCounts(line.split(''));
    if (array.length === 1) return 1;
    if (array.length === 2 && array.hasQuestionMark()) return 1;

    const letters = univers.filter((letter) => line.includes(letter));
    const ps = permutations(line, letters);
    // console.log(`${ps.length} permutations found`);
    const candidates = [];
    for (const p of ps) {
        const cs = [];
        for (let i = 0; i < p.length; i++) {
            const start = p.substring(0, i + 1);
            const end = p.substring(i + 1);
            cs.push({ start, end });
        }
        candidates.push(cs);
    }
    const candidatesWhereStartStartsWithEnd = candidates.map((cs) =>
        cs.filter(
            ({ start, end }) =>
                end.length > 0 && Array(8).fill(start).join('').startsWith(end),
        ),
    );
    const filteredCandidates = candidatesWhereStartStartsWithEnd
        .filter((cs) => cs.length > 0)
        .flat();
    let minimumStartLength = line.length;
    for (const cs of filteredCandidates) {
        minimumStartLength = Math.min(minimumStartLength, cs.start.length);
    }

    return minimumStartLength;
};

Array.prototype.hasQuestionMark = function () {
    return this.some((item) => item.key === '?');
};

const permutations = (line, letters) => {
    const all = [];
    const allIndexesOfQuestionMarks = [];
    for (let i = 0; i < line.length; i++) {
        if (line[i] === '?') allIndexesOfQuestionMarks.push(i);
    }
    let permutation = allIndexesOfQuestionMarks.map((index) => [index, 0]);
    while (
        permutation.some(([_, letterIndex]) => letterIndex < letters.length - 1)
    ) {
        all.push(permute(line, permutation, letters));
        permutation = nextPermutation(permutation, letters);
    }
    all.push(permute(line, permutation, letters));
    return all;
};

const permute = (line, permutation, letters) => {
    let permuted = line;
    for (let i = 0; i < permutation.length; i++) {
        const [index, letterIndex] = permutation[i];
        permuted =
            permuted.substring(0, index) +
            letters[letterIndex] +
            permuted.substring(index + 1);
    }
    return permuted;
};

const nextPermutation = (permutation, letters) => {
    for (let i = permutation.length - 1; i >= 0; i--) {
        if (permutation[i][1] < letters.length - 1) {
            permutation[i][1]++;
            break;
        } else {
            if (i !== 0) {
                permutation[i][1] = 0;
            }
        }
    }
    return permutation;
};
