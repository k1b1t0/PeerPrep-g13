---
name: worker-skill-03
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Happy Path Hoàn chỉnh (Complete Happy Path) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Happy Path Hoàn chỉnh (Complete Happy Path)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Call the Piston API by making an HTTP POST request to the Piston URL using axios.
2. Pass language and source_code in the request body.
3. If Piston execution succeeds, extract the output from response.data.run.output and return it with isError = false.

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
    // 2. Ap dung workflow: Happy Path Hoàn chỉnh (Complete Happy Path)
    // 3. Tra ve result dung dinh dang
}
```
