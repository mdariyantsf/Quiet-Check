Quiet Check
Because silence can be an emergency.
Quiet Check is a winter-safety monitoring prototype built around a simple idea: some people who may need help do not always reach out. Rather than relying only on emergency calls, Quiet Check provides a workflow for recording check-ins, considering personal vulnerability and weather severity, and identifying situations that may deserve attention from trusted contacts.
Live demo: https://quiet-check.vercel.app
Source code: https://github.com/mdariyantsf/Quiet-Check
The problem
During severe winter weather, older adults, people living alone, and people with medical conditions or special needs may be more vulnerable. Some may not contact others when they are uncomfortable or need assistance.
Quiet Check explores a proactive approach: record relevant information, conduct a check-in, and use a transparent rule-based score to help prioritize follow-up.
What it does
Person profiles: Record a person's name, age, optional phone number, whether they live alone, medical-condition/special-needs status, and optional notes.
Trusted contacts: Add family members, neighbors, or volunteers, with optional phone and email details.
Check-in workflow: Select a weather-severity level, create a check-in message, and record a reply or mark the check-in as missed.
Rule-based risk scoring: Combine age, living situation, medical needs, selected weather severity, time since the last response, previous missed check-ins, and response-text keywords.
Explainable results: Display a risk score, risk level, contributing reasons, and a suggested alert priority.
Dashboard: Review saved people, trusted-contact counts, and the latest recorded check-in result.
How the risk engine works
Quiet Check uses a custom, rule-based scoring system. It does not use a generic chatbot or an external AI API.
The current scoring logic considers:
Age-related vulnerability
Whether the person lives alone
Medical-condition or special-needs status
A manually selected weather-severity value (1–10)
Time since the last recorded response
Previous missed check-ins
Reassuring or concerning keywords in the entered response
The engine returns a score from 0 to 100, assigns a low, medium, high, or critical level, and provides textual reasons for the result. It also calculates whether an alert should be indicated and which contact priority is suggested.
The keyword-based response analysis currently includes English and Bengali terms. This is a simple prototype rule set, not a validated medical or emergency assessment.
Important prototype limitations
Quiet Check is currently a demonstration prototype, not a production emergency-response service.
Check-in messages are displayed in the interface; the application does not currently send SMS, email, or push notifications.
A response is entered manually by the person operating the demo ("type as them"); it is not received directly from the monitored person.
Weather severity is selected manually. The application does not currently fetch live weather data.
Alert results show whom the operator should consider notifying; contacts are not automatically contacted.
Data is stored in the browser's local storage. It is not backed by a server database and does not automatically synchronize across devices or browsers.
There is no user authentication or multi-user access control in the current prototype.
Because of these limitations, do not rely on Quiet Check for real-world emergency monitoring or urgent decisions. The risk score is an experimental prioritization aid and must not be treated as a diagnosis or confirmation that someone is safe or in danger. For an actual emergency, contact local emergency services and the person's trusted support network directly.
For demo use, enter fictional sample information rather than sensitive personal information.
Built with
Next.js 14
React 18
TypeScript
Tailwind CSS
uuid
Vercel for deployment
Run locally
Requirements
Node.js (LTS recommended)
npm
Setup
git clone https://github.com/mdariyantsf/Quiet-Check.git
cd Quiet-Check
npm install
npm run dev
Open http://localhost:3000 in your browser.
To create and run a production build:
npm run build
npm run start
Main application pages
/ — Project homepage
/dashboard — Saved people and latest check-in summaries
/profile — Add a vulnerable-person profile
/contacts?personId=<person-id> — Manage trusted contacts for a person
/checkin?personId=<person-id> — Run the check-in and risk-assessment workflow
Future development
Potential next steps include:
Integrating a reliable weather-data source
Delivering check-ins through a real communication channel
Sending notifications to trusted contacts with consent and appropriate safeguards
Adding secure server-side storage, authentication, and access controls
Improving multilingual response understanding and testing the scoring rules with domain experts
Conducting usability and accessibility testing with the intended communities
License
No license has been specified for this repository yet. All rights remain with the respective copyright holder unless a license is added.
