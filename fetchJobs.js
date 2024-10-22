// Required imports
import fetch from 'node-fetch'

const jobCardsUrl = "https://e5mquma77feepi2bdn4d6h3mpu.appsync-api.us-east-1.amazonaws.com/graphql";
const headers = {
    "accept": "*/*",
    "accept-language": "en-US,en;q=0.9",
    "authorization": "Bearer Status|unauthenticated|Session|eyJhbGciOiJLTVMiLCJ0eXAiOiJKV1QifQ.eyJpYXQiOjE3Mjk1NjkzNTAsImV4cCI6MTcyOTU3Mjk1MH0.AQICAHgz1m58+e586dZFf4bchvbbMWCAcCXZvg9CS5F50i9DfAH26rcSF2HY3iqU89n324GnAAAAtDCBsQYJKoZIhvcNAQcGoIGjMIGgAgEAMIGaBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOo1F2nJ4S7pcwP8vAIBEIBtKCk5W+bYu86defCxaMWZ9ysBPpC/P3wpL3RJ2S4Kh+2CuSCduVf16qgJgVrbxbvt3fdlycl09oMqlCqZ+YtS2QQVJ7AP4lXmmF9bIl28hjekX7x30ttr3+SuTG54FbQO+3wlZxD65yJOpLPDQw==",
    "cache-control": "no-cache",
    "content-type": "application/json",
    "country": "United States",
    "iscanary": "false",
    "pragma": "no-cache",
    "priority": "u=1, i",
    "sec-ch-ua": "\"Google Chrome\";v=\"129\", \"Not=A?Brand\";v=\"8\", \"Chromium\";v=\"129\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"Windows\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "cross-site",
    "Referer": "https://hiring.amazon.com/",
    "Referrer-Policy": "strict-origin-when-cross-origin"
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
                geoQueryClause: {
                    lat: 44.92218500000007,
                    lng: -123.04398499999996,
                    unit: "mi",
                    distance: 100
                },
                dateFilters: [{
                    key: "firstDayOnSite",
                    range: {
                        startDate: "2024-10-22"
                    }
                }],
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

    const jobCardsResponse = await fetch(jobCardsUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(jobCardsBody)
    });
    const jobCardsData = await jobCardsResponse.json();
    return jobCardsData['data']['searchJobCardsByLocation']['jobCards'];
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
                geoQueryClause: {
                    lat: 44.92218500000007,
                    lng: -123.04398499999996,
                    unit: "mi",
                    distance: 100
                },
                dateFilters: [{
                    key: "firstDayOnSite",
                    range: {
                        startDate: "2024-10-22"
                    }
                }],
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

    const scheduleResponse = await fetch(jobCardsUrl, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(scheduleBody)
    });
    const scheduleData = await scheduleResponse.json();
    return scheduleData['data']['searchScheduleCards']['scheduleCards'];
};