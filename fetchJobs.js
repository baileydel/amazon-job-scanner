// Required imports
import fetch from 'node-fetch'
import { randomUUID } from 'node:crypto';
import { searchLocation, amazonAuthToken, userAgent } from './config.js';

const jobCardsUrl = "https://hiring.amazon.com/graphql";

// Headers the hiring.amazon.com page sets on its own GraphQL requests (captured 2026-12-01)
const buildHeaders = () => {
    const headers = {
        "accept": "*/*",
        "content-type": "application/json",
        "iscanary": "false",
        "country": "United States",
        "x-hvh-time": String(Date.now()),
        "x-amzn-requestld": randomUUID() // "requestld" with a lowercase L is how the site spells it
    };
    if (amazonAuthToken) {
        headers["authorization"] = amazonAuthToken;
    }
    if (userAgent) {
        headers["user-agent"] = userAgent;
    }
    return headers;
};

// Search area, taken from .env
const geoQueryClause = () => ({
    lat: searchLocation.lat,
    lng: searchLocation.lng,
    unit: "mi",
    distance: searchLocation.distance
});

// Only show jobs starting today or later (local date, YYYY-MM-DD)
const dateFilters = () => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const startDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    return [{ key: "firstDayOnSite", range: { startDate } }];
};

// Send a GraphQL request and return its "data", throwing a readable error on failure
const postGraphQL = async (body) => {
    const response = await fetch(jobCardsUrl, {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(body)
    });
    const text = await response.text();

    let json;
    try {
        json = JSON.parse(text);
    } catch {
        if (response.status === 403 && text.includes('Request blocked')) {
            throw new Error(`${body.operationName}: HTTP 403, request blocked by Amazon's firewall before reaching the API`);
        }
        throw new Error(`${body.operationName}: HTTP ${response.status}, non-JSON response: ${text.slice(0, 200)}`);
    }

    if (!response.ok || !json.data) {
        const reasons = (json.errors || [])
            .map(error => [error.errorType, error.message].filter(Boolean).join(': '))
            .join('; ');
        throw new Error(`${body.operationName}: HTTP ${response.status}${reasons ? ` (${reasons})` : ''}`);
    }
    return json.data;
};

// Function to fetch job cards
export const fetchJobCards = async () => {
    const jobCardsBody = {
        operationName: "searchJobCardsByLocation",
        variables: {
            searchJobRequest: {
                locale: "en-US",
                country: "United States",
                pageSize: 100,
                geoQueryClause: geoQueryClause(),
                dateFilters: dateFilters(),
                consolidateSchedule: true
            }
        },
        query: `query searchJobCardsByLocation($searchJobRequest: SearchJobRequest!) {
          searchJobCardsByLocation(searchJobRequest: $searchJobRequest) {
            nextToken
            jobCards {
              jobId
              city
              state
              postalCode
              distanceL10N
              totalPayRateMinL10N
              totalPayRateMaxL10N
              scheduleCount
              jobTypeL10N
              employmentTypeL10N
              locationName
            }
            __typename
          }
        }`
    };

    const data = await postGraphQL(jobCardsBody);
    return data['searchJobCardsByLocation']['jobCards'];
};

// Function to fetch schedules for a specific jobId
export const fetchSchedulesForJob = async (jobId) => {
    const scheduleBody = {
        operationName: "searchScheduleCards",
        variables: {
            searchScheduleRequest: {
                locale: "en-US",
                country: "United States",
                pageSize: 1000,
                geoQueryClause: geoQueryClause(),
                dateFilters: dateFilters(),
                jobId: jobId,
                consolidateSchedule: true
            }
        },
        query: `query searchScheduleCards($searchScheduleRequest: SearchScheduleRequest!) {
          searchScheduleCards(searchScheduleRequest: $searchScheduleRequest) {
            scheduleCards {
              scheduleId
              siteId
              hireStartDate
              firstDayOnSite
              hoursPerWeek
              basePayL10N
              totalPayRateL10N
              scheduleText
            }
            __typename
          }
        }`
    };

    const data = await postGraphQL(scheduleBody);
    return data['searchScheduleCards']['scheduleCards'];
};
