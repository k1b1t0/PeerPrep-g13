---
name: worker-skill-12
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Kiến trúc Modular (Modular Function Extraction) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Kiến trúc Modular (Modular Function Extraction)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Keep processSubmission focused on control flow.
2. Extract the Axios POST request into a separate helper function (e.g. executeCodeOnPiston).
3. Extract error handling / status code parsing into another helper function.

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
    // 2. Ap dung workflow: Kiến trúc Modular (Modular Function Extraction)
    // 3. Tra ve result dung dinh dang
}
```
