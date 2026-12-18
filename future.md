# Future Improvements & Feature Roadmap

This document outlines potential features, enhancements, and architectural improvements that can be made to the Forger Chat application to scale it from a basic real-time messaging app to a production-ready, highly robust platform.

---

## 🔒 Security & Privacy

*   **End-to-End Encryption (E2EE):** Evaluate an established messaging protocol and audited implementation, including device keys, verification and recovery. The current JWT and HTTPS setup does not provide end-to-end encryption.
*   **Two-Factor Authentication (2FA):** Add an extra layer of security using OTP apps (Authenticator) or SMS-based verification during the login process.
*   **Rate Limiting & Abuse Prevention:** The backend now uses `express-rate-limit` for authentication, messages and profile uploads. Consider shared rate limit storage and additional abuse monitoring as usage grows.
*   **Session Management:** Allow users to view active sessions across different devices and remotely revoke access.

---

## 💬 Enhanced Chat Capabilities

*   **Group Chats & Channels:** Expand beyond 1-on-1 messaging to support group conversations, admin roles, and public channels.
*   **Typing Indicators:** Broadcast a real-time event when a user is actively typing a message (`"User is typing..."`).
*   **Read Receipts:** Add visual indicators (e.g., double checkmarks) to show when a message has been successfully delivered and read by the recipient.
*   **Edit and Delete Messages:** Allow users to edit or unsend previous messages (with a visual "edited" flag).
*   **Message Reactions & Replies:** Support threaded replies to specific messages and inline emoji reactions.
*   **Rich Text Formatting:** Support Markdown in chat messages to allow for bold text, italics, and code blocks.
*   **Chat Search:** Implement backend indexing for full-text message search across user conversations.

---

## 📁 Media & File Management

*   **Voice and Video Calling:** Integrate WebRTC to allow peer-to-peer audio and video calls natively within the browser.
*   **Voice Notes:** Add an in-app audio recorder for quick voice memo sharing.
*   **Extended File Support:** Beyond sharing images via Cloudinary, add safe upload pipelines for other file formats (PDFs, Word documents, Code snippets).
*   **Link Previews:** Automatically fetch and display metadata, thumbnail images, and title previews for URLs shared in the chat.

---

## 📱 UI/UX & Client-Side Enhancements

*   **Progressive Web App (PWA):** Bundle the React Vite application with a web manifest and service workers to allow users to install the app on their desktop/mobile home screens.
*   **Offline Support:** Implement local caching (e.g., using IndexedDB) so users can view their recent chat history even when disconnected from the internet.
*   **Virtual Scroll / Pagination:** The backend supports message pagination (`page=1&limit=20` by default, with a maximum limit of 100). The client currently fetches the first page. Add older-message navigation and virtualization to handle long conversations.
*   **Push Notifications:** Use the Web Push API or Firebase Cloud Messaging (FCM) to deliver background notifications to users when they are not actively keeping the tab open.
*   **Detailed Presence:** Add "Last seen at [Time]" indicators in place of a simple binary online/offline toggle.

---

## 🚀 Architecture & DevOps

*   **Socket.io Redis Adapter:** To allow the backend to scale horizontally across multiple instances, utilize the Redis adapter for Socket.io to route websocket events correctly across distributed servers.
*   **Containerization (Docker):** Create a `Dockerfile` and `docker-compose.yml` to package the frontend and backend into containers, ensuring predictable deployment environments.
*   **Automated Testing Workflow:**
    *   **Unit & Integration Tests:** Introduce Jest and Supertest to validate backend logic and API routes.
    *   **E2E Testing:** Write end-to-end tests using Cypress or Playwright for critical user flows like sign up and sending a message.
*   **CI/CD Pipeline:** GitHub Actions now checks frontend lint and build, backend syntax and dependency advisories on Node 24 and 26. Render and Vercel handle deployment from GitHub. Extend CI with integration tests and deployment smoke checks.

*   **Dependency Maintenance:** Dependabot now groups minor and patch updates monthly. Review major upgrades separately and keep the number of open update PRs manageable.
