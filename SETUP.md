# HP UAV Technology Group – Insights: setup

This package gives visitors an independent, mobile-friendly survey. It includes a local results viewer for JSON exports. Visitors do not enter credentials; Firebase assigns an anonymous technical identity in the background. The survey stores the visitor device’s calendar date, answers and an anonymous identity, not a name or company. Written responses may contain identifying information, and dates can enable identification when combined with other records. Firebase and hosting providers may process connection data; review your organization's privacy requirements before publishing.

## 1. Set up Firebase

Use a separate Firebase project/database for this survey. The included config.js comes from the previous poll and points at its existing Firebase project: replace it with your new web app configuration. Do not overwrite your existing database's rules: the supplied rules deny other application paths and would break the old poll.

1. In Firebase, create a project and register a web app. Create a Realtime Database in locked mode, and enable Authentication > Sign-in method > Anonymous.
2. Copy your web app's Firebase configuration into config.js, including the Realtime Database databaseURL from the database screen. No administrator password or service account key belongs in this file. Firebase web configuration is public; database rules protect the data.
3. In the new database's Rules tab, paste database-rules.json and publish it. These rules allow an authenticated anonymous visitor to create one response under their own identity, and prevent app clients from reading responses. They do not prevent abuse or validate every answer; do not use this as a secure election. Firebase console access is controlled through your Google/Firebase permissions.
4. Firebase may limit anonymous account creation, simultaneous connections or usage, particularly on shared networks. Test with several phones on the actual lab network and check your project's quotas.

## 2. Publish on GitHub Pages

1. Create a new GitHub repository. Upload index.html, style.css, app.js, config.js, hp-logo.webp and the two TTF files to the repository root. Do not upload exports containing responses. The results files can stay on your own computer.
2. In repository Settings > Pages, deploy from the main branch and root folder. Use the resulting HTTPS address as the survey link.
3. Add the GitHub Pages domain (for example YOUR-USERNAME.github.io) to Firebase Authentication > Settings > Authorized domains.
4. Create a QR code pointing to the exact GitHub Pages survey URL, and test the code with a phone. A QR code cannot be made until the final address is known.
5. Test a complete response, offline/error behavior, and the Firebase export before inviting visitors. A given browser's anonymous Firebase identity can submit once. Another browser, device or cleared browser data can submit again; this is not duplicate-proof. For another respondent on a shared device, use a fresh private browser session.

## 3. Review results

1. In Firebase Realtime Database, select the insightsResponses node and choose Export JSON. You can also export the whole database. Keep exports private.
2. On your computer, keep results.html, results.js, style.css, the logo and the two font files together. Open results.html and choose the downloaded JSON. Filtering and charts run locally in your browser. Use Download CSV to export individual responses for further analysis. The viewer does not upload data.
3. The date comes from the visitor’s device and may be inaccurate if its clock is incorrect. No submission time is stored. Dates and written comments can enable identification. Manage and delete stored data according to your organization's retention policy.

Notes: Question 1 requires all six unique ranks. If Other does not apply, rank it last. Question 2 requires one choice; 'do not currently use' is mutually exclusive with other choices. Question 3 accepts zero or more unique, consecutive ranks from 1, plus the independent production-technology checkbox. Text questions are optional. The rules enforce write-once access and a date field, but not the complete survey structure or protection against automated spam.
