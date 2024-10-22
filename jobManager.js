import { fetchJobCards, fetchSchedulesForJob } from './fetchJobs.js';

let oldJobs = []; // Store the old jobs inside jobManager

// Function to compare schedules and get added schedules
const getAddedSchedules = (oldSchedules, newSchedules) => {
    const oldScheduleIds = oldSchedules.map(schedule => schedule.scheduleId);
    return newSchedules.filter(schedule => !oldScheduleIds.includes(schedule.scheduleId));
};

// Function to compare schedules and get removed schedules
const getRemovedSchedules = (oldSchedules, newSchedules) => {
    const newScheduleIds = newSchedules.map(schedule => schedule.scheduleId);
    return oldSchedules.filter(schedule => !newScheduleIds.includes(schedule.scheduleId));
};

// Function to get jobs that were added or had schedules added
export const getAdded = (newJobs) => {
    return newJobs.map(newJob => {
        const oldJob = oldJobs.find(job => job.jobId === newJob.jobId);
        if (!oldJob) {
            // Job was added
            return { ...newJob, schedulesAdded: newJob.schedules, schedulesRemoved: [] };
        }

        // Job already existed, check for schedule changes
        const schedulesAdded = getAddedSchedules(oldJob.schedules, newJob.schedules);
        if (schedulesAdded.length > 0) {
            return { ...newJob, schedulesAdded, schedulesRemoved: [] };
        }

        return null; // No changes for this job
    }).filter(job => job !== null); // Remove nulls (jobs without changes)
};

// Function to get jobs that were removed or had schedules removed
export const getRemoved = (newJobs) => {
    return oldJobs.map(oldJob => {
        const newJob = newJobs.find(job => job.jobId === oldJob.jobId);
        if (!newJob) {
            // Job was removed
            return { ...oldJob, schedulesAdded: [], schedulesRemoved: oldJob.schedules };
        }

        // Job still exists, check for schedule changes
        const schedulesRemoved = getRemovedSchedules(oldJob.schedules, newJob.schedules);
        if (schedulesRemoved.length > 0) {
            return { ...oldJob, schedulesAdded: [], schedulesRemoved };
        }

        return null; // No changes for this job
    }).filter(job => job !== null); // Remove nulls (jobs without changes)
};

// Function to update the oldJobs with newJobs after comparison
export const updateOldJobs = (newJobs) => {
    oldJobs = [...newJobs]; // Update the internal oldJobs after comparison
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
