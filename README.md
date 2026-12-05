# 🌉 SamadhanSetu — Your Personal AI Civic Guide
Deployment Link: https://samadhansetu-2.ai.studio

> *"Forums like Reddit and Quora are for discussing problems. SamadhanSetu routes them directly to the authority who fixes them."*

**SamadhanSetu** empowers everyday citizens to navigate local governance effortlessly. Instead of acting as a passive complaint drop-box, it acts as an AI civic navigator—identifying the exact responsible department, first point of contact, Citizen Charter SLA timelines, and official escalation hierarchy in **English, मराठी (Marathi), and हिंदी (Hindi)**.

---

## 🚀 Key Features & 4-Step Citizen Flow

1. **Got a Problem (Voice & Text Input):** Citizens speak or type their issue naturally in English, Marathi, or Hindi using browser-native Speech Recognition.
2. **SamadhanSetu AI Diagnosis:** Powered by **Gemini 4 Hydrogen (`gemini-4-hydrogen`)**, the system identifies the exact jurisdiction (e.g., PMC Regional Ward Office vs. Haveli Tehsil / Collectorate) and extracts the official Citizen Charter SLA.
3. **Step-by-Step Action Roadmap:** Displays required documents, statutory service timelines (e.g., 48 Hours for drainage/waterlogging, 15 Working Days for Income Certificates), and the official Appellate Escalation Ladder.
4. **One-Click Raise Complaint:** Auto-drafts a formal complaint citing Citizen Charter timelines and connects directly to the **First Point of Contact** via pre-filled email, click-to-call, or official portal routing.

---

## 🛠️ Tech Stack & Google Ecosystem

* **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons, Web Speech API (`en-IN`, `mr-IN`, `hi-IN`)
* **Backend:** Node.js (Server-side API protection & structured JSON routing)
* **AI Engine:** Google GenAI SDK (`@google/genai`) with **Gemini 4 Hydrogen (`gemini-4-hydrogen`)**
* **Database & Notifications (Architecture):** Firebase Authentication, Cloud Firestore & Firebase Cloud Messaging (FCM) for SLA deadline escalation alerts
* **Deployment:** Google Cloud Run & Google AI Studio

---

## 📊 Data Grounding & Future Roadmap

* **Current Prototype:** Grounded in verified **Pune Municipal Corporation (PMC)** regional ward directories, **Pune District Collectorate** hierarchies, and **Maharashtra Right to Public Services (RTS) Act** Citizen Charters to prevent hallucinated contact details.
* **Future Scale:** Integrating live PMC datasets into **Cloud Firestore** paired with **Vertex AI Retrieval-Augmented Generation (RAG)** across official Government Resolutions (GRs) and Citizen Charter PDFs.
