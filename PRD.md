
# Product Requirements Document

## Project: Sentinel — Developer Security Scanner Platform

## 1. Product Overview

Sentinel is a developer-focused security scanning platform that helps indie developers, students, and small teams detect common security issues in their code repositories.

The platform allows users to upload or connect a codebase, run security checks, view findings in a dashboard, and receive clear explanations with suggested fixes.

The first version should focus on scanning local or uploaded repositories for exposed secrets and basic risky patterns. Later versions can add GitHub integration, dependency scanning, Dockerfile auditing, CI/CD integration, and AI-powered explanations.

## 2. Product Goal

Build a portfolio-quality cybersecurity and DevSecOps project that demonstrates:

* Full-stack application development
* Security scanning logic
* Clean architecture
* Dashboard UI
* API design
* Background job processing
* Secure handling of uploaded code
* Good documentation
* GitHub-ready project structure

The project should be useful, technically impressive, and explainable in interviews.

## 3. Target Users

### Primary User

A developer who wants to quickly check their project for leaked secrets and basic security risks before pushing to GitHub.

### Secondary Users

* Cybersecurity students
* Indie hackers
* Small development teams
* Open-source maintainers
* Recruiters or interviewers reviewing the project

## 4. Core Problem

Many developers accidentally expose sensitive data such as API keys, tokens, database URLs, private keys, and credentials in their repositories.

Existing tools can be powerful but may feel complex for beginners. Sentinel should provide a simple, visual, developer-friendly way to identify and understand security issues.

## 5. MVP Scope

The MVP should include:

1. A web dashboard
2. Repository upload or local folder scanning
3. Secret detection scanner
4. Scan results page
5. Severity classification
6. File path and line number reporting
7. Suggested remediation
8. Basic scan history
9. CLI scanner
10. Clean README and documentation

Do not build GitHub OAuth, payment, multi-user teams, or advanced AI features in the MVP unless the basic scanner and dashboard are already complete.

## 6. Main Features

### 6.1 Repository Upload

Users should be able to upload a `.zip` file containing a source code project.

Requirements:

* Accept `.zip` files only
* Extract the project safely
* Reject suspicious files or paths such as path traversal attempts
* Ignore large binary files
* Ignore common folders such as:

  * `node_modules`
  * `.git`
  * `dist`
  * `build`
  * `.next`
  * `vendor`
  * `target`
* Limit upload size to a configurable maximum, for example 20MB

### 6.2 Secret Scanner

The scanner should detect common secrets using regex and entropy-based checks.

Detect at minimum:

* Generic API keys
* JWT tokens
* AWS access key IDs
* GitHub personal access tokens
* Slack tokens
* Google API keys
* Private key blocks
* Database URLs
* Hardcoded passwords
* `.env` files containing sensitive values

Each finding should include:

* Finding ID
* Rule name
* Severity
* File path
* Line number
* Matched text preview with masking
* Explanation
* Recommended fix

Sensitive values must never be fully displayed. Mask secrets like this:

```text
sk_live_51N***************
```

### 6.3 Severity System

Use the following severity levels:

* Critical
* High
* Medium
* Low
* Info

Example classification:

* Private key block: Critical
* AWS key: Critical
* GitHub token: High
* Database URL with password: High
* Hardcoded password variable: Medium
* Suspicious high-entropy string: Low or Medium
* `.env` file found: Info or Medium depending on contents

### 6.4 Scan Dashboard

The dashboard should show:

* Total scans
* Total findings
* Findings by severity
* Latest scan status
* Most affected files
* Scan duration
* Timestamp

The UI should be clean, modern, and portfolio-ready.

### 6.5 Scan Result Page

Each scan should have a dedicated result page showing:

* Scan summary
* Severity breakdown
* List of findings
* Filter by severity
* Filter by rule
* Search by file path
* Expandable finding details
* Suggested remediation
* Copyable safe summary

### 6.6 CLI Tool

Create a CLI command so users can scan a local project from the terminal.

Example:

```bash
sentinel scan ./my-project
```

Expected CLI output:

```text
Sentinel Security Scan

Scanned files: 128
Findings: 4

[HIGH] GitHub Token
File: src/config.ts:12
Fix: Move this token into an environment variable and rotate it immediately.

[MEDIUM] Hardcoded Password
File: database/seed.ts:8
Fix: Do not store passwords directly in source code.
```

CLI requirements:

* Accept a folder path
* Run the same scanner engine as the web app
* Print human-readable results
* Support JSON output

Example:

```bash
sentinel scan ./my-project --json
```

### 6.7 Scan History

The app should store previous scans.

Each scan record should include:

* Scan ID
* Project name
* Scan status
* Created timestamp
* Completed timestamp
* Number of files scanned
* Number of findings
* Severity summary

### 6.8 Documentation

The project must include:

* README
* Setup guide
* Architecture overview
* Threat model
* Roadmap
* Example screenshots
* Demo GIF or video link placeholder
* Explanation of AI-assisted development process

## 7. Non-Goals for MVP

Do not include in the MVP:

* Payment system
* Team accounts
* GitHub OAuth
* Enterprise SSO
* Real-time collaborative scanning
* Full SAST engine
* Malware analysis
* Automatic code modification
* Browser extension
* Mobile app

These can be roadmap items.

## 8. Suggested Tech Stack

Use a modern full-stack TypeScript stack.

### Frontend

* Next.js
* TypeScript
* Tailwind CSS
* shadcn/ui
* Recharts for charts

### Backend

* Next.js API routes or separate Node.js backend
* TypeScript
* Prisma ORM
* PostgreSQL or SQLite for local MVP

### Scanner Engine

* TypeScript package inside the monorepo
* Regex-based rules
* Entropy detection
* File filtering
* Result normalization

### CLI

* Node.js
* TypeScript
* Commander.js or CAC

### DevOps

* Docker
* Docker Compose
* GitHub Actions
* ESLint
* Prettier
* Unit tests

### Testing

* Vitest
* Playwright optional for UI tests

## 9. Recommended Repository Structure

```text
sentinel/
├── apps/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── lib/
│       └── package.json
├── packages/
│   ├── scanner/
│   │   ├── src/
│   │   │   ├── rules/
│   │   │   ├── scanner.ts
│   │   │   ├── entropy.ts
│   │   │   ├── file-filter.ts
│   │   │   └── types.ts
│   │   └── package.json
│   └── shared/
│       └── src/
├── cli/
│   ├── src/
│   └── package.json
├── docs/
│   ├── architecture.md
│   ├── threat-model.md
│   └── roadmap.md
├── prisma/
│   └── schema.prisma
├── tests/
├── docker-compose.yml
├── package.json
├── README.md
└── LICENSE
```

## 10. Data Models

### Scan

```ts
type Scan = {
  id: string;
  projectName: string;
  status: "pending" | "running" | "completed" | "failed";
  createdAt: Date;
  completedAt?: Date;
  durationMs?: number;
  filesScanned: number;
  findingsCount: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  infoCount: number;
};
```

### Finding

```ts
type Finding = {
  id: string;
  scanId: string;
  ruleId: string;
  ruleName: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  filePath: string;
  lineNumber: number;
  columnStart?: number;
  columnEnd?: number;
  maskedValue?: string;
  description: string;
  recommendation: string;
  createdAt: Date;
};
```

### Rule

```ts
type Rule = {
  id: string;
  name: string;
  description: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  pattern?: RegExp;
  recommendation: string;
};
```

## 11. Scanner Rules

Implement at least these rules:

### AWS Access Key ID

Pattern:

```regex
AKIA[0-9A-Z]{16}
```

Severity: Critical

Recommendation:

Rotate the AWS key immediately, remove it from the repository, and use environment variables or a secret manager.

### GitHub Token

Pattern examples:

```regex
ghp_[A-Za-z0-9_]{36,}
github_pat_[A-Za-z0-9_]{20,}
```

Severity: High

Recommendation:

Revoke the token in GitHub settings and move secrets to environment variables.

### Google API Key

Pattern:

```regex
AIza[0-9A-Za-z\-_]{35}
```

Severity: High

Recommendation:

Restrict the API key, rotate it, and move it out of source code.

### Private Key Block

Pattern:

```regex
-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----
```

Severity: Critical

Recommendation:

Remove the private key, rotate credentials, and store keys securely.

### Database URL

Pattern should detect values like:

```text
postgres://user:password@host:5432/db
mysql://user:password@host:3306/db
mongodb+srv://user:password@cluster/db
```

Severity: High

Recommendation:

Move database URLs to environment variables and rotate the password.

### Hardcoded Password

Detect suspicious variable names:

```text
password = "..."
passwd = "..."
pwd = "..."
db_password = "..."
```

Severity: Medium

Recommendation:

Avoid storing passwords in source code. Use environment variables or a secret manager.

### JWT Token

Detect strings with three base64url sections separated by dots.

Severity: Medium or High

Recommendation:

Do not commit JWTs. Rotate the token if it is still valid.

### High Entropy String

Detect long suspicious strings with high entropy.

Severity: Low or Medium

Recommendation:

Review this value manually. It may be a secret or token.

## 12. Security Requirements

The platform itself must follow secure design.

Requirements:

* Never display full secrets
* Mask sensitive values
* Sanitize uploaded ZIP contents
* Prevent path traversal during extraction
* Limit file size and upload size
* Ignore binary files
* Do not execute uploaded code
* Delete temporary extracted files after scanning
* Validate all user inputs
* Add rate limiting if deployed publicly
* Store only masked findings
* Do not store raw uploaded repositories permanently in MVP
* Add a security disclaimer in the README

## 13. User Flow

### Web App Flow

1. User opens dashboard
2. User clicks “New Scan”
3. User uploads `.zip` project
4. App validates upload
5. App extracts and scans files
6. App stores scan result
7. User is redirected to result page
8. User reviews findings
9. User filters by severity or file
10. User follows remediation advice

### CLI Flow

1. User installs or runs CLI locally
2. User runs:

```bash
sentinel scan ./project
```

3. CLI scans local files
4. CLI prints findings
5. User optionally exports JSON result

## 14. UI Requirements

Pages to build:

### Home Page

Purpose: Explain what Sentinel does.

Sections:

* Hero section
* Short product explanation
* Feature cards
* Example finding
* Call to action: “Run a Scan”

### Dashboard Page

Purpose: Show scan history and security overview.

Components:

* Stats cards
* Severity chart
* Recent scans table
* New scan button

### New Scan Page

Purpose: Upload repository ZIP.

Components:

* Upload box
* Project name input
* Scan button
* Validation errors
* Loading state

### Scan Result Page

Purpose: Review findings.

Components:

* Scan summary
* Severity breakdown
* Finding filters
* Findings table
* Expandable details
* Recommendations

### CLI Documentation Page

Purpose: Explain how to use CLI.

Components:

* Install command
* Usage examples
* JSON output example

## 15. API Requirements

### Create Scan

```http
POST /api/scans
```

Accepts:

* Project name
* ZIP file

Returns:

* Scan ID
* Scan status

### Get All Scans

```http
GET /api/scans
```

Returns list of scans.

### Get Scan by ID

```http
GET /api/scans/:id
```

Returns:

* Scan metadata
* Findings

### Delete Scan

```http
DELETE /api/scans/:id
```

Deletes scan record and findings.

## 16. Acceptance Criteria

The MVP is complete when:

* A user can upload a ZIP project from the web app
* The app scans text files safely
* The scanner detects at least 8 types of secrets or risky patterns
* Findings show file path and line number
* Secret values are masked
* Results are saved in scan history
* A user can view a scan result page
* A user can filter findings by severity
* CLI can scan a local folder
* CLI can output normal text and JSON
* README explains setup and usage
* The project can run locally with one command
* Tests exist for scanner rules
* No uploaded code is executed
* Temporary files are cleaned after scanning

## 17. Development Milestones

### Milestone 1: Project Setup

* Create monorepo
* Set up TypeScript
* Set up Next.js
* Set up scanner package
* Set up CLI package
* Configure ESLint and Prettier

### Milestone 2: Scanner Engine

* Implement file walker
* Implement ignored folders
* Implement text file detection
* Implement secret rules
* Implement entropy detection
* Implement masking
* Add scanner unit tests

### Milestone 3: CLI

* Build `sentinel scan <path>`
* Print findings
* Add `--json` option
* Add error handling

### Milestone 4: Web Dashboard

* Build home page
* Build dashboard page
* Build new scan upload page
* Build result page
* Add severity chart and findings table

### Milestone 5: Backend and Persistence

* Set up database
* Create scan model
* Create finding model
* Implement scan API routes
* Store scan results
* Fetch scan history

### Milestone 6: Upload Scanning

* Implement ZIP upload
* Validate file type and size
* Extract safely
* Scan extracted files
* Delete temporary files
* Save results

### Milestone 7: Polish and Portfolio Readiness

* Add README
* Add architecture documentation
* Add threat model
* Add screenshots
* Add GitHub Actions
* Add Docker Compose
* Add demo seed data
* Deploy demo if possible

## 18. Future Roadmap

After MVP, add:

* GitHub repository integration
* GitHub Actions integration
* Pull request comments
* Dependency vulnerability scanning
* Dockerfile security audit
* OpenAPI security scanner
* SARIF export
* AI-generated explanations
* Organization/team support
* Authentication
* Role-based access control
* Public demo mode
* SaaS landing page
* Indonesian language support

## 19. AI Agent Instructions

When building this project, prioritize correctness, security, and clean architecture over adding many features.

Build in small, working increments.

Do not generate placeholder-only code unless clearly marked as temporary.

Every major feature should include:

* Working implementation
* Basic tests where relevant
* Error handling
* Type safety
* Documentation comments for complex logic

The scanner package should be independent from the web app so it can be reused by both the CLI and web dashboard.

Never store or print raw secrets. Always mask detected secret values.

Do not execute uploaded user code.

Use realistic sample data for demos, but never include real credentials.

## 20. Definition of Done

The project is considered done when someone can clone the repository, install dependencies, run the app locally, upload a sample project, see detected security findings, run the CLI against a local folder, and understand the architecture from the documentation.

The final GitHub repository should look professional enough to show to recruiters, internship interviewers, cybersecurity communities, and potential collaborators.
