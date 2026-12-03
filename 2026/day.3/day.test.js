import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';

describe('2026.3 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url));
    const example = lines(new URL('./example.txt', import.meta.url));
    const example2 = lines(new URL('./example2.txt', import.meta.url));

    describe('How many squares does the map contain?', () => {
        it('has a lead', () => {
            assert.equal(squareCount(example), 30);
        });
        it('is solved', () => {
            assert.equal(squareCount(incoming), 318);
        });
    });
    describe('Allowing for rotated squares, how many squares does the map contain?', () => {
        it('has a lead', () => {
            assert.equal(squareCount2(example2), 196);
        });
        it('is solved', () => {
            assert.equal(squareCount2(incoming), 1284);
        });
    });
});

const squareCount = (lines) => {
    let count = 0;
    const trees = [];
    lines.forEach((line, index) => {
        line.split('').forEach((char, charIndex) => {
            if (char == '#') {
                trees.push([index, charIndex]);
            }
        });
    });
    for (let i = 0; i < trees.length; i++) {
        for (let j = i + 1; j < trees.length; j++) {
            const topleft = trees[i];
            const bottomright = trees[j];
            const dx = bottomright[0] - topleft[0];
            const dy = bottomright[1] - topleft[1];
            if (dx * dy === 0) continue;
            if (Math.abs(dx) !== Math.abs(dy)) continue;
            const topright = [topleft[0] + dx, topleft[1]];
            const bottomleft = [topleft[0], topleft[1] + dy];
            if (
                trees.some(
                    ([x, y]) => x === topright[0] && y === topright[1],
                ) &&
                trees.some(
                    ([x, y]) => x === bottomleft[0] && y === bottomleft[1],
                )
            ) {
                count++;
            }
        }
    }
    return count / 2;
};

const squareCount2 = (lines) => {
    let count = 0;
    const trees = [];
    lines.forEach((line, index) => {
        line.split('').forEach((char, charIndex) => {
            if (char == '#') {
                trees.push([index, charIndex]);
            }
        });
    });
    for (let i = 0; i < trees.length; i++) {
        for (let j = i + 1; j < trees.length; j++) {
            const one = trees[i];
            const two = trees[j];
            const dx = two[0] - one[0];
            const dy = two[1] - one[1];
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
