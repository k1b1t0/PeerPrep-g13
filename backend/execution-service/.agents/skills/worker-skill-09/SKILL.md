---
name: worker-skill-09
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Fatal Fallback (Graceful Exhaustion Handling) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Fatal Fallback (Graceful Exhaustion Handling)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. If the retry loop completes without any success, catch the final error.
2. Return a standardized error string: "Code execution service is unavailable. Please try again later."
3. Set isError = true and ensure the process terminates cleanly.

## Implementation Instructions
- Do not modify any code outside of the `processSubmission` function (such as imports, other helper functions, constants, or exports).
- All inline comments and log messages MUST be written in Vietnamese without accents (tieng viet khong dau).
- Ensure that the output object always contains:
  - `room_id`: The ID of the room.
  - `isError`: Boolean indicating if an error occurred.
  - `output`: The execution output or error message.

## Example Design Pattern
When writing code, structure it cleanly:
```javascript
async function processSubmission(submit) {
    // 1. Khoi tao result
    // 2. Ap dung workflow: Fatal Fallback (Graceful Exhaustion Handling)
    // 3. Tra ve result dung dinh dang
}
```
