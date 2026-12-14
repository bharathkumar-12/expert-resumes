/**
 * keywords.js — a curated list of skills and tools, with the other ways people
 * write them. "Name|alias|alias". Matching happens on normalised text (see
 * jobmatch.js), so write aliases the way they appear after normalisation:
 * lowercase, ".js" folded into the word ("vue.js" → "vuejs"), no punctuation
 * except + # /.
 */
const RAW = `
JavaScript|js|ecmascript|es6
TypeScript|ts
HTML|html5
CSS|css3
Sass|scss
Tailwind CSS|tailwind|tailwindcss
React|reactjs|react js
Next.js|nextjs
Redux
Vue|vuejs|vue 3
Nuxt|nuxtjs
Pinia
Angular|angularjs
Svelte|sveltekit
jQuery
Node.js|nodejs|node
Express|expressjs
NestJS
Deno
Bun
GraphQL|apollo
REST|restful|rest api|rest apis
WebSockets|websocket
Webpack
Vite
Storybook
Jest
Vitest
Cypress
Playwright
Selenium
Testing Library
Accessibility|a11y|wcag|aria
Responsive design
Design systems|design system
Figma
Python
Django
Flask
FastAPI
Java
Spring|spring boot
Kotlin
Swift
SwiftUI
Objective-C
C++|cpp
C#|csharp
.NET|dotnet|asp.net
Go|golang
Rust
Ruby
Ruby on Rails|rails
PHP
Laravel
Scala
R programming
SQL
PostgreSQL|postgres
MySQL
SQLite
MongoDB|mongo
Redis
Elasticsearch
DynamoDB
Firebase
Supabase
Prisma
Kafka
RabbitMQ
Snowflake
BigQuery
Spark|apache spark
Hadoop
Airflow
dbt
Tableau
Power BI|powerbi
Looker
Excel|microsoft excel
Google Analytics
AWS|amazon web services
Azure
GCP|google cloud
Docker
Kubernetes|k8s
Terraform
Ansible
Jenkins
GitHub Actions
GitLab CI
CI/CD|ci cd|continuous integration|continuous delivery|continuous deployment
Git
Linux
Bash|shell scripting
Serverless
Microservices|microservice
Machine learning|ml
Deep learning
Data science
Data analysis|data analytics
Data engineering
Statistics
TensorFlow
PyTorch
Pandas
NumPy
NLP|natural language processing
LLM|llms|large language models
Computer vision
Agile
Scrum
Kanban
Jira
Confluence
Product management
Product strategy
Roadmap|roadmaps|roadmapping
User research
UX|user experience
UI|user interface
Wireframing|wireframes
Prototyping
A/B testing|ab testing
Project management
Program management
Stakeholder management|stakeholders
Cross-functional|cross functional
Leadership
Mentoring|mentorship|mentor
Coaching
Team management|people management
Hiring|recruiting|recruitment
Onboarding
Communication|communicating
Collaboration|collaborate
Negotiation
Problem solving|problem-solving
Presentation|presentations
Public speaking
Technical writing|documentation
Budgeting|budget management
Forecasting
Financial modelling|financial modeling
Financial analysis
Accounting
Auditing|audit
Bookkeeping
QuickBooks
SAP
Payroll
Compliance
Risk management
Sales
Business development
Account management
Customer success
Customer service|customer support
CRM
Salesforce
HubSpot
Marketing
Digital marketing
Content marketing
Content strategy
SEO
SEM
Email marketing
Social media
Copywriting
Brand strategy|branding
Analytics
Market research
Supply chain
Logistics
Operations
Process improvement|process optimization
Lean
Six Sigma
Quality assurance|qa
Security|cybersecurity|information security
OWASP
Penetration testing
Performance optimization|performance optimisation|web performance
Observability
Monitoring
Incident response
On-call|oncall
API design|api development
Code review|code reviews
Test-driven development|tdd
Unit testing|unit tests
End-to-end testing|e2e|end to end testing
Open source|open-source
Infrastructure as code|iac
Teaching|training
Research
`;

export const SKILL_DICTIONARY = RAW.trim()
  .split('\n')
  .map((line) => {
    const [name, ...aliases] = line.split('|');
    return { name: name.trim(), aliases: aliases.map((a) => a.trim()).filter(Boolean) };
  });

/** Everyday and job-ad boilerplate words that say nothing about fit. */
export const STOP_WORDS = new Set(`
a about above across after again all also am an and any are as at be because been before being between both but by can could did do does doing
down during each either else etc even every few for from further get had has have having he her here hers him his how however if in into is it its
just let like may me might more most much must my no nor not now of off on once one only or other our ours out over own per same shall she should
so some such than that the their theirs them then there these they this those through to too under until up upon us use used using very via was we
were what when where whether which while who whom why will with within without would yet you your yours
ability able abilities applicant applicants apply applying benefits bonus candidate candidates career careers company companies culture
day days degree department diverse diversity doing duties effectively employer employment environment equal essential excellent
experience experiences expected expectations familiarity flexible full fulltime good great growth hire hiring highly ideal including
include includes individual individuals join joining knowledge location looking make making manager many need needs new next
offer opportunity opportunities part parttime people perform plus position positions preferred pride proven provide providing
qualifications qualified qualities range related relevant remote required requirements requirement responsibilities responsibility responsible
role roles salary seeking skills skilled strong successful support supporting take team teams time understanding understand
want weeks well within work worked working works world year years
`.split(/\s+/).filter(Boolean));
