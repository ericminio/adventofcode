import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { lines } from '../../support/index.js';

describe('2026.5 puzzles', () => {
    const incoming = lines(new URL('./incoming.txt', import.meta.url))[0].split(
        ' ',
    );
    const example = lines(new URL('./example.txt', import.meta.url))[0].split(
        ' ',
    );

    describe('What is the sum of every number reachable in at most three button presses?', () => {
        it('can extract arrangements of 1 among 1', () => {
            assert.deepEqual(arrangements(1, [1]), [[1]]);
        });
        it('can extract arrangements of 1 among 2', () => {
            assert.deepEqual(arrangements(1, [1, 2]), [[1], [2]]);
        });
        it('can extract arrangements of 2 among 2', () => {
            assert.deepEqual(arrangements(2, [1, 2]), [
                [1, 1],
                [1, 2],
                [2, 1],
                [2, 2],
            ]);
        });
        it('can extract at most 2 among 2', () => {
            const all = atMost(2, [1, 2]);
            assert.deepEqual(all, [[1], [2], [1, 1], [1, 2], [2, 1], [2, 2]]);
        });

        it('knows what to do with [9]', () => {
            const incoming = '[9]';
            assert.equal(take(incoming, 0), 9);
            assert.equal(take(incoming, 1), 19);
        });

        it('knows what to do with [*3]', () => {
            const incoming = '[*3]';
            assert.equal(take(incoming, 0), 0);
            assert.equal(take(incoming, 1), 3);
            assert.equal(take(incoming, 2), 6);
        });

        it('knows what to do with [/3]', () => {
            const incoming = '[/3]';
            assert.equal(take(incoming, 0), 0);
            assert.equal(take(incoming, 1), 0);
            assert.equal(take(incoming, 2), 0);
            assert.equal(take(incoming, 3), 1);
            assert.equal(take(incoming, 4), 1);
            assert.equal(take(incoming, 5), 1);
            assert.equal(take(incoming, 6), 2);
        });

        it('knows what to do with [1->9]', () => {
            const incoming = '[1->9]';
            assert.equal(take(incoming, 0), 0);
            assert.equal(take(incoming, 1), 9);
            assert.equal(take(incoming, 10), 90);
            assert.equal(take(incoming, 101), 909);
        });

        it('knows what to do with [oct]', () => {
            const incoming = '[oct]';
            assert.equal(take(incoming, 123), 173);
            assert.equal(take(incoming, 173), 255);
        });

        it('knows what to do with [bksp]', () => {
            const incoming = '[bksp]';
            assert.equal(take(incoming, 0), 0);
            assert.equal(take(incoming, 1), 0);
            assert.equal(take(incoming, 1), 0);
            assert.equal(take(incoming, 12), 1);
            assert.equal(take(incoming, 123), 12);
        });

        it('has a lead', () => {
            assert.equal(partOne(example), 4268);
        });
        it('is solved', () => {
            assert.equal(partOne(incoming), 29224);
        });
    });

    describe('What is the sum of every number reachable in any number of button presses?', () => {
        it('does not go beyond 4 digits', () => {
            assert.equal(safeTake('[*2]', 4096), 8192);
            assert.equal(safeTake('[*2]', 8192), 8192);
        });
        it('max', () => {
            const n = 9999;
            assert.equal(0.5 * (n * (n + 1)), 49995000);
        });
        it('has a lead', () => {
            assert.equal(partTwo(example), 35332647);
        });
        it('is solved', () => {
            assert.equal(partTwo(incoming), 38184659);
        });
    });
});

const partTwo = (commands) => {
    let numbersTotal = 0;
    const numbers = Array(10000).fill(undefined);
    numbers[0] = true;
    let starts = [0];
    let nextStarts = [];
    while (starts.length > 0) {
        nextStarts = [];
        for (const start of starts) {
            for (const command of commands) {
                const next = safeTake(command, start);
                if (!numbers[next]) {
                    numbers[next] = true;
                    nextStarts.push(next);
                    numbersTotal += next;
                }
            }
        }
        starts = nextStarts;
    }
    return numbersTotal;
};

const partOne = (commands) => {
    const values = numbers(commands, 3, 0);
    return values.reduce((acc, num) => acc + num, 0);
};

const numbers = (commands, keyCount, start) => {
    const result = [];
    const all = arrangements(keyCount, commands);
    for (const selectedCommands of all) {
        const value = enterCommands(selectedCommands, start);
        if (!result.includes(value)) {
            result.push(value);
        }
    }
    return result;
};

const enterCommands = (commands, start) => {
    let current = start;
    for (const command of commands) {
        current = safeTake(command, current);
    }
    return current;
};

const safeTake = (incoming, current) => {
    const next = take(incoming, current);
    if (next.toString().length <= 4) {
        return next;
    }
    return current;
};

const take = (incoming, current) => {
    const operations = [
        { regex: /\[(\d)\]/, action: (current, num) => 10 * current + num },
        { regex: /^\[\*(\d)\]/, action: (current, num) => current * num },
        {
            regex: /^\[\/(\d)\]/,
            action: (current, num) => Math.floor(current / num),
        },
        {
            regex: /^\[oct\]/,
            action: (current) => parseInt(current.toString(8), 10),
        },
        {
            regex: /^\[bksp\]/,
            action: (current) => Math.floor(current / 10),
        },
    ];
    for (const { regex, action } of operations) {
        const match = regex.exec(incoming);
        if (match) {
            const num = parseInt(match[1], 10);
            return action(current, num);
        }
    }
    const regexRange = /^\[(\d+)->(\d+)\]/;
    const matchRange = regexRange.exec(incoming);
    if (matchRange) {
        const search = parseInt(matchRange[1], 10);
        const replaceAllOccurrencesWith = parseInt(matchRange[2], 10);
        const incomingAsString = current.toString();
        return parseInt(
            incomingAsString.replaceAll(search, replaceAllOccurrencesWith),
            10,
        );
    }
    throw new Error(`Unknown incoming format: ${incoming}`);
};

const atMost = (n, arr) => {
    const result = [];
    for (let i = 1; i <= n; i++) {
        result.push(...arrangements(i, arr));
    }
    return result;
};

const arrangements = (n, arr) => {
    if (n === 1) return arr.map((x) => [x]);
    const result = [];
    for (let i = 0; i < arr.length; i++) {
        const item = arr[i];
        for (const sub of arrangements(n - 1, arr)) {
            result.push([item, ...sub]);
        }
    }
    return result;
};
