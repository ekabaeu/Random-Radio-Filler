(function() {
    // Find all radio buttons and group them by name
    const radioGroups = {};
    document.querySelectorAll('input[type="radio"]').forEach(radio => {
        if (radio.name) {
            if (!radioGroups[radio.name]) {
                radioGroups[radio.name] = [];
            }
            radioGroups[radio.name].push(radio);
        }
    });

    // For each group, randomly select and check one radio button
    let filledCount = 0;
    for (const name in radioGroups) {
        const group = radioGroups[name];
        const randomIndex = Math.floor(Math.random() * group.length);
        group[randomIndex].checked = true;
        filledCount++;
    }

    // Simple notification
    if (filledCount > 0) {
        alert(`Berhasil mengisi ${filledCount} kelompok radio button secara acak!`);
    }
})();