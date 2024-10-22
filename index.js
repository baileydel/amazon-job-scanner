import { fetchJobsWithSchedules, getAdded, getRemoved, updateOldJobs } from './jobManager.js';

// Function to detect changes in jobs
const detectJobs = async () => {
    const newJobs = await fetchJobsWithSchedules(); // Fetch new job data with schedules

    // Call getAdded and getRemoved
    const addedJobs = getAdded(newJobs);
    const removedJobs = getRemoved(newJobs);

    // Print added jobs
    if (addedJobs.length > 0) {
        console.log('Added jobs:', addedJobs);
    } else {
        console.log('No jobs were added.');
    }

    // Print removed jobs
    if (removedJobs.length > 0) {
        console.log('Removed jobs:', removedJobs);
    } else {
        console.log('No jobs were removed.');
    }

    // Update the old job list after the comparison
    updateOldJobs(newJobs);
};

// Main function to run the job detection every minute
const startJobDetection = () => {
    console.log('Starting job detection...');
    detectJobs(); // Initial job detection

    setInterval(() => {
        detectJobs(); // Detect jobs every minute
    }, 60000); // 1 minute interval (60000 ms)
};

// Start the job detection system
startJobDetection();