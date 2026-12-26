import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const STORAGE_KEY = "research-ai:state:v1";

const makeId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const loadPersisted = () => {
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!parsed || !Array.isArray(parsed.history)) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const savePersisted = (state) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        history: state.history,
        currentId: state.currentId,
        draft: state.draft,
      })
    );
  } catch {
    /* storage full or unavailable */
  }
};

export const runResearch = createAsyncThunk(
  "research/run",
  async (topic, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API}/api/research`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`Server error (${res.status})${detail ? `: ${detail.slice(0, 160)}` : ""}`);
      }
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return {
        id: makeId(),
        topic: data.topic || topic,
        createdAt: new Date().toISOString(),
        report: data.report || "",
        feedback: data.feedback || "",
        search_results: data.search_results || "",
        scraped_content: data.scraped_content || "",
      };
    } catch (err) {
      if (err?.name === "TypeError" && /fetch/i.test(err.message)) {
        return rejectWithValue(
          "Could not reach the research server. Make sure the FastAPI backend is running."
        );
      }
      return rejectWithValue(err?.message || "Research failed");
    }
  }
);

const initialState = {
  history: [],
  currentId: null,
  status: "idle", // idle | loading | succeeded | error
  error: null,
  pendingTopic: "",
  draft: "",
  hydrated: false,
};

const slice = createSlice({
  name: "research",
  initialState,
  reducers: {
    hydrate(state, action) {
      const saved = action.payload;
      if (saved) {
        state.history = saved.history || [];
        state.currentId =
          saved.currentId && state.history.some((h) => h.id === saved.currentId)
            ? saved.currentId
            : state.history[0]?.id || null;
        state.draft = saved.draft || "";
      }
      state.hydrated = true;
    },
    selectResearch(state, action) {
      if (state.history.some((h) => h.id === action.payload)) {
        state.currentId = action.payload;
      }
    },
    deleteResearch(state, action) {
      state.history = state.history.filter((h) => h.id !== action.payload);
      if (state.currentId === action.payload) {
        state.currentId = state.history[0]?.id || null;
      }
    },
    clearHistory(state) {
      state.history = [];
      state.currentId = null;
    },
    startNew(state) {
      state.currentId = null;
      state.error = null;
      if (state.status !== "loading") state.status = "idle";
    },
    setDraft(state, action) {
      state.draft = action.payload;
    },
    dismissError(state) {
      state.error = null;
      if (state.status === "error") state.status = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(runResearch.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.pendingTopic = action.meta.arg;
        state.currentId = null;
      })
      .addCase(runResearch.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.history.unshift(action.payload);
        state.currentId = action.payload.id;
        state.pendingTopic = "";
        state.draft = "";
      })
      .addCase(runResearch.rejected, (state, action) => {
        state.status = "error";
        state.error = action.payload || action.error?.message || "Research failed";
      });
  },
});

export const {
  hydrate,
  selectResearch,
  deleteResearch,
  clearHistory,
  startNew,
  setDraft,
  dismissError,
} = slice.actions;

export const selectCurrent = (state) =>
  state.research.history.find((h) => h.id === state.research.currentId) || null;

export default slice.reducer;
