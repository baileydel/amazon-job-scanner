import { fetchJobCards, fetchSchedulesForJob } from './fetchJobs.js';

let currentJobs = []; // Store the current jobs inside jobManager

// Function to compare schedules and get added schedules
const getAddedSchedules = (currentSchedules, newSchedules) => {
    const currentScheduleIds = currentSchedules.map(schedule => schedule.scheduleId);
    return newSchedules.filter(schedule => !currentScheduleIds.includes(schedule.scheduleId));
};

// Function to compare schedules and get removed schedules
const getRemovedSchedules = (currentSchedules, newSchedules) => {
    const newScheduleIds = newSchedules.map(schedule => schedule.scheduleId);
    return currentSchedules.filter(schedule => !newScheduleIds.includes(schedule.scheduleId));
};

// Function to get jobs that were added or had schedules added/removed
export const getAdded = (newJobs) => {
    return newJobs.map(newJob => {
        const currentJob = currentJobs.find(job => job.jobId === newJob.jobId);

        if (!currentJob) {
            // Job was added, so all schedules are new
            return { ...newJob, schedulesAdded: newJob.schedules, schedulesRemoved: [], jobLink: newJob.jobLink };
        }

        // Job exists, check for schedule changes
        const schedulesAdded = getAddedSchedules(currentJob.schedules, newJob.schedules);
        const schedulesRemoved = getRemovedSchedules(currentJob.schedules, newJob.schedules);

        if (schedulesAdded.length > 0 || schedulesRemoved.length > 0) {
            return { ...newJob, schedulesAdded, schedulesRemoved, jobLink: newJob.jobLink };
        }

        return null; // No changes for this job
    }).filter(job => job !== null); // Remove nulls (jobs without changes)
};

// Function to get jobs that were removed
export const getRemoved = (newJobs) => {
    return currentJobs.filter(currentJob => {
        const newJob = newJobs.find(job => job.jobId === currentJob.jobId);
        return !newJob; // Job is removed
    });
};

// Function to update the currentJobs with newJobs after comparison
export const updateCurrentJobs = (newJobs) => {
    currentJobs = [...newJobs]; // Update the internal currentJobs after comparison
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
