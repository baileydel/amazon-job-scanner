import { fetchJobCards, fetchSchedulesForJob } from './fetchJobs.js';

let oldJobs = []; // Store the old jobs inside jobManager

// Function to get jobs that were added
export const getAdded = (newJobs) => {
    const oldJobIds = oldJobs.map(job => job.jobId);
    return newJobs.filter(job => !oldJobIds.includes(job.jobId));
};

// Function to get jobs that were removed
export const getRemoved = (newJobs) => {
    const newJobIds = newJobs.map(job => job.jobId);
    return oldJobs.filter(job => !newJobIds.includes(job.jobId));
};

// Function to update the oldJobs with newJobs after comparison
export const updateOldJobs = (newJobs) => {
    oldJobs = newJobs; // Update the internal oldJobs after comparison
};

// Fetch all jobs along with their schedules
export const fetchJobsWithSchedules = async () => {
    const jobCards = await fetchJobCards();

    const jobsWithSchedules = await Promise.all(
        jobCards.map(async (job) => {
            const schedules = await fetchSchedulesForJob(job.jobId);
            return {
                jobId: job.jobId,
                city: job.city,
                state: job.state,
                jobLink: `https://hiring.amazon.com/app#/jobDetail?jobId=${job.jobId}&locale=en-US&recommended=1`,
                scheduleCount: schedules.length,
                siteIds: [...new Set(schedules.map(schedule => schedule.siteId))], // Unique siteIds
                schedules: schedules.map(schedule => ({
                    scheduleId: schedule.scheduleId,
                    siteId: schedule.siteId,
                    hoursPerWeek: schedule.hoursPerWeek,
                    hireStartDate: schedule.hireStartDate,
                    scheduleText: schedule.scheduleText,
                    basePayL10N: schedule.basePayL10N,
                    totalPayRateL10N: schedule.totalPayRateL10N
                }))
            };
        })
    );

    return jobsWithSchedules;
};
