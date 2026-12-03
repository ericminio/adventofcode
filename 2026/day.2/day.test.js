import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { input } from '../../support/index.js';

describe('2026.2 puzzles', () => {
    const incoming = input(new URL('./incoming.txt', import.meta.url));

    describe('Starting at a red waypoint, what distance would the program cause the robot to travel?', () => {
        it('has a lead', () => {
            assert.equal(maxdistance('obbvb'), 16);
        });
        it('is solved', () => {
            assert.equal(maxdistance(incoming), 3960);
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
const maxdistance = (input) => {
    let total = 0;
    const waypoints = input.split('');
    let currentPositionInPattern = 0;

    for (const waypoint of waypoints) {
        const indexInPattern = pattern.indexOf(waypoint);
        let d = indexInPattern - currentPositionInPattern;
        if (d <= 0) {
            d += pattern.length;
        }
        total += d;
        currentPositionInPattern = indexInPattern;
    }

    return total;
};
const maximize = (input) => {
    const newPath = [];
    let currentWaypoint = 'r';
    const counts = input.split('').reduce((acc, id) => {
        acc[id] = (acc[id] || 0) + 1;
        return acc;
    }, {});
    const array = Object.entries(counts).reduce((acc, [key, count]) => {
        acc.push({ key, count: Number(count) });
        return acc;
    }, []);

    let distances = array.map(({ key, count }) => {
        const indexInPattern = pattern.indexOf(key);
        const currentIndexInPattern = pattern.indexOf(currentWaypoint);
        let d = indexInPattern - currentIndexInPattern;
        if (d <= 0) {
            d += pattern.length;
        }
        return { key, count, distance: d };
    });
    distances.sort((a, b) => b.distance - a.distance);
    while (distances.length > 0 && distances[0].count > 0) {
        currentWaypoint = distances[0].key;
        newPath.push(currentWaypoint);
        distances[0].count--;
        if (distances[0].count === 0) {
            distances = distances.slice(1);
        }
        distances = distances.map(({ key, count }) => {
            const indexInPattern = pattern.indexOf(key);
            const currentIndexInPattern = pattern.indexOf(currentWaypoint);
            let d = indexInPattern - currentIndexInPattern;
            if (d <= 0) {
                d += pattern.length;
            }
            return { key, count, distance: d };
        });
        distances.sort((a, b) => b.distance - a.distance);
    }

    return maxdistance(newPath.join(''));
};
