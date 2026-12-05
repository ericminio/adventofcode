import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';

describe('2026.4 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url));
    const example = lines(new URL('./example.txt', import.meta.url));
    const example2 = lines(new URL('./example2.txt', import.meta.url));

    describe('What is the total number of required instructions?', () => {
        it('works for rgbrgbrgbr', () => {
            assert.equal(minimum('rgbrgbrgbr'), 3);
        });
        it('works for ?rv', () => {
            assert.equal(minimum('?rv'), 2);
        });
        it('works for o??v???y', () => {
            assert.equal(minimum('o??v???y'), 5);
        });
        it('works for ??bg?v??', () => {
            assert.equal(minimum('??bg?v??'), 4);
        });
        it('works for ??b?????', () => {
            assert.equal(minimum('??b?????'), 1);
        });
        it('works for ???', () => {
            assert.equal(minimum('???'), 1);
        });
        it('works for g??', () => {
            assert.equal(minimum('g??'), 1);
        });

        it('has a lead', () => {
            assert.equal(totalMinimum(example), 16);
        });
        it('is solved', () => {
            assert.equal(totalMinimum(incoming), 8119);
        });
    });
    describe('What is the fewest number of instructions required to reprint the single giant barcode?', () => {
        it('has a lead', () => {
            assert.equal(minimum(example2.join('')), 16);
        });
        it('is solved', () => {
            assert.equal(minimum(incoming.join('')), 1610);
        });
    });
});

const minimum = (line) => {
    for (let i = 0; i < line.length; i++) {
        let candidate = line.substring(0, i + 1);
        if (candidate.includes('?')) {
            let match = true;
            let current = candidate.length;
            while (current < line.length) {
                const nextSegment = line.substring(
                    current,
                    current + candidate.length,
                );
                for (let k = 0; k < nextSegment.length; k++) {
                    const required = nextSegment[k];
                    if (required === '?') {
                        continue;
                    }
                    if (candidate[k] === '?') {
                        candidate =
                            candidate.substring(0, k) +
                            required +
                            candidate.substring(k + 1);
                        continue;
                    }
                    if (candidate[k] !== required) {
                        match = false;
                        break;
                    }
                }
                if (!match) {
                    break;
                }
                current += candidate.length;
            }
            if (match) {
                return candidate.length;
            }
        } else {
            const repeated = Array(Math.ceil(line.length / candidate.length))
                .fill(candidate)
                .join('');
            let match = true;
            for (let i = 0; i < line.length; i++) {
                if (line[i] !== '?' && line[i] !== repeated[i]) {
                    match = false;
                    break;
                }
            }
            if (match) {
                return candidate.length;
            }
        }
    }
    return line.length;
};
const totalMinimum = (lines) => {
    const cache = {};
    for (const line of lines) {
        if (!(line in cache)) {
            cache[line] = minimum(line);
        }
    }
    return lines.reduce((sum, line) => sum + cache[line], 0);
};
