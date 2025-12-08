document.getElementById('fillButton').addEventListener('click', () => {
    // Show loading indicator
    const button = document.getElementById('fillButton');
    const loading = document.getElementById('loading');
    button.style.display = 'none';
    loading.style.display = 'block';
    
    // Execute content script
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        chrome.scripting.executeScript({
            target: {tabId: tabs[0].id},
            files: ['content.js']
        });
    });
});