# **App Name**: Foundation First

## Core Features:

- User Authentication: Secure signup/login flow using Firebase Authentication with email/password.
- Hook Flow: A forced questionnaire (5-7 questions) to gather financial information.
- Anchor Reveal: Display the estimated structural inefficiency range to the user with one explanatory sentence; visually dominant and uncluttered.
- Structural Insight: Explain one inefficiency and its corrective lever; enforce sequential access and a locked interface.  No growth features, dashboards, or placeholders are visible.
- Restraint Gate: Block access to growth features (or any further sections) until structural fixes are acknowledged. No visible growth tools or placeholders.
- Calm Dashboard: Show a state-based structural score (Revealed, Correcting, Stabilizing), recovered value estimate, and next recommended action.  Avoid precise numeric scores or gamified metrics.
- Weekly Reflection Tool: AI-guided reflection based on logged decisions; providing reinforcing and cautionary guidance without specific investment or speculative advice.  Responses are brief (2-4 sentences max), reflect logged decisions only, reinforce restraint and sequencing, and avoid reassurance, predictions, or advice. Tone should feel like a calm mentor.
- Data Persistence: Utilize Firestore to store structured financial profiles, estimates, actions, user states and weekly reflections

## Style Guidelines:

- Primary color: Deep Blue (#3F51B5) to evoke trust and stability.
- Background color: Very light blue (#E8EAF6).
- Accent color: Complementary Orange (#FF9800) for highlighting key actions and insights.
- Body and headline font: 'Inter', a sans-serif font providing a modern, neutral look.
- Minimalist icons using line art to represent financial concepts, avoiding complex visualizations.
- Clean, sequential layout guiding the user through a structured process. Screens unlock strictly in sequence based on userState. No backdoors, shortcuts, or optional skips.
- Subtle transitions to indicate state changes and provide gentle feedback.