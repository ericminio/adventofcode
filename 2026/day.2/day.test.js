import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { input } from '../../support/index.js';
import { arrayOfCounts } from '../utils.js';

describe('2026.2 puzzles', () => {
    const incoming = input(new URL('./incoming.txt', import.meta.url));

    describe('Starting at a red waypoint, what distance would the program cause the robot to travel?', () => {
        it('has a lead', () => {
            assert.equal(totalDistance('obbvb'), 16);
        });
        it('is solved', () => {
            assert.equal(totalDistance(incoming), 3960);
        });
    });
    describe('What distance would the rearranged program cause the robot to travel?', () => {
        it('has a lead', () => {
            assert.equal(maximize('rybryb'), 32);
        });
        it('has other leads', () => {
            assert.equal(maximize('vrvbvg'), 33);
            assert.equal(maximize('groovyyoyo'), 55);
            assert.equal(maximize('roygbvroygbvroygbv'), 103);
        });
        it('is solved', () => {
            assert.equal(maximize(incoming), 6445);
        });
    });
});

const pattern = 'roygbv';
const distance = (from, to, pattern) => {
    const indexFrom = pattern.indexOf(from);
    const indexTo = pattern.indexOf(to);
    let d = indexTo - indexFrom;
    return d <= 0 ? d + pattern.length : d;
};
const totalDistance = (input) => {
    let current = 'r';
    return input.split('').reduce((acc, waypoint) => {
        acc += distance(current, waypoint, pattern);
        current = waypoint;
        return acc;
    }, 0);
};
const maximize = (input) => {
    let newPath = '';
    let current = 'r';
    let distances = arrayOfCounts(input.split(''));

    do {
        distances = distances.map(({ key, count }) => {
            return {
                key,
                count,
                distance: distance(current, key, pattern),
            };
        });
        distances.sort((a, b) => b.distance - a.distance);
        current = distances[0].key;
        newPath += current;
        distances[0].count--;
        if (distances[0].count === 0) {
            distances = distances.slice(1);
        }
    } while (distances.length > 0);

    return totalDistance(newPath);
};
