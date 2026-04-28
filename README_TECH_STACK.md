# 🛠️ ManasMitra Tech Stack

This document provides a comprehensive overview of the technologies, frameworks, and libraries used to build **ManasMitra**.

---

## 🏗️ Core Framework & Language
- **[Next.js 15+](https://nextjs.org/)**: The React framework for the web, utilizing the **App Router** for routing and server-side rendering.
- **[TypeScript](https://www.typescriptlang.org/)**: For type-safe development across the entire codebase.
- **[React 18](https://react.dev/)**: For building interactive and modern user interfaces.

---

## 🎨 UI & Styling
- **[Tailwind CSS](https://tailwindcss.com/)**: A utility-first CSS framework for rapid UI development and consistent styling.
- **[Radix UI](https://www.radix-ui.com/)**: High-quality, accessible UI primitives (used as the foundation for **shadcn/ui** components).
- **[Framer Motion](https://www.framer.com/motion/)**: For smooth, declarative animations and transitions.
- **[Lucide React](https://lucide.dev/)**: For a clean and consistent icon set.
- **[Recharts](https://recharts.org/)**: For visualizing mood trends and user progress.
- **[Embla Carousel](https://www.embla-carousel.com/)**: For interactive carousels in the mindfulness and resource sections.

---

## ☁️ Backend & Infrastructure (Firebase)
ManasMitra leverages the **Firebase** ecosystem for a scalable, serverless backend.
- **[Firebase Auth](https://firebase.google.com/products/auth)**: Secure user authentication.
- **[Cloud Firestore](https://firebase.google.com/products/firestore)**: NoSQL database for storing user check-ins, progress, and forum posts.
- **[Firebase App Hosting](https://firebase.google.com/products/app-hosting)**: Automated deployment and hosting of the Next.js application.
- **[Firebase Security Rules](https://firebase.google.com/docs/firestore/security/get-started)**: Fine-grained access control for data privacy.

---

## 🤖 AI & Machine Learning
- **[Genkit](https://firebase.google.com/docs/genkit)**: Firebase's open-source AI framework used for building and orchestrating AI flows.
- **[Google Gemini 2.5 Flash](https://deepmind.google/technologies/gemini/flash/)**: The primary large language model (LLM) used for empathetic responses, affirmations, and voice agent conversations.
- **[@genkit-ai/googleai](https://www.npmjs.com/package/@genkit-ai/googleai)**: Integration with Google's generative AI models.
- **[MediaPipe](https://google.github.io/mediapipe/)**: Used for hand tracking and gesture-based interactions in the "Motion Arcade" games.

---

## 📶 PWA & Offline Support
- **Progressive Web App (PWA)**: Built-in support for installation on home screens.
- **Service Workers**: For offline caching and performance optimization.
- **Web App Manifest**: Defines app metadata for a native-like experience.

---

## 🔊 Audio & Voice Agent
- **Web Speech API**: For real-time browser-based speech-to-text transcription.
- **Wav**: For handling audio data formats.
- **Gemini 2.5 Flash Preview TTS**: For high-quality text-to-speech generation.

---

## 🛠️ State Management & Forms
- **[React Hook Form](https://react-hook-form.com/)**: For performant, flexible forms with validation.
- **[Zod](https://zod.dev/)**: TypeScript-first schema declaration and validation.
- **Context API**: Used for managing global state like theme, language, and online status.

---

## 🧪 Development & Tooling
- **Turbopack**: Incremental bundler optimized for Next.js development.
- **ESLint & Prettier**: For code quality and formatting consistency.
- **Puppeteer**: For automated browser tasks or testing.
- **Patch-Package**: For handling fixes in third-party dependencies.
