export const arrayOfCounts = (input) => {
    const counts = input.reduce((acc, id) => {
        acc[id] = (acc[id] || 0) + 1;
        return acc;
    }, {});
    return Object.entries(counts).map(([key, count]) => ({
        key,
        count: Number(count),
    }));
};

export const occupiedPositions = (lines) => {
    const positions = [];
    lines.forEach((line, index) => {
        line.split('').forEach((char, charIndex) => {
            if (char == '#') {
                positions.push([index, charIndex]);
            }
        });
    });
    return positions;
};
