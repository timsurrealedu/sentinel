export function shannonEntropy(value) {
    if (!value)
        return 0;
    const counts = new Map();
    for (const character of value)
        counts.set(character, (counts.get(character) ?? 0) + 1);
    let entropy = 0;
    for (const count of counts.values()) {
        const probability = count / value.length;
        entropy -= probability * Math.log2(probability);
    }
    return entropy;
}
export function isHighEntropy(value, threshold = 4.3) {
    return (value.length >= 24 &&
        /[A-Za-z]/.test(value) &&
        /\d/.test(value) &&
        shannonEntropy(value) >= threshold);
}
