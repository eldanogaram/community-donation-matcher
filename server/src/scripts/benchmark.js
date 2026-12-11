const { performance } = require('node:perf_hooks');

const API_BASE_URL = (
    process.env.API_BASE_URL || 'http://localhost:3001/api'
).replace(/\/+$/, '');
const LATITUDE = 40.4169;
const LONGITUDE = -3.7035;
const WARMUP_ITERATIONS = 3;
const MEASURED_ITERATIONS = 20;

const scenarios = [
    { name: '2 km - no filters', radiusKm: 2 },
    { name: '5 km - food / critical', radiusKm: 5, category: 'food', urgency: 'critical' },
    { name: '10 km - clothing / high / coat', radiusKm: 10, category: 'clothing', urgency: 'high', q: 'coat' },
    { name: '25 km - medical / medium / kit', radiusKm: 25, category: 'medical', urgency: 'medium', q: 'kit' },
];

function buildUrl(scenario) {
    const params = new URLSearchParams({
        lat: String(LATITUDE),
        lng: String(LONGITUDE),
        radiusKm: String(scenario.radiusKm),
    });

    for (const key of ['category', 'urgency', 'q']) {
        const value = scenario[key];
        if (value !== undefined && value !== null && value !== '') {
            params.set(key, value);
        }
    }

    return `${API_BASE_URL}/needs/search?${params.toString()}`;
}

async function requestSearch(scenario) {
    const startedAt = performance.now();
    const response = await fetch(buildUrl(scenario), {
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error(
            `Scenario "${scenario.name}" returned HTTP ${response.status}${detail ? `: ${detail}` : ''}`
        );
    }

    let body;
    try {
        body = await response.json();
    } catch {
        throw new Error(`Scenario "${scenario.name}" returned invalid JSON`);
    }

    const httpLatencyMs = performance.now() - startedAt;
    const executionTimeMs = Number(body.executionTimeMs);
    if (!Number.isFinite(executionTimeMs)) {
        throw new Error(`Scenario "${scenario.name}" response is missing executionTimeMs`);
    }

    return { executionTimeMs, httpLatencyMs };
}

function percentile95(values) {
    const sorted = [...values].sort((first, second) => first - second);
    const position = (sorted.length - 1) * 0.95;
    const lowerIndex = Math.floor(position);
    const upperIndex = Math.ceil(position);
    const fraction = position - lowerIndex;

    return sorted[lowerIndex] + (sorted[upperIndex] - sorted[lowerIndex]) * fraction;
}

function summarize(values) {
    const sum = values.reduce((total, value) => total + value, 0);
    return {
        avg: sum / values.length,
        min: Math.min(...values),
        max: Math.max(...values),
        p95: percentile95(values),
    };
}

function formatMs(value) {
    return `${value.toFixed(2)} ms`;
}

async function benchmarkScenario(scenario) {
    const executionTimes = [];
    const httpLatencies = [];
    const totalIterations = WARMUP_ITERATIONS + MEASURED_ITERATIONS;

    for (let iteration = 0; iteration < totalIterations; iteration += 1) {
        const measurement = await requestSearch(scenario);
        if (iteration >= WARMUP_ITERATIONS) {
            executionTimes.push(measurement.executionTimeMs);
            httpLatencies.push(measurement.httpLatencyMs);
        }
    }

    return {
        scenario: scenario.name,
        server: summarize(executionTimes),
        http: summarize(httpLatencies),
    };
}

async function main() {
    const reports = [];

    for (const scenario of scenarios) {
        reports.push(await benchmarkScenario(scenario));
    }

    const table = reports.map(({ scenario, server, http }) => ({
        Scenario: scenario,
        'Server avg': formatMs(server.avg),
        'Server min': formatMs(server.min),
        'Server max': formatMs(server.max),
        'Server p95': formatMs(server.p95),
        'HTTP avg': formatMs(http.avg),
        'HTTP min': formatMs(http.min),
        'HTTP max': formatMs(http.max),
        'HTTP p95': formatMs(http.p95),
    }));

    console.log(`Benchmarking ${API_BASE_URL}/needs/search`);
    console.log(`${WARMUP_ITERATIONS} warm-up requests discarded; ${MEASURED_ITERATIONS} measured requests per scenario`);
    console.table(table);
}

main().catch((error) => {
    const connectionCode = error.cause?.code;
    if (connectionCode || (error instanceof TypeError && error.message === 'fetch failed')) {
        const detail = connectionCode ? `${connectionCode}: ${error.cause.message}` : error.message;
        console.error(
            `Unable to connect to the backend at ${API_BASE_URL}. Start the server and verify the URL. (${detail})`
        );
    } else {
        console.error(`Benchmark failed: ${error.message}`);
    }
    process.exitCode = 1;
});