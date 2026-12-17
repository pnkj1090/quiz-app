// Mock API for educational quizzes with extensible questions and explanations

const QUIZZES_DATA = [
  {
    id: "web-foundations",
    title: "Web Performance & Core Web Vitals",
    category: "Frontend Architecture",
    description: "Understand critical rendering paths, Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS), and asset optimization.",
    icon: "⚡",
    questions: [
      {
        id: "wp-1",
        question: "Which Core Web Vital measures visual stability by tracking unexpected layout shifts during the page lifecycle?",
        options: [
          "Largest Contentful Paint (LCP)",
          "Cumulative Layout Shift (CLS)",
          "Interaction to Next Paint (INP)",
          "First Contentful Paint (FCP)"
        ],
        correctIndex: 1,
        explanation: "Cumulative Layout Shift (CLS) quantifies how often users experience unexpected layout shifts. It measures visual stability rather than pure load speed."
      },
      {
        id: "wp-2",
        question: "Why does adding explicit `width` and `height` attributes to `<img>` elements improve Core Web Vitals?",
        options: [
          "It forces the browser to download a smaller image file resolution",
          "It allows the browser to allocate the correct aspect ratio and space before the image bytes arrive, preventing layout shifts",
          "It bypasses the browser's HTTP cache headers",
          "It automatically converts the image format to modern AVIF format"
        ],
        correctIndex: 1,
        explanation: "Modern browsers calculate aspect-ratio based on width and height HTML attributes, reserving layout box space upfront and preventing jarring layout shifts (CLS) when images render."
      },
      {
        id: "wp-3",
        question: "What does the `fetchpriority=\"high\"` attribute do when placed on a hero image?",
        options: [
          "It downloads the image in parallel across separate TCP sockets",
          "It signals to the browser's network parser to boost the resource request priority relative to other in-flight assets",
          "It converts the image into base64 inline data",
          "It defers CSS rendering until the image is decoded"
        ],
        correctIndex: 1,
        explanation: "Fetch Priority informs the browser that an asset is critical to the user experience (like an above-the-fold hero image), reducing its time-to-first-byte and optimizing LCP."
      },
      {
        id: "wp-4",
        question: "What replaced First Input Delay (FID) as a Core Web Vital to assess page responsiveness for all interactions?",
        options: [
          "Time to Interactive (TTI)",
          "Interaction to Next Paint (INP)",
          "Total Blocking Time (TBT)",
          "Speed Index (SI)"
        ],
        correctIndex: 1,
        explanation: "Interaction to Next Paint (INP) assesses overall page responsiveness by measuring the latency of user interactions (clicks, taps, and keypresses) throughout the entire page lifecycle, unlike FID which only tracked the first interaction."
      }
    ]
  },
  {
    id: "javascript-deep-dive",
    title: "JavaScript Runtime & Event Loop",
    category: "Computer Science",
    description: "Master microtasks, macrotasks, closure memory semantics, and prototype chains in the V8 engine.",
    icon: "⚙️",
    questions: [
      {
        id: "js-1",
        question: "In the JavaScript Event Loop, which queue is drained immediately after the currently executing synchronous stack finishes and before the next macrotask?",
        options: [
          "The Macrotask Queue (setTimeout, setInterval)",
          "The Microtask Queue (Promises, queueMicrotask)",
          "The I/O Polling Queue",
          "The Animation Frame Queue (requestAnimationFrame)"
        ],
        correctIndex: 1,
        explanation: "The microtask queue (Promise callbacks and queueMicrotask) has higher priority and is completely drained until empty at the end of each tick of the event loop, before the engine picks the next macrotask."
      },
      {
        id: "js-2",
        question: "What is the primary difference between `structuredClone()` and `JSON.parse(JSON.stringify(obj))` for deep copying?",
        options: [
          "`structuredClone()` handles circular references, Map, Set, and Date objects natively without throwing serialization errors",
          "`structuredClone()` is asynchronous and returns a Promise",
          "`structuredClone()` only works on primitive types",
          "`JSON.stringify()` preserves functions and undefined values"
        ],
        correctIndex: 0,
        explanation: "`structuredClone()` is the native algorithm that supports complex data types including Dates, RegExps, Maps, Sets, ArrayBuffers, and circular references which break or lose fidelity with JSON serialization."
      },
      {
        id: "js-3",
        question: "What occurs when accessing an uninitialized `let` or `const` variable before its line of declaration?",
        options: [
          "The variable resolves to `undefined` due to hoisting",
          "A `ReferenceError` is thrown because the variable is in the Temporal Dead Zone (TDZ)",
          "A `TypeError` is thrown immediately at compile time",
          "The browser defaults to assigning `null`"
        ],
        correctIndex: 1,
        explanation: "Variables declared with `let` and `const` are hoisted to the top of their enclosing lexical block, but remain uninitialized in the Temporal Dead Zone until their definition is evaluated, throwing a ReferenceError if accessed early."
      }
    ]
  },
  {
    id: "react-architecture",
    title: "Modern React & Component State",
    category: "Frontend Frameworks",
    description: "Explore the reconciliation algorithm, fiber node lifecycles, batching, and pure function rules.",
    icon: "⚛️",
    questions: [
      {
        id: "react-1",
        question: "Why should state updates in React never directly mutate an object or array in place?",
        options: [
          "Direct mutation breaks JavaScript memory allocation",
          "React relies on shallow reference equality (`Object.is`) to detect state changes and determine if re-renders are needed",
          "Mutating objects triggers an immediate synchronous DOM repaint",
          "React automatically freezes all objects in production mode"
        ],
        correctIndex: 1,
        explanation: "React relies on reference equality checking. If you mutate state directly, the memory address remains identical (`prev === next`), causing React to skip updates and break component re-rendering."
      },
      {
        id: "react-2",
        question: "What behavior does React 18+ automatic batching introduce across promises, timeouts, and native event handlers?",
        options: [
          "Multiple state updates within asynchronous callbacks are grouped into a single re-render",
          "All state updates become fully synchronous",
          "React delays network requests until all components render",
          "Render cycles are throttled to a strict 60 FPS cap"
        ],
        correctIndex: 0,
        explanation: "React 18 batches multiple state setter calls into a single render pass regardless of where they originate (inside setTimeout, Promise chains, or native listeners), minimizing redundant renders."
      },
      {
        id: "react-3",
        question: "What is the key benefit of `useReducer` over multiple `useState` calls for complex component workflows?",
        options: [
          "It runs asynchronously in a web worker",
          "It centralizes state transition logic into a deterministic reducer function, preventing impossible state combinations",
          "It automatically saves state changes to localStorage",
          "It eliminates the need for component re-rendering"
        ],
        correctIndex: 1,
        explanation: "`useReducer` separates state updates from event handlers by dispatching actions to a single pure reducer. This enforces predictable state transitions and avoids fragmented or conflicting state variables."
      }
    ]
  }
];

const HISTORY_STORAGE_KEY = "agentic_quiz_attempts_history_v1";
const ACTIVE_PROGRESS_STORAGE_KEY = "agentic_active_quiz_progress_v1";

/**
 * Mock API service simulating network latency and extensible quiz data retrieval.
 */
export const quizApi = {
  /**
   * Fetches metadata for all available quizzes (for browse / landing catalog).
   */
  async getQuizzes() {
    await new Promise((resolve) => setTimeout(resolve, 150));
    return QUIZZES_DATA.map(({ id, title, category, description, icon, questions }) => ({
      id,
      title,
      category,
      description,
      icon,
      questionCount: questions.length
    }));
  },

  /**
   * Fetches the complete quiz details including full questions and explanations.
   */
  async getQuizById(id) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const quiz = QUIZZES_DATA.find((q) => q.id === id);
    if (!quiz) {
      throw new Error(`Quiz with id "${id}" not found.`);
    }
    // Return structured clone to prevent accidental outside mutation
    return JSON.parse(JSON.stringify(quiz));
  },

  /**
   * Loads completed quiz history from persistent localStorage.
   */
  getHistory() {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load quiz history:", e);
      return [];
    }
  },

  /**
   * Appends a completed quiz attempt to localStorage.
   */
  saveAttempt(attempt) {
    try {
      const current = this.getHistory();
      const updated = [attempt, ...current];
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error("Failed to save quiz attempt:", e);
      return [];
    }
  },

  /**
   * Clears past attempt history from localStorage.
   */
  clearHistory() {
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
      return [];
    } catch (e) {
      console.error("Failed to clear quiz history:", e);
      return [];
    }
  },

  /**
   * Loads in-progress quiz state from localStorage (for refresh recovery).
   */
  getActiveProgress() {
    try {
      const stored = localStorage.getItem(ACTIVE_PROGRESS_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      console.error("Failed to load active quiz progress:", e);
      return null;
    }
  },

  /**
   * Persists active quiz state to localStorage during active answering.
   */
  saveActiveProgress(progress) {
    try {
      if (!progress || !progress.activeQuiz) return;
      localStorage.setItem(ACTIVE_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error("Failed to save active quiz progress:", e);
    }
  },

  /**
   * Removes active quiz progress from localStorage (e.g. on completion or exit).
   */
  clearActiveProgress() {
    try {
      localStorage.removeItem(ACTIVE_PROGRESS_STORAGE_KEY);
    } catch (e) {
      console.error("Failed to clear active quiz progress:", e);
    }
  }
};
