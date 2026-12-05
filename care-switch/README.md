# CARE SWITCH

CARE SWITCH is a hackathon prototype for discovering hospitals and exploring alternative care options, initially focused on Bengaluru, Karnataka.

## Features
- Search hospitals by name, speciality, doctor name or diagnostic test
- Filter by common specialities
- Hospital profile with sample doctor profiles and facilities
- Demo doctor availability statuses
- Smart Care Switch alternative suggestions
- Demo appointment request saved in browser LocalStorage
- Responsive design for mobile and desktop

## Run locally
Because the site loads `data/hospitals.json`, run it through a local web server:
1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

Do not open `index.html` directly with a `file://` URL.

## Deploy
This is a static HTML/CSS/JavaScript website. It can be deployed on Vercel or GitHub Pages. No build command is required. For Vercel, use the repository root (`.`) as the output directory if requested.

## Important prototype disclaimer
Hospital names are examples of Bengaluru facilities, but doctor names, qualifications, availability, timings and appointment slots in `data/hospitals.json` are illustrative sample data and are not verified or live. Contact details are intentionally not invented. Appointment requests are saved only in the visitor's browser LocalStorage and are not sent to a hospital. Verify all information with hospitals before any real-world use. This prototype does not provide medical diagnosis or emergency triage. In an emergency in India, call 112 or local emergency services.

## Team collaboration
For a beginner team, nominate one integration lead to manage the main GitHub repository. Other members should work on separate branches or separate files, commit frequently, and ask the integration lead to review before merging.
