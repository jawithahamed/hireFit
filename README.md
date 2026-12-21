# HireFit - Resume vs Job Description Analyzer

Upload your resume (PDF), paste a job description, and see how well they match. HireFit shows a match score, the skills you have and the ones you are missing, resume section checks, and tips to improve.

## Live Demo
YOUR_VERCEL_LINK

Note: the backend runs on a free server, so the first request may take up to a minute.

## Features
- Resume PDF upload and text extraction
- Match score (0-100) from keyword match, resume sections and writing quality
- Matched and missing skills
- Resume checks and improvement tips
- Saved analysis history, with open and delete
- JWT authentication, and every user sees only their own data

## Tech Stack
React, Vite, Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Multer, pdf-parse

## Frontend Repository
https://github.com/jawithahamed/hireFit-client

## API Endpoints
- POST /api/auth/register
- POST /api/auth/login
- POST /api/analyze (PDF + job description, token required)
- GET /api/analyze/history
- GET /api/analyze/:id
- DELETE /api/analyze/:id

## Author
Jawith Ahamed B