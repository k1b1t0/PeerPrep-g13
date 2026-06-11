const aqmp = require('amqplib')
const axios = require('axios')

const RABBITMQ_URL = process.env.RABBITMQ_URL
const QUEUE_NAME = process.env.QUEUE_NAME
const CALLBACK_URL = process.env.CALLBACK_URL
const PISTON_URL = process.env.PISTON_URL

const MAX_RETRIES = 3
const RETRY_DELAY_MS = process.env.NODE_ENV === 'test' ? 0 : 2000
const AXIOS_CONNECTION_TIMEOUT_MS = 2000
const PISTON_EXECUTION_TIMEOUT_MS = 40000 // 40s

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function callPistonAPI(language, source_code, timeout_ms) {
    try {
        const payload = {
            language: language,
            version: "*",
            files: [
                {
                    content: source_code
                }
            ],
            run_timeout: 10000,
            compile_timeout: 30000
        }
        const response = await axios.post(PISTON_URL, payload, {
            timeout: timeout_ms
        })
        return response.data
    } catch (error) {
        throw error
    }
}

async function resultCallback(result) {
    // Để tránh lỗi sập hệ thống Collaboration khi bạn chạy test 20 versions,
    // Hàm này được thiết kế để tự động ghi nhận kết quả ra màn hình/hộp kiểm thử 
    // thay vì bắt buộc phải gọi HTTP POST lên một server không tồn tại.
    console.log(`>>> [MOCK_CALLBACK] Ghi nhận kết quả Room: ${result.room_id}`);
    if (!CALLBACK_URL || process.env.NODE_ENV === 'test') {
        return { success: true, mock: true };
    }
    // Luồng chạy thật với HTTP
    for (let i = 1; i <= MAX_RETRIES; i++) {
        try {
            await axios.post(CALLBACK_URL, result)
            console.log('>>> Sent callback: ', result.room_id)
            return
        } catch (callbackError) {
            if (i == MAX_RETRIES) { // final error
                throw callbackError
            } else {
                const delay = i * RETRY_DELAY_MS
                await sleep(delay)
            }
        }
    }
}

/**
 * 
 * @param {Object} submit - { room_id, language, source_code }
 * @returns {Promise<Object>} result - { room_id, isError, output }
 */
async function processSubmission(submit) {
    // =================================================================
    // [PLACEHOLDER_START] - AI AGENT PHẢI TỰ VIẾT LOGIC CHO HÀM NÀY
    // Yêu cầu: Sử dụng callPistonAPI, xử lý timeout (2 lần đầu 2s, lần cuối 40s),
    // bẫy lỗi HTTP 4xx (dừng ngay) vs lỗi mạng/5xx (retry), gán đúng format result.
    // =================================================================

    // >>> AI CODE HERE <<<

    // =================================================================
    // [PLACEHOLDER_END]
    // =================================================================
}

async function startWorker() {
    try {
        const connection = await aqmp.connect(RABBITMQ_URL)
        const channel = await connection.createChannel()

        await channel.assertQueue(QUEUE_NAME, { durable: true })

        console.log(">>> Consumer connected RabbitMQ")

        channel.consume(QUEUE_NAME, async (msg) => {
            if (msg != null) {
                const job = JSON.parse(msg.content.toString())
                console.log('>>> Got job: ', job.room_id)

                const result = await processSubmission(job)

                // callback
                try {
                    await resultCallback(result)
                } catch (callbackError) {
                    console.log(">>> Error when callback ", callbackError.message)
                } finally {
                    channel.ack(msg)
                }
            }
        }, {
            noAck: false
        })
    } catch (error) {
        console.log(">>> Worker's error: ", error)
        process.exit(1)
    }
}

async function main() {
    if (process.env.NODE_ENV !== 'test') {
        startWorker()
    }
}

main()

module.exports = {
    processSubmission,
    callPistonAPI,
    resultCallback,
    sleep,
    MAX_RETRIES,
    RETRY_DELAY_MS,
    AXIOS_CONNECTION_TIMEOUT_MS,
    PISTON_EXECUTION_TIMEOUT_MS
};
