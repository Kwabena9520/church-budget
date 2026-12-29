# Church Committee Budget Approval System

A web application for church committees to submit Mid-Year and End-Year budgets, and for the Finance Team to review, approve, reject, or request revisions with comments.

Built with **React (Vite)** and designed to integrate with **AWS Cognito, DynamoDB, Lambda, and Amplify**.

🌐 **Portfolio:** [https://myportfoliokwabenayeboah.netlify.app/](https://myportfoliokwabenayeboah.netlify.app/)  
💻 **Repository:** [church-budget](https://github.com/Kwabena9520/church-budget)

## Key Features

- **Role-based access:** Committee, Finance, and Admin views
- **10 church committees:** Choir, Youth, Women's Fellowship, Men's Fellowship, Ushers, Media & Tech, Evangelism, Welfare, Children's Ministry, Maintenance
- **Two submission periods per year:** Mid-Year Thanksgiving and End-Year Thanksgiving
- **Dynamic year selector:** automatically updates each year (current year + next 9 years)
- **Line-item budgeting:** category, description, quantity, unit cost, auto-calculated totals in **Ghana Cedis (GH₵)**
- **Approval workflow:** `Submitted → Approved / Rejected / Needs Revision`
- **Edit & Resubmit:** committees can edit budgets returned as "Needs Revision" and resubmit with full review history
- **Comments & audit trail:** finance feedback visible to committees
- **Admin dashboard:** summary cards, totals by committee bar chart, all budgets table
- **CSV Export:** download budgets for Excel
- **Offline Dev Mode:** uses browser `localStorage` while AWS account is being restored

## Tech Stack

- **Frontend:** React + Vite
- **Auth:** AWS Cognito (Email login; groups: `committee`, `finance`, `admin`)
- **Database:** AWS DynamoDB (`Budgets` table + `StatusIndex` GSI)
- **Backend:** AWS Lambda + Function URL *(planned/ready to deploy)*
- **Hosting:** AWS Amplify Hosting *(planned)*

## Getting Started

```bash
npm install
npm run dev