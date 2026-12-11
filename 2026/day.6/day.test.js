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
            const diagonal = computePositions(connections)[0];
            const one = diagonal.find((p) => p.node === 1);
            const nine = diagonal.find((p) => p.node === 9);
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
            const diagonal = computePositions(connections)[0];
            const one = diagonal.find((p) => p.node === 1);
            const seven = diagonal.find((p) => p.node === 7);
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
            const diagonal = computePositions(connections(example))[0];
            const size = diagonal.length;
            const middle = Math.floor(size / 2);
            const centerNode = diagonal.find(
                (p) => p.x === middle && p.y === middle,
            );
            assert.equal(centerNode.node, 6);
        });
        it('is solved', () => {
            const diagonal = computePositions(connections(incoming))[0];
            const size = diagonal.length;
            const middle = Math.floor(size / 2);
            const centerNode = diagonal.find(
                (p) => p.x === middle && p.y === middle,
            );
            assert.equal(centerNode.node, 1249);
        });
    });

    describe('What are the coordinates of the light with ID 2026?', () => {
        const stop = (criteria, positions) => {
            let arrived = true;
            for (const { node, x, y } of criteria) {
                const p = positions.find((p) => p.node === node);
                if (!p || p.x !== x || p.y !== y) {
                    arrived = false;
                    break;
                }
            }
            return arrived;
        };
        const translateTo = (positions, { dx, dy }) => {
            for (const pos of positions) {
                pos.x += dx;
                pos.y += dy;
            }
        };
        const rotate = (positions) => {
            for (const pos of positions) {
                const temp = pos.x;
                pos.x = -pos.y;
                pos.y = temp;
            }
        };
        const flip = (diagonals) => {
            for (let i = 1; i < diagonals.length; i += 2) {
                for (let j = 0; j < diagonals[i].length; j++) {
                    const tempx = diagonals[i][j].x;
                    const tempy = diagonals[i][j].y;
                    diagonals[i][j].x = diagonals[i + 1][j].x;
                    diagonals[i][j].y = diagonals[i + 1][j].y;
                    diagonals[i + 1][j].x = tempx;
                    diagonals[i + 1][j].y = tempy;
                }
            }
        };
        const tryRotations = (positions, criteria) => {
            let currentOne, targetOne, dx, dy;
            if (!stop(criteria, positions)) {
                for (let i = 0; i < 4; i++) {
                    if (!stop(criteria, positions)) {
                        rotate(positions);

                        currentOne = positions.find((p) => p.node === 1);
                        targetOne = criteria.find((c) => c.node === 1);
                        dx = targetOne.x - currentOne.x;
                        dy = targetOne.y - currentOne.y;
                        translateTo(positions, { dx, dy });
                    }
                    if (!stop(criteria, positions)) {
                        translateTo(positions, { dx: -dx, dy: -dy });
                    }
                }
            }
        };
        const explore = (positions, criteria, diagonals) => {
            if (!stop(criteria, positions)) {
                tryRotations(positions, criteria);
            }
            if (!stop(criteria, positions)) {
                flip(diagonals);
            }
            if (!stop(criteria, positions)) {
                tryRotations(positions, criteria);
            }
        };

        it('has a lead', (t) => {
            const diagonals = computePositions(connections(example));
            const positions = diagonals.flat();

            assert.equal(diagonals[0].length, 3);
            assert.equal(diagonals.length, 5);

            const size = diagonals[0].length;
            for (let x = 0; x < size; x++) {
                for (let y = 0; y < size; y++) {
                    assert.ok(
                        positions.some((p) => p.x === x && p.y === y),
                        `Missing position at positions[${x}][${y}]`,
                    );
                }
            }

            const criteria = [
                { node: 1, x: 11, y: 20 },
                { node: 2, x: 10, y: 22 },
                { node: 3, x: 12, y: 20 },
            ];

            explore(positions, criteria, diagonals);
            assert.ok(stop(criteria, positions));

            const light = positions.find((p) => p.node === 7);
            assert.equal(light.x, 12);
            assert.equal(light.y, 22);
        });
        it('is solved', (t) => {
            const diagonals = computePositions(connections(incoming));
            const positions = diagonals.flat();

            assert.equal(diagonals[0].length, 41);
            assert.equal(diagonals.length, 81);

            const size = diagonals[0].length;
            for (let x = 0; x < size; x++) {
                for (let y = 0; y < size; y++) {
                    assert.ok(
                        positions.some((p) => p.x === x && p.y === y),
                        `Missing position at positions[${x}][${y}]`,
                    );
                }
            }

            const criteria = [
                { node: 1, x: 47, y: 30 },
                { node: 2, x: 29, y: 59 },
                { node: 3, x: 56, y: 35 },
            ];

            explore(positions, criteria, diagonals);
            assert.ok(stop(criteria, positions));

            const light = positions.find((p) => p.node === 2026);
            assert.deepEqual({ x: light.x, y: light.y }, { x: 30, y: 52 });
        });
    });
});

const computePositions = (connections) => {
    let positions = [];
    let diagonals = [];
    const corners = Object.keys(connections).filter(
        (key) => connections[key].length === 2,
    );
    let corner = Number(corners[0]);
    let cornerPosition = { x: 0, y: 0, node: corner };

    let diagonal = computeDiagonalFromCorner(
        corner,
        cornerPosition,
        [],
        connections,
        positions,
    );
    diagonals.push(diagonal);
    positions.push(...diagonal);

    let ds = [diagonal];
    let nextDs = [diagonal];
    let stop = false;

    while (true) {
        ds = nextDs;
        for (const d of ds) {
            const neighbors = connections[d[0].node].filter(
                (candidate) => !positions.some((p) => p.node === candidate),
            );
            if (neighbors.length === 0) {
                stop = true;
                break;
            }
            for (const neighbor of neighbors) {
                const diagonalFromNeighbor = computeDiagonalFromCorner(
                    neighbor,
                    { x: 0, y: 0, node: neighbor },
                    [d[0].node],
                    connections,
                    positions,
                );
                positions.push(...diagonalFromNeighbor);
                diagonals.push(diagonalFromNeighbor);
                nextDs.push(diagonalFromNeighbor);
            }
        }
        if (stop) {
            break;
        }
    }

    for (let i = 1; i < diagonals.length; i++) {
        const d = diagonals[i];
        const originy = i % 2 == 0 ? i / 2 : 0;
        const originx = i % 2 == 0 ? 0 : 1 + (i - 1) / 2;
        for (const p of d) {
            p.x += originx;
            p.y += originy;
        }
    }

    return diagonals;
};

const computeDiagonalFromCorner = (
    corner,
    cornerPosition,
    previousNeighbors,
    connections,
    positions,
) => {
    const diagonal = [cornerPosition];
    let fourth = corner;
    let fourthPosition = cornerPosition;
    while (true) {
        corner = fourth;
        cornerPosition = fourthPosition;
        const neighbors = connections[corner].filter(
            (n) => !previousNeighbors.includes(n),
        );
        if (neighbors.length < 2) {
            break;
        }
        const candidates = neighbors
            .map((neighbor) => connections[neighbor])
            .flat();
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
        diagonal.push(fourthPosition);
        previousNeighbors = neighbors;
    }
    return diagonal;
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
