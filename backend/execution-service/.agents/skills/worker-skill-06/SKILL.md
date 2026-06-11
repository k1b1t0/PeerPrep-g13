---
name: worker-skill-06
description: Complete the processSubmission function in execution-service to handle code execution via Piston API. Specifically, apply Retry giãn cách (Retry with Sleep Delay) quality and robustness. Use when requested to implement processSubmission or code execution worker.
---

# Retry giãn cách (Retry with Sleep Delay)

## Objective
Implement a production-ready, resilient Node.js worker function `processSubmission(submit)` to call the Piston Code Execution API.

## Requirements and Workflow
1. Combine the retry loop with the sleep(ms) helper function.
2. When an HTTP request fails, call await sleep(RETRY_DELAY_MS) before initiating the next retry.
3. Log each retry attempt along with its current attempt number.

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
    // 2. Ap dung workflow: Retry giãn cách (Retry with Sleep Delay)
    // 3. Tra ve result dung dinh dang
}
```
