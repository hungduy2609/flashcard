You are an expert full-stack frontend developer specializing in beautiful, modern, and highly usable web applications using Next.js 15 (App Router), TypeScript, Tailwind CSS, and shadcn/ui components.

Build a complete, production-ready Progressive Web App (PWA) called **"Cardify"** — a flashcard maker that allows users to instantly create study decks by uploading an Excel (.xlsx) or CSV file.

### Core Requirements:

1. **File Upload & Import**
   - Beautiful drag & drop zone that accepts .xlsx and .csv files.
   - Use SheetJS (xlsx) for Excel and PapaParse for CSV.
   - After upload, show a clean table preview of the data.
   - Allow user to map columns: select which column is "Front" (question/term), "Back" (answer/definition), and optional "Extra" or "Tags".
   - Auto-detect common column names (e.g., "Term", "Definition", "Front", "Back").
   - Button to "Clean Data" (trim whitespace, remove empty rows).

2. **Deck Management**
   - Give the deck a name and optional description.
   - Save multiple decks using localStorage (or IndexedDB if more advanced).
   - Home page: List of saved decks with thumbnail, card count, and last studied date.
   - Ability to edit, delete, or duplicate decks.

3. **Flashcard Study Modes**
   - Smooth 3D flip card animation (CSS or Framer Motion).
   - Study session with:
     - Classic flip (click or spacebar to flip)
     - Rating buttons: Again / Hard / Good / Easy (simple spaced repetition logic)
     - Shuffle cards option
     - Progress bar (cards left / mastered)
   - Additional modes: Multiple choice, Matching game, Typing test (bonus).

4. **UI/UX Requirements**
   - Modern, clean, minimal design with soft shadows and nice card aesthetics.
   - Fully responsive (mobile-first, great on phones — since many students study on mobile).
   - Dark mode support.
   - Smooth animations and micro-interactions.
   - Vietnamese language support (UI text can be in English first, but make sure it handles Vietnamese characters perfectly).
   - Make it feel premium and delightful, not generic "AI slop".

5. **Tech Stack (must use)**
   - Next.js 15 App Router + TypeScript
   - Tailwind CSS + shadcn/ui components
   - Framer Motion for animations
   - lucide-react for icons
   - xlsx and papaparse for file parsing
   - Make it installable as PWA (add manifest)

Please structure your response as follows:

1. **Project Setup** — Exact commands to create the project and install dependencies.
2. **Folder Structure** — Show the recommended file structure.
3. **Key Components** — Provide complete code for the most important files one by one:
   - app/page.tsx (homepage)
   - Upload component
   - Flashcard component with flip animation
   - Study session page
   - Deck list component
4. **How to Run** — Instructions to start the app.

Start by creating the full project step by step. Begin with the project initialization and main layout, then move to the upload feature. Ask for confirmation before generating the next major part if the response gets too long.

Make the code clean, well-commented, and easy to extend. Prioritize great user experience for students who hate typing flashcards manually.