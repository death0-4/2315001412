const TARGET_API = "http://4.224.186.213/evaluation-service/notifications";

const weightGuide = {
    placement: 3,
    result: 2,
    event: 1
};

function sortEngine(firstItem, secondItem) {
    const priorityA = weightGuide[firstItem.Type?.toLowerCase()] || 0;
    const priorityB = weightGuide[secondItem.Type?.toLowerCase()] || 0;

    if (priorityA !== priorityB) {
        return priorityB - priorityA; 
    }
    return new Date(secondItem.Timestamp) - new Date(firstItem.Timestamp);
}

async function grabPriorityNotifications() {
    try {
        console.log("Connecting to the evaluation server...");
        
        const apiResponse = await fetch(TARGET_API, {
            method: 'GET',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJuYWdlc2guY2hhdWRoYXJ5X2NzMjNAZ2xhLmFjLmluIiwiZXhwIjoxNzgxMDc2MDQ5LCJpYXQiOjE3ODEwNzUxNDksImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiI4MjhjYzc2YS02OTI0LTRiODMtOTcyMy1kY2E5ZTY4MTAzYTAiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJuYWdlc2ggY2hhdWRoYXJ5Iiwic3ViIjoiZGE1OWIzNTktNTAwNC00N2I5LWI4NDQtYzc3MmI4MTM5ZmNmIn0sImVtYWlsIjoibmFnZXNoLmNoYXVkaGFyeV9jczIzQGdsYS5hYy5pbiIsIm5hbWUiOiJuYWdlc2ggY2hhdWRoYXJ5Iiwicm9sbE5vIjoiMjMxNTAwMTQxMiIsImFjY2Vzc0NvZGUiOiJSUHNnWXQiLCJjbGllbnRJRCI6ImRhNTliMzU5LTUwMDQtNDdiOS1iODQ0LWM3NzJiODEzOWZjZiIsImNsaWVudFNlY3JldCI6IlF3aHprcE5HR1J0RlJKUWIifQ.5qXUGX_OmWKRAoq1QlTz7iGl6PxZorrxJsGNv-uZu-k' 
            }
        });

        console.log(`Server responded. Status code: ${apiResponse.status}`);

        if (!apiResponse.ok) {
            throw new Error(`API returned an error code: ${apiResponse.status}`);
        }

        const dataPayload = await apiResponse.json();
        const fullList = dataPayload.notifications || [];
        console.log(`Retrieved ${fullList.length} total raw records.`);

        const unreadOnly = fullList.filter(record => record.IsRead === undefined ? true : !record.IsRead);
        console.log(`Cleaned dataset down to ${unreadOnly.length} unread updates.`);

        unreadOnly.sort(sortEngine);
        return unreadOnly.slice(0, 10);

    } catch (failure) {
        console.error("Failed to fetch or process incoming stream:", failure.message);
        return [];
    }
}

async function runDashboard() {
    console.log("Starting notification tracking service...");
    const priorityFeed = await grabPriorityNotifications();
    
    console.log("\n=================== LIVE PRIORITY INBOX (TOP 10) ===================");
    if (priorityFeed.length === 0) {
        console.log("No pending notifications to display at this time.");
    } else {
        priorityFeed.forEach((record, index) => {
            console.log(`${index + 1}. [${record.Type?.toUpperCase()}] - ID: ${record.ID} | Timestamp: ${record.Timestamp}`);
        });
    }
}

runDashboard().catch(err => console.error("Process execution failure:", err));