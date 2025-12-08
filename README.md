# Random Radio Filler

A Chrome extension that automatically fills all radio button groups on a webpage with random selections.

## Description

Random Radio Filler is a lightweight Chrome extension designed to help users quickly fill out forms containing radio button groups. When activated, the extension identifies all radio button groups on the current webpage and randomly selects one option from each group. This is particularly useful for:

- Testing forms
- Quickly filling out surveys
- Demonstrating form functionality
- Randomizing selections in multiple-choice questionnaires

## Features

- Automatically detects all radio button groups on a webpage
- Randomly selects one option from each group
- Simple one-click activation
- Lightweight and fast
- Works on all websites
- Clean, modern interface

## Installation
1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked"
5. Select the folder containing this extension's files

## Usage

1. Navigate to any webpage containing radio button groups
2. Click the Random Radio Filler extension icon in the Chrome toolbar
3. Click the "Jalankan Pengisian Acak" (Run Random Fill) button
4. The extension will automatically fill all radio button groups with random selections
5. A notification will confirm how many groups were filled

## How It Works

The extension works in three simple steps:

1. **Detection**: Finds all radio buttons on the page and groups them by their `name` attribute
2. **Selection**: Randomly selects one radio button from each group
3. **Activation**: Checks the selected radio buttons and displays a completion notification

## Files

- `manifest.json` - Extension configuration and metadata
- `popup.html` - User interface for the extension popup
- `popup.js` - Handles user interactions and triggers the content script
- `content.js` - Contains the core logic for finding and filling radio buttons

## Permissions

- `activeTab`: To access the currently active tab when the extension is used
- `scripting`: To inject and execute the content script on webpages
- `host_permissions`: To run on all websites (`<all_urls>`)

## Privacy

This extension does not collect, store, or transmit any personal data. All processing happens locally on your device, and no information is sent to external servers.

