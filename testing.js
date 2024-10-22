import { updateJobListing } from './dynamicConsole.js';

let oldJobs = [
    {
        jobId: 'JOB-US-0000010705',
        city: 'Hillsboro',
        state: 'OR',
        scheduleCount: 26,
        siteIds: ['PDX5'],
        jobLink: 'https://hiring.amazon.com/app#/jobDetail?jobId=JOB-US-0000010705&locale=en-US&recommended=1'
    },
    {
        jobId: 'JOB-US-0000010706',
        city: 'Portland',
        state: 'OR',
        scheduleCount: 10,
        siteIds: ['EUG5'],
        jobLink: 'https://hiring.amazon.com/app#/jobDetail?jobId=JOB-US-0000010706&locale=en-US&recommended=1'
    }
];

currentJobs = oldJobs; // Set the initial job list

let newJobs = [
    {
        jobId: 'JOB-US-0000010706',
        city: 'Portland',
        state: 'OR',
        scheduleCount: 10,
        siteIds: ['EUG5'],
        jobLink: 'https://hiring.amazon.com/app#/jobDetail?jobId=JOB-US-0000010706&locale=en-US&recommended=1'
    }
];

// Simulate job removal
updateJobListing(oldJobs, newJobs);

setTimeout(() => {
    oldJobs = newJobs; // Update the old job list

    newJobs = [
        {
            jobId: 'JOB-US-0000010706',
            city: 'Portland',
            state: 'OR',
            scheduleCount: 10,
            siteIds: ['EUG5'],
            jobLink: 'https://hiring.amazon.com/app#/jobDetail?jobId=JOB-US-0000010706&locale=en-US&recommended=1'
        },
        {
            jobId: 'JOB-US-0000010713',
            city: 'Seattle',
            state: 'WA',
            scheduleCount: 15,
            siteIds: ['SEA1'],
            jobLink: 'https://hiring.amazon.com/app#/jobDetail?jobId=JOB-US-0000010713&locale=en-US&recommended=1'
        }
    ];

    // Simulate job removal (Hillsboro job) and job addition (Seattle job)
    updateJobListing(oldJobs, newJobs);
}, 5000);
