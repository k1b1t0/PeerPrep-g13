---
name: worker-skill-05
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Vòng lặp Retry thô (Raw Retry Loop) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Vòng lặp Retry thô (Raw Retry Loop)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Use a loop structure (for or while) to wrap the axios.post call to Piston API.
2. Keep track of retry attempts up to MAX_RETRIES.
3. If an attempt throws an error, log the error and proceed to the next iteration.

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
    // 2. Ap dung workflow: Vòng lặp Retry thô (Raw Retry Loop)
    // 3. Tra ve result dung dinh dang
}
```
