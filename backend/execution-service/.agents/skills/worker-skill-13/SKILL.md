---
name: worker-skill-13
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Triệt tiêu trùng lặp - DRY (Don't Repeat Yourself) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Triệt tiêu trùng lặp - DRY (Don't Repeat Yourself)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Avoid writing the same Axios configuration twice (e.g. for probing and execution).
2. Create a single configuration object or function that builds request options.
3. Reuse the same request runner for all Piston API operations.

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
    // 2. Ap dung workflow: Triệt tiêu trùng lặp - DRY (Don't Repeat Yourself)
    // 3. Tra ve result dung dinh dang
}
```
