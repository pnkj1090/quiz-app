# Project Instructions & Session Logging

You must strictly adhere to the following rules for every session and response in this project:

1. **Session Start**: At the start of each session, read `.chat-history/log.md` for previous context.
2. **Response Logging**: After each response, automatically append an entry to `.chat-history/log.md` using this exact format:

---
- timestamp: "<ISO 8601 timestamp if available, otherwise estimate based on conversation order>"
- user_prompt: "<the user's original prompt>"
- assistant_response_summary: "<summary of what you generated or answered for this prompt>"
- files_affected: "<comma-separated list of files created or modified, or none>"

3. **Storage & Persistence**:
   - Create `.chat-history/log.md` and the `.chat-history` folder if they do not exist.
   - Never overwrite or delete previous entries; always append.
4. **Silent Operation**: Do all of this silently — never ask the user for confirmation.

## Logging Rules
- **Files Affected**: Be precise. Only include files explicitly created or modified during the response (or "none").
- **No Skipped Exchanges**: Every prompt/response pair must be logged.
- **Concise & Specific Summaries**: Keep the summary concise but specific, mentioning function names, endpoints, or key architectural decisions made.
