import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';

describe('2026.6 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url));
    const example = lines(new URL('./example.txt', import.meta.url));

    describe('What is the ID of the light which is exactly in the middle of the grid?', () => {
        it('can extract 2 lights', () => {
            assert.deepEqual(extract('7-8'), [7, 8]);
        });
        it('can extract 3 lights', () => {
            assert.deepEqual(extract('1-2,3'), [1, 2, 3]);
        });
        it('can extract light count', () => {
            assert.equal(lightCount(example), 9);
        });
        it('can find connections between 2 lights', () => {
            assert.deepEqual(connections('7-8'), { 7: [8], 8: [7] });
        });
        it('can find connections between 3 lights', () => {
            assert.deepEqual(connections('1-2,3'), {
                1: [2, 3],
                2: [1],
                3: [1],
            });
        });
        it('can merge unrelated connections', () => {
            assert.deepEqual(mergeConnections({ 7: [8] }, { 1: [2, 3] }), {
                7: [8],
                1: [2, 3],
            });
        });
        it('can merge overlapping connections', () => {
            assert.deepEqual(mergeConnections({ 7: [8] }, { 7: [9] }), {
                7: [8, 9],
            });
        });
        it('can digest several connections', () => {
            assert.deepEqual(connections(['1-2,3', '7-8']), {
                1: [2, 3],
                2: [1],
                3: [1],
                7: [8],
                8: [7],
            });
        });
        it('can compute the first 2x2 square', () => {
            const connections = {
                4: [1, 9],
                1: [4, 6],
                6: [9, 1],
                9: [6, 4],
            };
            const positions = computePositions(connections);
            const one = positions.find((p) => p.node === 1);
            const nine = positions.find((p) => p.node === 9);
            const distance =
                Math.abs(one.x - nine.x) + Math.abs(one.y - nine.y);
            assert.equal(distance, 2);
        });
        it('can compute 2 2x2 squares in diagonal', () => {
            const connections = {
                1: [4, 9],
                4: [1, 6],
                6: [9, 4, 5, 8],
                9: [6, 1],
                5: [6, 7],
                8: [6, 7],
                7: [5, 8],
            };
            const positions = computePositions(connections);
            const one = positions.find((p) => p.node === 1);
            const seven = positions.find((p) => p.node === 7);
            const distance =
                Math.abs(one.x - seven.x) + Math.abs(one.y - seven.y);
            assert.equal(distance, 4);
        });

        it('has a lead', () => {
            assert.deepEqual(connections(example), {
                1: [4, 6, 3],
                2: [5, 9],
                3: [1, 8],
                4: [1, 9],
                5: [7, 6, 2],
                6: [9, 8, 1, 5],
                7: [8, 5],
                8: [7, 6, 3],
                9: [6, 2, 4],
            });
            const positions = computePositions(connections(example));
            const size = positions.length;
            const middle = Math.floor(size / 2);
            const centerNode = positions.find(
                (p) => p.x === middle && p.y === middle,
            );
            assert.equal(centerNode.node, 6);
        });
        it('is solved', () => {
            const positions = computePositions(connections(incoming));
            const size = positions.length;
            const middle = Math.floor(size / 2);
            const centerNode = positions.find(
                (p) => p.x === middle && p.y === middle,
            );
            assert.equal(centerNode.node, 1249);
        });
    });
});

const computePositions = (connections) => {
    let x = 0;
    let y = 0;
    let positions = [];
    const corners = Object.keys(connections).filter(
        (key) => connections[key].length === 2,
    );
    let corner = Number(corners[0]);
    let cornerPosition = { x, y, node: corner };
    positions.push(cornerPosition);

    let previousNeighbors = [];
    let neighbors = connections[corner];
    let candidates = neighbors.map((neighbor) => connections[neighbor]).flat();
    let fourth = candidates.find(
        (candidate) =>
            candidate !== corner &&
            connections[candidate].includes(neighbors[0]) &&
            connections[candidate].includes(neighbors[1]),
    );
    let fourthPosition = {
        x: cornerPosition.x + 1,
        y: cornerPosition.y + 1,
        node: fourth,
    };
    positions.push(fourthPosition);
    previousNeighbors = neighbors;

    while (true) {
        corner = fourth;
        cornerPosition = fourthPosition;
        neighbors = connections[corner].filter(
            (n) => !previousNeighbors.includes(n),
        );
        if (neighbors.length === 0) {
            break;
        }
        candidates = neighbors.map((neighbor) => connections[neighbor]).flat();
        fourth = candidates.find(
            (candidate) =>
                candidate !== corner &&
                connections[candidate].includes(neighbors[0]) &&
                connections[candidate].includes(neighbors[1]),
        );
        fourthPosition = {
            x: cornerPosition.x + 1,
            y: cornerPosition.y + 1,
            node: fourth,
        };
        positions.push(fourthPosition);
        previousNeighbors = neighbors;
    }

    return positions;
};

const mergeConnections = (a, b) => {
    const result = { ...a };
    for (const key in b) {
        if (result[key]) {
            result[key] = [...new Set([...result[key], ...b[key]])];
        } else {
            result[key] = b[key];
        }
    }
    return result;
};

const extract = (range) => {
    const [start, end] = range.split('-');
    const ends = end.split(',').map(Number);
    return [Number(start), ...ends];
};

const initialConnections = (range) => {
    if (!Array.isArray(range)) {
        const lights = extract(range);
        const result = {};
        result[lights[0]] = lights.slice(1);
        return result;
    }
    return range.map(connections).reduce(mergeConnections, {});
};

const connections = (range) => {
    let initial = initialConnections(range);
    Object.keys(initial).forEach((key) => {
        const edges = initial[key];
        for (const edge of edges) {
            initial = mergeConnections(initial, { [edge]: [Number(key)] });
        }
    });
    return initial;
};

const lightCount = (connections) => {
    const total = connections.reduce((all, line) => {
        const lights = extract(line);
        for (const light of lights) {
            all[light] = true;
        }
        return all;
    }, {});
    return Object.keys(total).length;
};
