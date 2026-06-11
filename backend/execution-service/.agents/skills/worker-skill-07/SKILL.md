---
name: worker-skill-07
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Chặn đứng lỗi Client - 4xx Guard (Fast Abort on Client Errors) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Chặn đứng lỗi Client - 4xx Guard (Fast Abort on Client Errors)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Inside the catch block of the Piston request, check if the error is an HTTP response error.
2. Read the HTTP status code (error.response.status).
3. If status is >= 400 and < 500 (e.g. 400, 404), do not retry. Break the loop immediately, set isError = true, and return the error message.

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
    // 2. Ap dung workflow: Chặn đứng lỗi Client - 4xx Guard (Fast Abort on Client Errors)
    // 3. Tra ve result dung dinh dang
}
```
