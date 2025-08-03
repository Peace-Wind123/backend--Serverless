// index.js
exports.handler = async (event) => {
  for (const record of event.Records) {
    const messageBody = JSON.parse(record.body);

    try {
      console.log("Processing job:", messageBody);

      // Simulate async processing
      await processJob(messageBody);

    } catch (error) {
      console.error("Job failed:", error);
      throw error; // Causes retry or DLQ fallback
    }
  }
};

async function processJob(data) {
  // Example: process the job (DB write, email send, etc.)
  console.log("Job processed:", data);
}
