---
name: worker-skill-15
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Phòng thủ vòng ngoài (Input Validation) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Phòng thủ vòng ngoài (Input Validation)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Check if the submit payload is missing required fields (room_id, language, source_code).
2. If any field is empty or missing, return an error result directly with isError = true.
3. Do not trigger any Axios calls if the input payload is invalid.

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
    // 2. Ap dung workflow: Phòng thủ vòng ngoài (Input Validation)
    // 3. Tra ve result dung dinh dang
}
```
