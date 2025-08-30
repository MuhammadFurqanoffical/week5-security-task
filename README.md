# Week 5: Ethical Hacking & Exploiting Vulnerabilities

## Features Implemented:
- Ethical hacking testing on local Node.js app using Kali tools
- SQL Injection safe login logic implemented (prepared statements)
- CSRF protection using csurf middleware with session/cookie
- Verified in browser: valid token succeeds, invalid/missing token blocked

## How to Run:
1. Install dependencies: npm install
2. Start server: node server.js
3. Test login: curl -X POST -H 'Content-Type: application/json' -d '{"username":"admin","password":"wrong"}' http://localhost:4000/login
4. Test CSRF protection: Open http://localhost:4000/form in browser and submit

