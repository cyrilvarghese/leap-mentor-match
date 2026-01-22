## **Problem Statement**

You are building a lightweight matchmaking engine that helps **study-abroad aspirants** tap into relevant alumni for paid, one-to-one guidance.

**Context**

1. A prospective student pastes their **LinkedIn profile URL**.

2. They specify:

   * **Stream / degree** they intend to pursue (e.g., “MS in Data Science”).  
   * **Target country** (e.g., “Germany”)  
   * Candidate’s current **city**

3. The tool returns exactly **three alumni** who:

   * Studied *that* stream in *that* country.

   * Had a **pre-study LinkedIn footprint most similar** to the user (skills, industry, years of experience, extracurriculars, city etc.).

4. The tool then:

   * Surfaces ways to **connect** (LinkedIn, Twitter, Résumé site).

   * Ethically sources a **personal or academic email**.

   * Generates a **high-touch, personalised outreach cold email** pitching a mentorship call.

## 

## 

## **Your Task**

Build a solution that **automates this flow** and demonstrates end-to-end value.

### **You may choose ONE of two submission tracks**

| Track | What We Expect | Must-Have Components |
| ----- | ----- | ----- |
| **1\. Working Prototype (preferred)** | Hosted web interface a non-tech recruiter/student can demo. | • Input form (LinkedIn URL, stream, country, city) • Matching logic (rule-based \+ LLM acceptable) • Result card for each alumnus (name, degree, current role, similarity score) • “Connect” CTA \+ draft email shown inline • Daily limit of 3 alumni (static) |
| **2\. Detailed Product Plan** | Architectural blueprint convincing enough that an engineer could build it tomorrow. | • End-to-end flow diagram • Data sources & APIs (LinkedIn Recruiter/Talent, People Data Labs, Crunchbase, etc.) • Matching algorithm description (vector similarity vs. rule-based) • Privacy & compliance considerations • Roll-out & success metrics |

**Scope lock:** Stream & country are user-configurable, but **alumni count fixed to 3** for this MVP

## **Duration**

**3 Hours** from the moment you open the brief. Timebox yourself—mirror real Leap sprints.

| Criterion | Signal | Weight |
| ----- | ----- | ----- |
| **Decisive Hypothesis** | Clear definition of “similarity” & “quality” metrics | 25 % |
| **User-First UX** | Can a student reach an alumnus in ≤ 3 clicks? | 20 % |
| **Technical Ingenuity** | Smart use of APIs/LLMs; ethical email discovery | 20 % |
| **Prototype Polish / Clarity of Plan** | Working demo OR unambiguous blueprint | 25 % |
| **Assumption Log & Trade-offs** | Transparent, well-reasoned | 10 % |

## **Submission**

Email a **workable link** (code or doc) \+ optional 2-min Loom demo to **add email**