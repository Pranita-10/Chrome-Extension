// This event listener ensures the script runs only after the popup's HTML content is fully loaded.
document.addEventListener('DOMContentLoaded', () => {

    // Retrieve all data stored in the local Chrome storage.
    // The 'null' argument fetches all key-value pairs.
    chrome.storage.local.get(null, (items) => {
        let totalProductiveTime = 0;
        let totalUnproductiveTime = 0;
        const websiteData = [];

        // Loop through each item (website URL) retrieved from storage.
        for (const url in items) {
            const data = items[url];

            // Check if the data is valid and contains a 'timeSpent' property.
            if (data && data.timeSpent) {
                // Classify the time based on the website's category.
                if (data.category === "productive") {
                    totalProductiveTime += data.timeSpent;
                } else if (data.category === "unproductive") {
                    totalUnproductiveTime += data.timeSpent;
                }
                
                // Push the website's data into an array for later use (e.g., sorting).
                websiteData.push({
                    url: url,
                    time: data.timeSpent,
                    category: data.category
                });
            }
        }

        // --- Display Total Times ---
        // Find the HTML elements by their IDs and update their text content.
        // We divide by 60000 to convert milliseconds to minutes and use toFixed(2) for two decimal places.
        document.getElementById('productive-time').textContent = `${(totalProductiveTime / 60000).toFixed(2)}m`;
        document.getElementById('unproductive-time').textContent = `${(totalUnproductiveTime / 60000).toFixed(2)}m`;

        // --- Sort and Display Top Websites ---
        // Sort the websiteData array in descending order based on time spent.
        websiteData.sort((a, b) => b.time - a.time);
        const websiteList = document.getElementById('website-list');

        // Loop through the top 10 websites and create a list item for each.
        websiteData.slice(0, 10).forEach(site => {
            const li = document.createElement('li');
            li.textContent = `${site.url}: ${(site.time / 60000).toFixed(2)}m (${site.category})`;
            websiteList.appendChild(li);
        });

        // --- Generate and Display Weekly Chart ---
        // Get the canvas element for the chart.
        const ctx = document.getElementById('weekly-chart').getContext('2d');

        // Create a new Chart.js bar chart.
        new Chart(ctx, {
            type: 'bar', // Specify the chart type as a bar chart.
            data: {
                // Define the labels for the x-axis (the categories).
                labels: ['Productive', 'Unproductive'], 
                datasets: [{
                    label: 'Time Spent (minutes)',
                    // Pass the calculated total productive and unproductive times as data.
                    data: [(totalProductiveTime / 60000).toFixed(2), (totalUnproductiveTime / 60000).toFixed(2)],
                    // Define the background colors for the chart bars.
                    backgroundColor: [
                        'rgba(75, 192, 192, 0.2)', // Light blue for productive.
                        'rgba(255, 99, 132, 0.2)'  // Light red for unproductive.
                    ],
                    // Define the border colors for the chart bars.
                    borderColor: [
                        'rgba(75, 192, 192, 1)',
                        'rgba(255, 99, 132, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                scales: {
                    y: {
                        // Ensure the y-axis starts at zero for accurate comparison.
                        beginAtZero: true
                    }
                }
            }
        });
    });
});