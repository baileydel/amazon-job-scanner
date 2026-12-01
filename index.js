import { fetchJobsWithSchedules, getAdded, getRemoved, updateCurrentJobs } from './jobManager.js';
import { loginBot, sendMessageToUser } from './discord.js'; // Using sendMessageToUser
import { trackedSites, searchLocation } from './config.js'; // Site IDs and location come from .env

// Helper function to get the current time in a readable format
const getCurrentTime = () => {
    const now = new Date();
    return now.toLocaleTimeString(); // Format the time as HH:MM:SS
};

// Function to check if a site is tracked
const isTrackedSite = (siteIds) => {
    if (trackedSites.length === 0) return true; // No TRACKED_SITES set: every site counts
    return siteIds.some(siteId => trackedSites.includes(siteId.toLowerCase())); // Compare in lowercase to handle case differences
};

// Function to detect changes in jobs and schedules
const detectJobs = async () => {
    let newJobs;
    try {
        newJobs = await fetchJobsWithSchedules(); // Fetch new job data with schedules
    } catch (error) {
        // Keep the previous job list and try again on the next poll
        console.error(`[${getCurrentTime()}] Could not fetch jobs: ${error.message}`);
        return;
    }

    // Call getAdded and getRemoved
    const addedJobs = getAdded(newJobs);
    const removedJobs = getRemoved(newJobs);

    let messageBuilder = ''; // String builder for concatenating messages

    // Track and notify for added jobs and schedules
    if (addedJobs.length > 0) {
        addedJobs.forEach(job => {
            const time = getCurrentTime(); // Get the current time
            let consoleMessage = `Site ID(s): ${job.siteIds.join(', ')} | ${job.scheduleCount} Shifts Available | Location: ${job.city}, ${job.state} | ${time}\n`;
            consoleMessage += `Job Link: ${job.jobLink}\n`;

            if (job.schedulesAdded.length > 0) {
                consoleMessage += `  Added Schedules:\n`;
                job.schedulesAdded.forEach(schedule => {
                    consoleMessage += `    Schedule ID: ${schedule.scheduleId}, Hours: ${schedule.hoursPerWeek}\n`;
                });
            }
            if (job.schedulesRemoved.length > 0) {
                consoleMessage += `  Removed Schedules:\n`;
                job.schedulesRemoved.forEach(schedule => {
                    consoleMessage += `    Removed Schedule - Schedule ID: ${schedule.scheduleId}, Hours: ${schedule.hoursPerWeek}\n`;
                });
            }
            consoleMessage += '-----------------------------------------------------\n';

            console.log(consoleMessage); // Always print to console

            // If the job belongs to a tracked site, build a message to send to the user
            if (isTrackedSite(job.siteIds)) {
                messageBuilder += consoleMessage;
            }
        });
    }

    // Track and notify for removed jobs
    if (removedJobs.length > 0) {
        removedJobs.forEach(job => {
            const time = getCurrentTime(); // Get the current time
            let consoleMessage = `Job Removed - Site ID(s): ${job.siteIds.join(', ')} | Location: ${job.city}, ${job.state} | ${time}\n`;

            console.log(consoleMessage); // Always print to console

            // If the job belongs to a tracked site, build a message to send to the user
            if (isTrackedSite(job.siteIds)) {
                messageBuilder += consoleMessage;
            }
        });
    }

    // Send the concatenated message if there are any updates for tracked sites
    if (messageBuilder.length > 0) {
        sendMessageToUser(messageBuilder);
    }

    // Update the current job list after the comparison
    updateCurrentJobs(newJobs);
};

// Main function to run the job detection every minute
const startJobDetection = async () => {
    await loginBot(); // Log in the Discord bot before starting detection
    console.log(`Searching within ${searchLocation.distance} mi of ${searchLocation.lat}, ${searchLocation.lng}`);
    console.log('Starting job detection...');
    detectJobs(); // Initial job detection

    setInterval(() => {
        detectJobs(); // Detect jobs every minute
    }, 60000); // 1 minute interval (60000 ms)
};

// Start the job detection system
startJobDetection();
