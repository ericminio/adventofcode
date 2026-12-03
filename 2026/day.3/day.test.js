import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';
import { occupiedPositions } from '../utils.js';

describe('2026.3 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url));
    const example = lines(new URL('./example.txt', import.meta.url));
    const example2 = lines(new URL('./example2.txt', import.meta.url));

    describe('How many squares does the map contain?', () => {
        it('has a lead', () => {
            assert.equal(squareCount(example, false), 1);
        });
        it('is solved', () => {
            assert.equal(squareCount(incoming, false), 318);
        });
    });
    describe('Allowing for rotated squares, how many squares does the map contain?', () => {
        it('has a lead', () => {
            assert.equal(squareCount(example2, true), 196);
        });
        it('is solved', () => {
            assert.equal(squareCount(incoming, true), 1284);
        });
    });
});

const squareCount = (lines, alowRotations) => {
    const trees = occupiedPositions(lines);
    let count = 0;
    for (let i = 0; i < trees.length; i++) {
        for (let j = i + 1; j < trees.length; j++) {
            const one = trees[i];
            const two = trees[j];
            const dx = two[0] - one[0];
            const dy = two[1] - one[1];
            if (!alowRotations && dx * dy !== 0) continue;
            const three = [two[0] + dy, two[1] - dx];
            const four = [three[0] - dx, three[1] - dy];
            if (
                trees.some(([x, y]) => x === three[0] && y === three[1]) &&
                trees.some(([x, y]) => x === four[0] && y === four[1])
            ) {
                count++;
            }
        }
    }
    return count / 2;
};
