/* ---------- Content: roles, roadmaps, projects, questions ---------- */
const TRAITS = ['num', 'code', 'art', 'people', 'words', 'order', 'probe'];

const QUIZ = [
  ['Spotting a pattern in a messy table of numbers', 'num'],
  ['Making a small program or automation that saves time', 'code'],
  ['Deciding how a screen, poster or reel should look', 'art'],
  ['Talking a hesitant person into trying something', 'people'],
  ['Explaining a hard idea in simple words', 'words'],
  ['Checking work step by step until nothing is missed', 'order'],
  ['Finding the loophole in a rule, game or system', 'probe'],
  ['Working out which of two plans gives the better return', 'num'],
  ['Fixing why something technical stopped working', 'code'],
  ['Redesigning an app you find annoying to use', 'art'],
  ['Being the one who coordinates a group to get it done', 'people'],
  ['Writing a post or caption people actually read', 'words'],
  ['Keeping records, plans and deadlines in order', 'order'],
  ['Digging until you know the real cause of a problem', 'probe']
];
const QUIZ_SCALE = ['Not me', 'A little', 'Yes', 'Love it'];

/* Weeks 7–12 are the same for every role and plug into the other tabs. */
const COMMON_WEEKS = [
  'Build project 1|Pick the starter project in Proof of work and set up your workspace|Finish a rough working version. Done beats perfect|Write a README: the problem, your approach, the result, what you learned',
  'Build project 2|Start the intermediate project in Proof of work|Get feedback from one person who works in the field|Fix the top three issues they point out',
  'Publish your proof|Publish both projects with a public link (GitHub, Behance, Drive or a blog)|Write a LinkedIn post explaining one project in plain words|Add both projects to your resume in Resume lab',
  'Resume and profile|Complete your resume in Resume lab and reach a score of 80 or more|Update your LinkedIn headline, About and Featured sections with your projects|Ask two people to proofread your resume',
  'Apply with a system|Shortlist 20 openings and save them in Applications|Tailor your resume to each job description with JD match before applying|Send 5 referral requests using the message templates',
  'Interview ready|Practise 10 common and 10 role questions in Interview gym|Write 4 STAR stories from your projects and college life|Complete 3 aptitude sprints with 70% or more'
];
const PHASES = ['Foundation', 'Core skills', 'Build proof', 'Get hired'];

const ROLES = [
{ id: 'data', code: 'DA', name: 'Data Analyst', tag: 'Turn raw numbers into decisions', w: [3,2,1,0,1,2,2],
  day: 'Pull and clean data with SQL and spreadsheets|Build dashboards that track what the business cares about|Explain what changed and why to people who do not read charts',
  skills: 'SQL, Excel, Power BI, Tableau, Python, pandas, Statistics, Data cleaning, Data visualisation, Dashboards',
  titles: 'Data Analyst, MIS Executive, Reporting Analyst, Junior BI Analyst',
  hire: 'IT services, banks and fintech, e-commerce, consulting, analytics firms',
  hubs: 'Kaggle Learn|https://www.kaggle.com/learn|SQLBolt|https://sqlbolt.com|Microsoft Learn|https://learn.microsoft.com',
  weeks: [
    'Spreadsheets that think|Learn lookups, IF logic and pivot tables in Excel or Google Sheets|Clean a messy dataset: duplicates, blanks, wrong formats|Build a pivot summary with one chart from a public dataset',
    'SQL basics|Write SELECT, WHERE, ORDER BY and LIMIT queries|Practise GROUP BY with COUNT, SUM and AVG|Solve 15 beginner SQL problems on a practice site',
    'Joins and statistics|Join two and three tables with INNER and LEFT JOIN|Learn mean, median, spread and outliers using real data|Answer 5 business questions from a sample sales database',
    'Python for data|Learn Python basics: lists, loops, functions|Load and explore a CSV file with pandas|Filter, group and merge data with pandas',
    'Charts that answer questions|Build your first report in Power BI or Tableau Public|Learn which chart fits which question|Recreate a public dashboard you admire',
    'Dashboards and storytelling|Build a one-page dashboard with filters and KPIs|Write a 5-line insight summary for a non-technical manager|Present your dashboard aloud in 3 minutes and record it'],
  projects: [
    'Sales health check|Take a public retail sales dataset, clean it in Excel or SQL, and answer: what sells, where, and when does it dip?|Analysed 10,000+ retail orders in SQL and Excel to identify the 3 product lines driving 60% of revenue',
    'City cost-of-living dashboard|Collect public rent or food-price data for 5 Indian cities and build an interactive Power BI or Tableau dashboard with filters|Built an interactive Power BI dashboard comparing rent trends across 5 cities with 4 filters, published publicly',
    'Customer churn study|Use a public telecom churn dataset: explore it in pandas, find the top churn drivers, and write a one-page recommendation memo|Identified 3 leading churn drivers from 7,000 customer records using pandas and proposed retention actions in a one-page memo'],
  qs: [
    'What is the difference between WHERE and HAVING in SQL?|WHERE filters rows before grouping; HAVING filters groups after aggregation. Give a tiny example.',
    'How would you handle missing values in a dataset?|Ask why they are missing first. Then drop, fill (median or mode) or flag, and say how the choice affects the result.',
    'Explain INNER JOIN and LEFT JOIN with an example.|INNER keeps only matches; LEFT keeps every row from the left table with NULLs where there is no match.',
    'Sales dropped 15% last month. How do you investigate?|Structure it: confirm the data, split by product, region, channel and time, compare with last year, then form a hypothesis.',
    'Which chart would you use for a trend, a comparison and a share?|Line for trend, bar for comparison, stacked bar (or a pie for 2–3 parts) for share. Say why.',
    'Tell me about a dataset you worked on and what you found.|Use your project: the question, the cleaning you did, one finding, and what someone could do with it.'] },

{ id: 'web', code: 'WD', name: 'Frontend Developer', tag: 'Build what people see and tap', w: [0,3,3,0,0,1,1],
  day: 'Turn designs into responsive pages with HTML, CSS and JavaScript|Connect screens to APIs and handle loading and errors|Fix bugs across browsers and screen sizes',
  skills: 'HTML, CSS, JavaScript, React, Git, Responsive design, REST APIs, TypeScript, Tailwind CSS, Debugging',
  titles: 'Frontend Developer, Web Developer, UI Developer, React Developer (trainee)',
  hire: 'Startups, IT services, product companies, agencies, freelance clients',
  hubs: 'freeCodeCamp|https://www.freecodecamp.org|MDN Web Docs|https://developer.mozilla.org|The Odin Project|https://www.theodinproject.com',
  weeks: [
    'HTML and CSS foundations|Build a page with semantic HTML: headings, lists, forms|Style it with CSS: box model, flexbox and grid|Make the page responsive for mobile with media queries',
    'JavaScript basics|Learn variables, functions, arrays and objects|Change the page with the DOM and handle click events|Build a to-do list that saves to localStorage',
    'Git and a real workflow|Learn git add, commit, branch and push|Host a site free on GitHub Pages or Netlify|Use browser DevTools to inspect and debug',
    'Working with APIs|Learn fetch, promises and async/await|Build a weather or movie search app using a public API|Handle loading, empty and error states properly',
    'React fundamentals|Learn components, props and state|Use useState and useEffect in a small app|Add routing with React Router across 3 pages',
    'Polish like a professional|Learn accessibility basics: labels, contrast, keyboard use|Raise a page\'s Lighthouse score above 90|Clone one section of a real website as closely as you can'],
  projects: [
    'Personal portfolio site|Design and build a responsive portfolio that shows your projects, hosted on a free domain|Built and deployed a responsive portfolio site with HTML, CSS and JavaScript scoring 95+ on Lighthouse',
    'API-powered app|Build a React app that searches a public API (movies, recipes, jobs) with filters and saved favourites|Developed a React app consuming a REST API with search, filters and persistent favourites, used by 30+ classmates',
    'Local business website|Build a real site for a shop, tutor or NGO near you, with a contact form and a map link|Delivered a live website for a local business with a mobile-first enquiry form that now receives weekly leads'],
  qs: [
    'What is the difference between let, const and var?|Scope (block vs function), reassignment and hoisting. Say which you use by default and why.',
    'Explain the CSS box model.|Content, padding, border, margin, and how box-sizing: border-box changes the width calculation.',
    'What happens when you type a URL and press Enter?|DNS lookup, connection, request, server response, then the browser parses HTML, CSS and JS and renders. Keep it in order.',
    'What are state and props in React?|Props come from the parent and are read-only; state is owned by the component and triggers a re-render when it changes.',
    'How do you make a website responsive?|Fluid layouts (flex and grid), relative units, media queries, responsive images, and testing on real widths.',
    'Walk me through a bug you fixed.|Pick one from your project: symptom, how you narrowed it down, the cause, the fix, what you would do earlier next time.'] },

{ id: 'backend', code: 'SD', name: 'Software Developer', tag: 'Write the logic behind the product', w: [1,3,0,0,0,2,2],
  day: 'Write and test features in Java or Python|Design database tables and APIs other teams rely on|Read existing code, fix bugs and review pull requests',
  skills: 'Java, Python, Data structures, Algorithms, SQL, OOP, REST APIs, Git, Spring Boot, Problem solving',
  titles: 'Software Engineer (trainee), Associate Developer, Java Developer, Python Developer',
  hire: 'IT services majors, product companies, startups, technology arms of banks',
  hubs: 'CS50|https://cs50.harvard.edu|LeetCode|https://leetcode.com|roadmap.sh|https://roadmap.sh',
  weeks: [
    'One language, properly|Pick Java or Python and learn syntax, loops and functions|Learn classes, objects and the four OOP ideas|Solve 20 easy problems on a coding practice site',
    'Core data structures|Learn arrays, strings and hash maps through problems|Learn stacks, queues and linked lists|Understand time complexity and Big-O with examples',
    'Algorithms that get asked|Practise sorting and binary search|Learn recursion and basic tree traversal|Solve 15 more problems while timing yourself',
    'Databases|Design tables with keys and relationships|Write joins, subqueries and indexes in SQL|Learn normalisation and when to break it',
    'Build an API|Learn how HTTP and REST work|Build CRUD endpoints with Spring Boot, Flask or FastAPI|Connect the API to a database and test it with Postman',
    'Engineering habits|Use Git branches and pull requests|Write unit tests for your API|Revise operating system and networking basics for interviews'],
  projects: [
    'Command-line expense manager|Build a command-line app with file or SQLite storage to add, list and summarise expenses|Built a command-line expense manager in Python with SQLite storage and 15 unit tests',
    'REST API for a library or hostel|Build a CRUD API with authentication, a relational database and API documentation|Designed and built a REST API with JWT authentication and 12 endpoints using Spring Boot and MySQL',
    'URL shortener with analytics|Build a URL shortener with click counts and rate limiting, and deploy a live demo|Deployed a URL shortener handling 1,000+ redirects with click analytics and rate limiting'],
  qs: [
    'Explain the four pillars of OOP with examples.|Encapsulation, abstraction, inheritance, polymorphism. One real-world example each, not definitions.',
    'What is the difference between an array and a linked list?|Memory layout, access time O(1) vs O(n), insert and delete cost. Say when you would choose each.',
    'How does a hash map work?|A hash function picks a bucket; collisions are handled by chaining or probing; lookups are O(1) on average.',
    'What is the difference between a process and a thread?|A process has its own memory; threads share memory inside a process. Mention context-switch cost.',
    'What are ACID properties in a database?|Atomicity, consistency, isolation, durability. Tie each to a bank-transfer example.',
    'Find the second largest number in an array. Talk me through it.|Think aloud: clarify duplicates, one pass with two variables, O(n) time, edge cases.'] },

{ id: 'cyber', code: 'CS', name: 'Cybersecurity Analyst', tag: 'Spot attacks before they become incidents', w: [1,2,0,0,1,2,3],
  day: 'Monitor alerts in a SIEM and decide what is real|Investigate suspicious logins, emails and network traffic|Write clear incident notes and escalate when needed',
  skills: 'Networking, Linux, SIEM, Log analysis, Incident response, Vulnerability assessment, OWASP Top 10, Wireshark, Firewalls, Threat intelligence',
  titles: 'SOC Analyst L1, Security Analyst, Information Security Associate, GRC Analyst (trainee)',
  hire: 'Managed security providers, banks, IT services, consulting firms, large enterprises',
  hubs: 'TryHackMe|https://tryhackme.com|PortSwigger Web Security Academy|https://portswigger.net/web-security|OWASP|https://owasp.org',
  weeks: [
    'Networking foundations|Learn the OSI and TCP/IP models with real examples|Understand IP addressing, DNS, DHCP and common ports|Capture and read traffic in Wireshark',
    'Linux and the command line|Learn file navigation, permissions and processes in Linux|Practise grep, awk and pipes to search logs|Set up a Linux virtual machine as your home lab',
    'Security fundamentals|Learn the CIA triad, authentication and encryption basics|Study common attacks: phishing, malware, brute force, DDoS|Complete a beginner path on a hands-on security lab site',
    'Web and vulnerability basics|Learn the OWASP Top 10 with one example each|Try SQL injection and XSS in a legal practice lab only|Run an Nmap scan against a machine in your own lab',
    'Blue team skills|Learn what a SIEM does and how alerts are triaged|Analyse Windows and Linux logs for failed logins|Map 5 attack techniques to the MITRE ATT&CK framework',
    'Incident response|Learn the incident response lifecycle|Investigate a sample phishing email: headers, links, attachments|Write a one-page incident report from a practice scenario'],
  projects: [
    'Home SOC lab|Set up a free SIEM such as Wazuh on virtual machines, generate failed logins and build a detection rule|Built a home SOC lab with Wazuh SIEM and 2 endpoints; wrote 5 detection rules for brute force and privilege misuse',
    'Phishing analysis write-ups|Analyse 5 phishing samples from public feeds and publish your header, URL and attachment analysis|Published 5 phishing analysis reports covering header forensics, URL reputation and indicators of compromise',
    'Vulnerability assessment report|Scan a deliberately vulnerable lab machine you own, rank the findings by risk, and write a professional report with fixes|Assessed a lab network with Nmap and OpenVAS, reporting 12 findings ranked by CVSS with remediation steps'],
  qs: [
    'What is the CIA triad?|Confidentiality, integrity, availability. Give one control and one attack for each.',
    'What is the difference between a vulnerability, a threat and a risk?|A weakness, something that can exploit it, and likelihood times impact. Tie all three to one example.',
    'How would you investigate a suspected phishing email?|Headers and sender domain, links (without clicking), attachments in a sandbox, who else received it, then contain and report.',
    'What happens in a TCP three-way handshake?|SYN, SYN-ACK, ACK, and how a SYN flood abuses it.',
    'What is the difference between IDS and IPS?|IDS detects and alerts; IPS sits inline and blocks. Mention false positives.',
    'You see 500 failed logins followed by one success on an account. What do you do?|Likely a brute force that worked: check the source IP, disable or reset the account, check what was accessed, escalate, document.'] },

{ id: 'cloud', code: 'CL', name: 'Cloud & DevOps Engineer', tag: 'Keep software running and shipping', w: [1,2,0,1,0,3,2],
  day: 'Deploy and monitor applications on AWS, Azure or Google Cloud|Automate builds and releases with pipelines|Respond to alerts and fix what broke',
  skills: 'Linux, AWS, Azure, Docker, Kubernetes, CI/CD, Git, Bash scripting, Networking, Terraform, Monitoring',
  titles: 'Cloud Support Associate, DevOps Engineer (trainee), Site Reliability trainee, System Engineer',
  hire: 'IT services, cloud partners, SaaS startups, product companies',
  hubs: 'AWS Skill Builder|https://skillbuilder.aws|Microsoft Learn|https://learn.microsoft.com|roadmap.sh|https://roadmap.sh',
  weeks: [
    'Linux and networking|Learn Linux files, users, permissions and services|Understand IP, DNS, HTTP and load balancers|Write 3 small Bash scripts that automate a task',
    'Cloud foundations|Create a free-tier account and learn the core services|Launch a virtual machine and host a web page on it|Learn IAM users, roles and least privilege',
    'Storage, databases and cost|Use object storage to host a static site|Set up a managed database and connect to it|Set a billing alert and learn how cloud pricing works',
    'Containers|Learn what Docker is and why teams use it|Write a Dockerfile for a small app and run it|Use Docker Compose to run an app with a database',
    'CI/CD|Learn Git branching and pull requests|Build a GitHub Actions pipeline that tests and builds|Deploy automatically on every push to main',
    'Infrastructure as code and monitoring|Create a server with Terraform instead of clicking|Learn Kubernetes basics: pods, deployments, services|Add monitoring and an alert for when your app goes down'],
  projects: [
    'Static site on the cloud|Host a website on object storage with a CDN and HTTPS, and draw the architecture|Deployed a static website on AWS S3 and CloudFront with HTTPS and documented the architecture',
    'Dockerised app with CI/CD|Containerise a web app and build a GitHub Actions pipeline that tests, builds and deploys it|Built a CI/CD pipeline with GitHub Actions and Docker, reducing deployment from manual steps to a single push',
    'Infrastructure as code stack|Provision a network, server and database with Terraform, add monitoring, and write a teardown guide|Provisioned a 3-tier environment with Terraform and added uptime monitoring with alerting'],
  qs: [
    'What is the difference between IaaS, PaaS and SaaS?|Who manages what. Give one example of each that you have actually used.',
    'What is Docker, and how is a container different from a virtual machine?|Containers share the host kernel and start in seconds; VMs carry a full OS. Mention image vs container.',
    'Explain CI/CD in simple words.|Every code change is automatically built, tested and released in small safe steps. Describe your own pipeline.',
    'A website is down. How do you troubleshoot?|DNS, network, server, app or database? Check in that order: ping or curl, service status, logs, recent changes.',
    'What is a load balancer?|It spreads traffic across servers, health-checks them and removes failed ones. Mention scaling.',
    'How do you keep cloud credentials secure?|No keys in code, IAM roles, least privilege, MFA, rotation and a secrets manager.'] },

{ id: 'qa', code: 'QA', name: 'QA / Software Tester', tag: 'Find the bug before the customer does', w: [0,1,0,0,1,3,3],
  day: 'Read requirements and write test cases|Test features by hand and report bugs clearly|Automate repeat checks with Selenium or Playwright',
  skills: 'Manual testing, Test cases, Bug reporting, SDLC, STLC, Selenium, API testing, Postman, SQL, Jira, Automation testing',
  titles: 'QA Engineer, Test Engineer, Software Tester, QA Analyst',
  hire: 'IT services, product companies, fintech, gaming and e-commerce firms',
  hubs: 'Test Automation University|https://testautomationu.applitools.com|Postman Learning Center|https://learning.postman.com|roadmap.sh|https://roadmap.sh',
  weeks: [
    'Testing fundamentals|Learn SDLC, STLC and where testing fits|Understand test levels and types: smoke, regression, UAT|Learn the bug life cycle, and severity vs priority',
    'Test design|Write test cases for a login page|Apply boundary value analysis and equivalence partitioning|Write a short test plan for a food-delivery app',
    'Real bug hunting|Test a public demo website and log 10 bugs|Write bug reports with steps, expected and actual results|Learn Jira basics or use a free bug tracker',
    'API and database testing|Learn HTTP methods and status codes|Test a public API with Postman and write assertions|Write SQL queries to verify data',
    'Automation basics|Learn Java or Python basics for automation|Automate a login test with Selenium or Playwright|Learn locators and waits, and why tests go flaky',
    'Framework and process|Organise tests with the Page Object Model|Run your tests in a GitHub Actions pipeline|Learn Agile ceremonies and how QA works in a sprint'],
  projects: [
    'Test suite for a real app|Pick a popular app, write 50 test cases and a test plan, and log the bugs you find|Authored a test plan and 50 test cases for an e-commerce app, reporting 14 defects with reproduction steps',
    'API test collection|Build a Postman collection with automated assertions for a public API and run it from the command line|Created a Postman collection with 30 automated API checks, executed through Newman in CI',
    'UI automation framework|Automate 10 end-to-end flows with Selenium or Playwright using the Page Object Model and CI reports|Built a Selenium automation framework with Page Object Model covering 10 end-to-end flows with HTML reports'],
  qs: [
    'What is the difference between severity and priority?|Severity is impact on the system; priority is how soon to fix. Give an example that is high on one and low on the other.',
    'Write test cases for a login page.|Cover valid, invalid, empty, boundary, security (SQL injection, lockout), usability and session cases.',
    'What is regression testing and when do you do it?|Re-testing existing features after a change. Explain what you would automate first.',
    'What goes into a good bug report?|Title, steps, expected vs actual, environment, evidence, severity. A stranger should be able to reproduce it.',
    'What is the difference between verification and validation?|Building the product right vs building the right product.',
    'How would you test a pen, or a lift?|Show structure: functional, boundary, stress, usability, safety. They are testing how you think.'] },

{ id: 'uiux', code: 'UX', name: 'UI/UX Designer', tag: 'Make products easy and good to use', w: [0,1,3,2,1,1,1],
  day: 'Talk to users and map what they struggle with|Sketch flows and design screens in Figma|Test designs with people and refine',
  skills: 'Figma, Wireframing, Prototyping, User research, Usability testing, Design systems, Typography, Information architecture, Visual design, Interaction design',
  titles: 'UI/UX Designer, Product Designer (junior), UX Research Associate, Visual Designer',
  hire: 'Startups, design agencies, product companies, design studios inside IT services',
  hubs: 'Figma Learn|https://help.figma.com|Laws of UX|https://lawsofux.com|Nielsen Norman Group|https://www.nngroup.com',
  weeks: [
    'Design foundations|Learn layout, spacing, contrast and visual hierarchy|Learn typography and colour basics|Recreate 3 app screens in Figma to train your eye',
    'Figma skills|Learn frames, auto layout and components|Build a small component library: buttons, inputs, cards|Create a clickable prototype of a 4-screen flow',
    'Understanding users|Learn how to run a user interview|Interview 5 people about one everyday problem|Write personas and a problem statement from your notes',
    'Flows and wireframes|Map a user flow from start to goal|Sketch low-fidelity wireframes on paper and in Figma|Learn common UX laws and usability heuristics',
    'Testing and iteration|Run a usability test with 3 people on your prototype|List the issues by severity and fix the top ones|Learn accessibility basics: contrast, tap targets, labels',
    'Case-study thinking|Study 3 strong portfolio case studies and note their structure|Write the story of your project: problem, process, outcome|Get a critique from a working designer and revise'],
  projects: [
    'Redesign a daily-use screen|Pick one frustrating screen (a booking flow, a college portal), document the problems and redesign it with reasons|Redesigned a college portal\'s fee-payment flow, reducing steps from 9 to 5, validated with 5 usability tests',
    'End-to-end app case study|Research, wireframe, design and test a small app for a real problem around you|Designed a hostel mess-feedback app end to end: 8 interviews, 20 screens and a tested Figma prototype',
    'Design system starter|Build a mini design system in Figma with colours, type, 15 components and usage notes|Created a Figma design system with 15 documented components and applied it across a 12-screen product'],
  qs: [
    'Walk me through your design process.|Use a real project: understand, define, explore, test, refine. Show decisions, not just steps.',
    'What is the difference between UI and UX?|UX is how it works and feels across the journey; UI is the visual and interactive layer. Give an example where good UI hid bad UX.',
    'How do you handle feedback you disagree with?|Ask for the underlying concern, bring evidence from user tests, stay open. Give a real instance.',
    'Critique an app you use every day.|Pick one flow: what works, what fails, who it fails for, and one fix with its trade-off.',
    'How do you know a design is successful?|Task completion, time, errors, drop-off and what users say. Tie it to a goal.',
    'Why did you make this specific decision in your portfolio?|Know every choice in your case study: the alternatives you considered and why you rejected them.'] },

{ id: 'marketing', code: 'DM', name: 'Digital Marketer', tag: 'Get the right people to notice and act', w: [2,0,2,2,3,0,1],
  day: 'Plan and run campaigns on search and social|Write posts, ads and emails and test what works|Track results and report what to change',
  skills: 'SEO, Google Ads, Meta Ads, Content marketing, Social media marketing, Google Analytics, Email marketing, Copywriting, Keyword research, Canva',
  titles: 'Digital Marketing Executive, SEO Executive, Social Media Executive, Performance Marketing trainee',
  hire: 'Agencies, D2C brands, startups, edtech, e-commerce',
  hubs: 'Google Skillshop|https://skillshop.withgoogle.com|HubSpot Academy|https://academy.hubspot.com|Google Search Central|https://developers.google.com/search',
  weeks: [
    'Marketing basics|Learn the funnel: awareness, consideration, conversion|Study how 3 brands you like win customers|Learn to define a target audience and a value proposition',
    'SEO|Learn how search engines rank pages|Do keyword research for one topic with free tools|Write and optimise one blog post: title, headings, meta description',
    'Social media and content|Plan a 2-week content calendar for one page|Design 6 posts in Canva and write the captions|Learn what reach, engagement and saves tell you',
    'Paid ads|Learn how Google Ads and Meta Ads auctions work|Set up a practice search campaign with keywords and ad copy|Learn CPC, CTR, conversion rate, CPA and ROAS',
    'Analytics and email|Set up Google Analytics on a free site and read the reports|Build a simple email sequence of 3 mails|Learn A/B testing through one real example',
    'Proof and certification|Complete a free Google or HubSpot marketing certification|Run a tiny real campaign for a page, club or shop|Write a one-page results report with what you would change'],
  projects: [
    'Grow a real page|Run an Instagram or LinkedIn page on one niche for 30 days and document growth every week|Grew a niche Instagram page from 0 to 800 followers in 30 days with a 6% engagement rate',
    'SEO blog experiment|Publish 5 optimised articles on a free blog and track impressions and rankings in Search Console|Published 5 SEO articles reaching 2,000 search impressions in 6 weeks; ranked 2 keywords on page one',
    'Campaign for a local business|Plan and run a small-budget ad campaign for a local shop or event and report the cost per lead|Planned and ran a ₹2,000 Meta Ads campaign for a local business, generating 45 leads at ₹44 per lead'],
  qs: [
    'What is the difference between SEO and SEM?|Earned vs paid search visibility; time horizon and cost. Say when you would use each.',
    'Which metrics would you track for an Instagram campaign?|It depends on the goal: reach for awareness, engagement and saves for consideration, clicks and conversions for sales.',
    'What are CTR, CPC and ROAS?|Define each with its formula and what a change in each tells you.',
    'How would you market a new café near a college with ₹10,000?|Audience, offer, channels (reels, local creators, Google Business Profile), measurement. Show how you prioritise.',
    'What is a marketing funnel?|Stages from awareness to purchase to loyalty, with one tactic for each stage.',
    'Tell me about a campaign you liked and why it worked.|Pick a recent one: the audience insight, the message, the channel, and the result if it is public.'] },

{ id: 'ba', code: 'BA', name: 'Business Analyst', tag: 'Turn business problems into clear requirements', w: [2,0,0,3,2,2,2],
  day: 'Talk to stakeholders and write down what they need|Map processes and find where time or money leaks|Work with tech teams so the right thing gets built',
  skills: 'Requirements gathering, Excel, SQL, Process mapping, User stories, Stakeholder management, Agile, Documentation, Power BI, Problem solving',
  titles: 'Business Analyst (junior), Associate Analyst, Operations Analyst, Management Trainee',
  hire: 'Consulting firms, IT services, banks, e-commerce and logistics companies',
  hubs: 'SWAYAM|https://swayam.gov.in|SQLBolt|https://sqlbolt.com|Microsoft Learn|https://learn.microsoft.com',
  weeks: [
    'How businesses work|Learn revenue, cost, margin and unit economics|Break down how one company you know makes money|Learn to write a clear problem statement',
    'Excel for analysis|Master lookups, pivot tables and conditional logic|Build a small model with assumptions and scenarios|Clean and summarise a public dataset',
    'Requirements|Learn how to run a stakeholder interview|Write user stories with acceptance criteria|Draft a short business requirements document for an app feature',
    'Process and data|Draw an as-is and a to-be process flowchart|Learn SQL basics: SELECT, JOIN, GROUP BY|Answer 5 business questions with SQL',
    'Agile delivery|Learn Scrum roles, ceremonies and the backlog|Prioritise a backlog using MoSCoW|Create wireframes for one feature with a free tool',
    'Structured thinking|Practise 5 guesstimates and write down your approach|Solve 3 simple business cases with a framework|Present one recommendation in 5 slides'],
  projects: [
    'Process improvement study|Map a real process (canteen ordering, library issue), measure the delays and propose a redesigned flow|Mapped a campus canteen ordering process and proposed changes projected to cut waiting time by 30%',
    'Requirements pack for an app feature|Write a requirements document, user stories, acceptance criteria and wireframes for a feature you would add to a popular app|Authored a requirements pack with 18 user stories, acceptance criteria and wireframes for a payments feature',
    'Business dashboard with recommendations|Analyse a public business dataset in Excel or Power BI and present 3 recommendations to a mock client|Analysed 2 years of sales data in Power BI and presented 3 recommendations in a 5-slide client deck'],
  qs: [
    'What does a business analyst do?|The bridge between a business need and the solution: elicit, document, validate. Use one example.',
    'How do you gather requirements from a stakeholder who is unclear?|Ask about goals and pain, show examples or wireframes, restate what you heard, confirm in writing.',
    'What is a user story? Write one.|As a [user], I want [goal] so that [benefit], plus acceptance criteria.',
    'How many cups of tea are sold in Bengaluru in a day?|A guesstimate: population, segments, cups per person, sanity check. The process matters more than the number.',
    'A company\'s profit is falling. How do you analyse it?|Profit is revenue minus cost. Split each into its drivers, find what changed, then form and test a hypothesis.',
    'How do you prioritise when everything is urgent?|Impact vs effort, MoSCoW, and agreeing the trade-offs with stakeholders.'] },

{ id: 'sales', code: 'BD', name: 'Sales & Business Development', tag: 'Find customers and open doors', w: [1,0,0,3,2,0,0],
  day: 'Research and contact potential customers|Run discovery calls and demos|Follow up, handle objections and close',
  skills: 'Communication, Lead generation, Cold calling, CRM, Negotiation, Prospecting, Presentation, Objection handling, B2B sales, Relationship building',
  titles: 'Business Development Executive, Sales Development Representative, Inside Sales Associate, Relationship Manager',
  hire: 'SaaS startups, edtech, banks and insurance, real estate, FMCG',
  hubs: 'HubSpot Academy|https://academy.hubspot.com|SWAYAM|https://swayam.gov.in',
  weeks: [
    'How selling works|Learn the sales funnel from lead to close|Understand B2B vs B2C, and inside vs field sales|Study one product deeply and write who buys it and why',
    'Prospecting|Build a list of 30 ideal customers for a product|Learn to find decision-makers on LinkedIn|Write a cold email and a cold LinkedIn message',
    'Conversations|Learn discovery questions and active listening|Write and rehearse a 30-second pitch|Practise 10 mock cold calls with a friend and record them',
    'Objections and closing|List the 8 most common objections and your reply to each|Learn simple closing and follow-up techniques|Role-play a full call from opening to next step',
    'Tools and numbers|Learn CRM basics with a free CRM|Understand targets, conversion rates and pipeline|Track a mock pipeline of 20 leads for a week',
    'Real selling|Sell something real: event tickets, a service, a club membership|Run 3 demos or pitches to real people|Write what worked, what failed, and your numbers'],
  projects: [
    'Sell something real|Take on a real target (event tickets, a freelancer\'s service, a fundraiser) and document your funnel|Generated ₹40,000 in ticket sales for a college fest by pitching to 120 prospects at a 22% conversion rate',
    'Outbound campaign for a startup|Volunteer to run cold outreach for a small startup: build a list, send messages, book meetings|Ran a 3-week outbound campaign for a SaaS startup: 150 prospects, 18 replies and 6 demos booked',
    'Sales playbook|Write a playbook for one product: ideal customer, pitch, objections, email templates, call script|Created a sales playbook with call scripts and objection handling, adopted by a 4-member campus sales team'],
  qs: [
    'Sell me this pen.|Do not list features. Ask what they need first, position the pen to that need, then ask for the sale.',
    'How do you handle rejection?|A real story, what you learned, and how many attempts you kept making. Show resilience with numbers.',
    'How would you respond to "it is too expensive"?|Acknowledge, find the real concern, reframe to value and the cost of not solving it, offer options.',
    'Why sales?|Concrete motives: you enjoy persuading, you are competitive, you like measurable results. Back it with something you sold.',
    'How would you find leads for our product?|Define the ideal customer, the sources (LinkedIn, referrals, events), the outreach sequence, and how you would measure it.',
    'Tell me about a time you persuaded someone.|STAR format. Emphasise how you understood their side first.'] },

{ id: 'content', code: 'CW', name: 'Content Writer', tag: 'Write what people actually read', w: [0,0,2,1,3,1,1],
  day: 'Research topics and write articles, scripts or posts|Edit for clarity, accuracy and search|Work with design and marketing to publish on schedule',
  skills: 'Writing, Editing, SEO writing, Research, Copywriting, Content strategy, Storytelling, Proofreading, Social media, WordPress',
  titles: 'Content Writer, Copywriter (junior), Content Executive, Technical Writer (trainee)',
  hire: 'Agencies, media, edtech, SaaS companies, D2C brands',
  hubs: 'HubSpot Academy|https://academy.hubspot.com|Google Search Central|https://developers.google.com/search|Hemingway Editor|https://hemingwayapp.com',
  weeks: [
    'Clear writing|Learn to write short sentences in active voice|Rewrite 3 confusing articles at half the length|Write 300 words daily for a week on one subject',
    'Structure and research|Learn outlines: hook, body, takeaway|Research a topic from 5 credible sources and note them|Write a 1,000-word explainer with your sources linked',
    'Writing for search|Learn search intent and keyword placement|Write titles and meta descriptions for 5 topics|Optimise your explainer for one keyword',
    'Copy that sells|Learn headline formulas and calls to action|Write 5 ad copies and 3 emails for one product|Rewrite a real landing page and explain your changes',
    'Formats|Write a LinkedIn post, a reel script and a newsletter on one idea|Learn the basics of editing and proofreading|Draft with an AI tool, then edit hard in your own voice',
    'Publish and pitch|Publish 3 pieces on a free blog or LinkedIn|Build a simple portfolio page with your best samples|Pitch 5 publications, brands or agencies with samples'],
  projects: [
    'Niche blog or newsletter|Publish 8 pieces on one niche over 4 weeks and track readers|Wrote and published 8 long-form articles on personal finance for students, reaching 1,500 readers in a month',
    'Brand content pack|Create a full content pack for a real or mock brand: 2 blogs, 5 posts, 3 emails, 1 landing page|Produced an 11-piece content pack for a D2C brand covering blog, social, email and landing page copy',
    'Before-and-after rewrites|Rewrite 5 real web pages or emails and show before and after with your reasoning|Rewrote 5 SaaS landing pages with documented rationale, cutting word count by 40% while sharpening the offer'],
  qs: [
    'How do you research a topic you know nothing about?|Primary sources first, expert interviews, cross-checking facts, then an outline before writing.',
    'What makes a good headline?|Specific, a clear benefit, honest. Offer two versions of a headline on the spot.',
    'How do you write for SEO without hurting readability?|Start with intent, answer early, use keywords naturally, structure well.',
    'How do you use AI tools in your writing?|As a drafting and research aid; you fact-check, restructure and add voice. Be honest about it.',
    'How do you handle heavy edits to your work?|Separate ego from text, ask for the reason, learn the pattern. Give an example.',
    'Edit this sentence to be clearer.|Cut filler, use active voice, put the point first. Talk through your edits.'] },

{ id: 'finance', code: 'FA', name: 'Finance & Accounts Analyst', tag: 'Keep the numbers true and useful', w: [3,0,0,1,0,3,1],
  day: 'Record and reconcile transactions|Prepare reports, budgets and GST or TDS workings|Analyse costs and explain variances',
  skills: 'Accounting, Tally, Excel, GST, TDS, Financial statements, Reconciliation, Financial analysis, Budgeting, MIS reporting',
  titles: 'Accounts Executive, Finance Associate, Junior Financial Analyst, Audit Assistant',
  hire: 'CA firms, corporate finance teams, banks, shared service centres, startups',
  hubs: 'SWAYAM|https://swayam.gov.in|Zerodha Varsity|https://zerodha.com/varsity',
  weeks: [
    'Accounting foundations|Revise the accounting equation, debits and credits|Pass journal entries for 20 common transactions|Understand how the three financial statements link',
    'Excel for finance|Master lookups, pivot tables and SUMIFS|Build a monthly expense and cash-flow tracker|Learn clean formatting and error checks for models',
    'Accounting software|Learn company setup, vouchers and ledgers in Tally|Record a month of sample transactions|Generate a trial balance, P&L and balance sheet',
    'Tax and compliance basics|Learn how GST works: input credit, returns and invoices|Learn TDS basics and the common sections|Do a bank reconciliation from a sample statement',
    'Financial analysis|Calculate key ratios for a listed company|Read one annual report and summarise it in a page|Compare two companies in the same sector',
    'Reporting and modelling|Build a simple 3-year revenue and cost forecast|Create an MIS report with variance analysis|Present your findings in a 5-slide summary'],
  projects: [
    'Books for a small business|Maintain a month of books for a real shop or a detailed mock: vouchers, GST working, reconciliation, statements|Maintained complete books for a retail shop in Tally for one month, including GST workings and bank reconciliation',
    'Company analysis report|Analyse 3 years of financials of a listed Indian company and write a 3-page report with ratios|Analysed 3 years of financial statements of a listed FMCG company, computing 12 ratios and a peer comparison',
    'Budget and forecast model|Build an Excel model for a small business with assumptions, scenarios and a dashboard|Built a 3-scenario budget and forecast model in Excel with a summary dashboard for a small business'],
  qs: [
    'What are the three financial statements and how are they linked?|P&L, balance sheet, cash flow. Profit flows into equity and cash; show one link clearly.',
    'What is the difference between accounts payable and receivable?|Owed by you vs owed to you, and where each sits on the balance sheet.',
    'What is working capital?|Current assets minus current liabilities, and why too much or too little is a problem.',
    'Explain input tax credit under GST.|GST paid on purchases offsets GST collected on sales; mention the conditions for claiming it.',
    'What is depreciation and why is it charged?|Spreading an asset\'s cost over its useful life. Mention straight-line vs written-down value.',
    'How would you do a bank reconciliation?|Match book and bank entries, list timing differences and errors, adjust and document.'] }
];

const HR_QS = [
  'Tell me about yourself.|Present, past, future in 90 seconds: what you are doing now, two proof points, why this role.',
  'Why should we hire you?|Match three things in the job description to three pieces of evidence from your projects.',
  'What are your strengths?|Pick two the role needs and prove each with a short example.',
  'What is your biggest weakness?|A real one that is not fatal for the role, plus what you are doing about it.',
  'Why do you want to work here?|Something specific about the company\'s product or work, and how it fits your direction.',
  'Where do you see yourself in five years?|Growth in skill and responsibility in this field. Avoid "in your chair" and "running my own startup".',
  'Tell me about a time you failed.|STAR: own it, do not blame, end with what you changed afterwards.',
  'Describe a conflict in a team and how you handled it.|Listen first, focus on the goal, the specific step you took, the outcome.',
  'Tell me about a time you led something.|Leadership without a title counts: organising a fest, a group project, a study circle.',
  'How do you handle pressure or tight deadlines?|A real instance: how you prioritised, what you cut, what you delivered.',
  'You have a gap after graduation. What were you doing?|Be honest and brief, then show what you built or learned in that time.',
  'What are your salary expectations?|Give a researched range for the role and city, and say you are flexible for the right learning.',
  'Are you willing to relocate or work shifts?|Answer honestly. If yes, say so plainly; if conditional, state the condition politely.',
  'Why this field when your degree is in something else?|Tell the switch story: the trigger, what you did to learn, and your proof.',
  'What do you know about our company?|Product, customers, one recent news item, and one thing you would like to learn there.',
  'Do you have any questions for us?|Always yes: ask what the first 90 days look like, which tools the team uses, or how success is measured.'
];

const VERBS = 'achieved,analysed,analyzed,automated,built,collaborated,conducted,created,cut,delivered,deployed,designed,developed,drove,engineered,generated,grew,identified,implemented,improved,increased,launched,led,maintained,managed,mapped,optimised,optimized,organised,organized,planned,presented,produced,published,ran,reduced,researched,resolved,saved,solved,streamlined,tested,trained,won,wrote,authored,assessed,provisioned,migrated,integrated,configured,monitored,investigated,documented,negotiated,pitched,rewrote,redesigned,prototyped,audited,reconciled,prepared,recorded,coordinated,mentored,taught,founded,secured,scaled,shipped,debugged,refactored,visualised,visualized,modelled,forecasted,compiled,drafted,edited,executed,handled,supported,volunteered,raised,sold,closed,surveyed,interviewed,evaluated,validated,restructured,established,initiated,spearheaded,accelerated,boosted,completed,cleaned,collected,calculated,compared,captured,coded,contributed,converted,crafted,curated,defined,demonstrated,detected,diagnosed,drew,earned,enabled,explored,extracted,facilitated,filed,fixed,formulated,gathered,guided,hosted,illustrated,introduced,learned,measured,merged,moderated,onboarded,operated,outlined,performed,processed,programmed,proposed,qualified,ranked,reached,recommended,reported,reviewed,scheduled,scraped,scripted,served,set,simplified,sourced,standardised,standardized,structured,studied,summarised,summarized,tracked,translated,triaged,troubleshot,updated,upgraded,used,verified,wireframed,worked'.split(',');
const WEAK = ['responsible for', 'worked on', 'helped with', 'helped in', 'hardworking', 'hard working', 'team player', 'duties included', 'involved in', 'participated in', 'good communication skills', 'quick learner', 'passionate about', 'self-motivated', 'detail-oriented', 'go-getter'];
const STOP = new Set('a,an,the,and,or,but,if,then,else,for,to,of,in,on,at,by,with,from,as,is,are,was,were,be,been,being,this,that,these,those,it,its,we,our,you,your,they,their,he,she,will,shall,can,could,should,would,may,might,must,have,has,had,do,does,did,not,no,yes,any,all,some,such,more,most,other,than,so,very,also,just,about,into,over,under,per,etc,who,what,which,when,where,how,why,us,i,me,my,am,up,out,able,across,within,including,include,includes,required,requirements,requirement,preferred,plus,good,strong,excellent,ability,skills,skill,experience,experienced,knowledge,understanding,work,working,job,role,roles,team,teams,company,candidate,candidates,looking,join,responsibilities,qualifications,years,year,months,degree,bachelor,bachelors,graduate,graduates,fresher,freshers,apply,location,salary,ctc,lpa,day,days,time,full,part,type,position,opportunity,ideal,well,need,needs,new,one,two,three,using,use,used,based,like,etc.,must-have,nice,high,key,ensure,help,make,related,relevant,various,along,basic,hands-on,minimum,least,either,both,while,during,each,every,own,get,take,provide,provides,support,learn,learning,environment,fast-paced,business,clients,client,customers,customer,projects,project,tasks,daily,india,office,hybrid,remote,onsite,immediate,joiner,joiners,b.tech,btech,b.e,bsc,bca,mca,mba,b.com,bcom,any,stream,passed,batch'.split(','));

const TEMPLATES = [
  ['Referral request (LinkedIn)', 'Hi {person},\n\nI\'m {me}, a {degree} graduate working towards a {target} role. I saw the {role} opening at {company} and I think my work matches it. I recently {proof}.\n\nWould you be open to referring me, or pointing me to the right person? I\'ve attached my resume and can share anything else you need. Thank you for reading this.'],
  ['Cold message to a recruiter', 'Hi {person},\n\nI applied for the {role} role at {company}. Three quick reasons I\'m a fit:\n1. {proof}\n2. My skills match the JD: {skills}\n3. I can join immediately.\n\nMy resume is attached. Could I get 10 minutes of your time this week?\n\nThanks,\n{me}'],
  ['Follow-up after applying (7 days)', 'Hi {person},\n\nI applied for the {role} position at {company} on {date} and wanted to check whether there is an update. I\'m still very interested, and happy to share work samples or complete an assignment.\n\nThank you,\n{me}'],
  ['Thank-you after an interview', 'Hi {person},\n\nThank you for the conversation today about the {role} role. I enjoyed learning how the team works, and it made me more keen to join {company}.\n\nIf you need anything else from me, I\'m happy to send it across.\n\nRegards,\n{me}'],
  ['Asking for feedback after a rejection', 'Hi {person},\n\nThank you for letting me know about the {role} decision. I\'d value one or two things I could improve for next time. Even a line would help.\n\nI\'d like to stay in touch for future openings at {company}.\n\nRegards,\n{me}']
];

const TIPS = [
  'Recruiters skim. Put your strongest project in the top third of your resume.',
  'A rejection is data. Log it, note one lesson, send the next application.',
  'Tailor the top five skills on your resume to each job description.',
  'One referral request beats twenty cold applications. Send one today.',
  'Projects are your experience. Describe them like jobs: what you did, with what, and the result.',
  'Follow up once after seven days. Polite persistence gets read.',
  'Say your answer aloud. What sounds fine in your head often runs three minutes long.',
  'Numbers make bullets believable: how many, how fast, how much better.',
  'Apply in the first three days of a posting whenever you can.',
  'Small daily effort compounds. Thirty focused minutes today is enough.'
];
