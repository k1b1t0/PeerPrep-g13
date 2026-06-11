---
name: worker-skill-14
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Sử dụng Hệ sinh thái Chuẩn (Axios Error Type Guard) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Sử dụng Hệ sinh thái Chuẩn (Axios Error Type Guard)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Use axios.isAxiosError(error) to check if an error is a network error.
2. Once verified, safely access error.response.status and error.code.
3. Do not assume all caught errors have response properties.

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
    // 2. Ap dung workflow: Sử dụng Hệ sinh thái Chuẩn (Axios Error Type Guard)
    // 3. Tra ve result dung dinh dang
}
```
