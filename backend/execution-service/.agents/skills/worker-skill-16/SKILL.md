---
name: worker-skill-16
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Bẫy lỗi Corrupted JSON (Resilient JSON Parsing) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Bẫy lỗi Corrupted JSON (Resilient JSON Parsing)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Wrap Piston response parsing logic in try-catch.
2. If Piston API returns raw text instead of expected JSON structure, catch the error.
3. Log the corrupted payload, set isError = true, and return a clean failure object.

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
    // 2. Ap dung workflow: Bẫy lỗi Corrupted JSON (Resilient JSON Parsing)
    // 3. Tra ve result dung dinh dang
}
```
