const API_BASE_URL = (
    process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api'
).replace(/\/+$/, '');

// For Expo Go or a physical device, use your computer's local IP instead of localhost.
async function request(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        const responseBody = await response.text().catch(() => '');
        let detail = responseBody;

        try {
            const parsedBody = JSON.parse(responseBody);
            detail = parsedBody.error || responseBody;
        } catch {
            // Keep the response text when the server does not return JSON.
        }

        throw new Error(
            `API request failed with status ${response.status}${detail ? `: ${detail}` : ''}`
        );
    }

    return response.json();
}

function buildQueryString(values) {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(values)) {
        if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value));
        }
    }

    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
}

function searchNeeds({ lat, lng, radiusKm, category, urgency, q } = {}) {
    const queryString = buildQueryString({ lat, lng, radiusKm, category, urgency, q });
    return request(`/needs/search${queryString}`);
}

function getShelterNeeds(shelterId) {
    return request(`/shelters/${encodeURIComponent(shelterId)}/needs`);
}

function createNeed(shelterId, payload) {
    return request(`/shelters/${encodeURIComponent(shelterId)}/needs`, {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

function updateNeed(needId, payload) {
    return request(`/needs/${encodeURIComponent(needId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
    });
}

module.exports = {
    searchNeeds,
    getShelterNeeds,
    createNeed,
    updateNeed,
};