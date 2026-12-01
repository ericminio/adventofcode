import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';

describe('2026.1 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url));
    const example = lines(new URL('./example.txt', import.meta.url));

    describe('What do you get if you multiply together the three IDs which appear most often?', () => {
        it('has a lead', () => {
            assert.equal(multiplyFirstIds(3, example), 186276);
        });
        it('is solved', () => {
            assert.equal(multiplyFirstIds(3, incoming), 183804900);
        });
    });
    describe('What do you get if you multiply together the three IDs which appear least often?', () => {
        it('has a lead', () => {
            assert.equal(multiplyLastIds(3, example), 193050);
        });
        it('is solved', () => {
            assert.equal(multiplyLastIds(3, incoming), 205555632);
        });
    });
});

const multiplyFirstIds = (n, ids) => {
    const array = sortTheParts(ids);
    let multiply = 1;
    for (let i = 0; i < n; i++) {
        multiply *= Number(array[i].key);
    }
    return multiply;
};
const multiplyLastIds = (n, ids) => {
    const array = sortTheParts(ids);
    let multiply = 1;
    for (let i = array.length - n; i < array.length; i++) {
        multiply *= Number(array[i].key);
    }
    return multiply;
};
const sortTheParts = (ids) => {
    const counts = ids.reduce((acc, id) => {
        acc[id] = (acc[id] || 0) + 1;
        return acc;
    }, {});
    const array = Object.entries(counts).reduce((acc, [key, count]) => {
        acc.push({ key, count: Number(count) });
        return acc;
    }, []);
    array.sort((a, b) => b.count - a.count);
    return array;
};
