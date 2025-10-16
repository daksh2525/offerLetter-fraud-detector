# Offer Fraud Detector

AI-powered internship offer letter fraud detection system.  
Detects suspicious or fake internship offer letters using a combination of **rule-based checks** and **AI/Gemini analysis**.

---

## Features

- Extracts text from **PDF** and **images** (OCR)  
- Rule-based scoring for suspicious keywords and patterns  
- AI-powered analysis using **Google Gemini**  
- Stores offers and scam companies in **MongoDB**  
- Web dashboard for recent analyzed offers  
- Alerts for likely fake offers  

---

## Tech Stack

- **Backend:** Node.js, Express.js  
- **Database:** MongoDB (Mongoose ORM)  
- **File Upload & Parsing:** Multer, pdf-parse, tesseract.js  
- **AI Integration:** Google Generative AI (Gemini)  
- **Templating:** EJS  
- **Dev Tools:** Nodemon  

---

## Folder Structure

job-fraud-detector/
│
├── controller/ # Express route controllers
├── middleware/ # Middleware (Gemini initialization etc.)
├── models/ # Mongoose models (Offer, ScamCompany)
├── routes/ # Express routes
├── services/ # AI analyzer, rule engine, text extractor
├── views/ # EJS templates
├── uploads/ # Temporary uploaded files (ignored by git)
├── .gitignore
├── package.json
└── app.js # Main server file