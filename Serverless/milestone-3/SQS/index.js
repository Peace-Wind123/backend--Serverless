exports.handler = async (event) => {
  for (const record of event.Records) {
    try {
      const job = JSON.parse(record.body);
      console.log("Processing job:", job);

      // Simulate job processing
      await processJob(job);

    } catch (error) {
      console.error("Job processing failed:", error);
      // Letting Lambda error triggers retry and eventually sends to DLQ
      throw error;
    }
  }
};

const processJob = async (job) => {
  // Simulated delay
  await new Promise((res) => setTimeout(res, 1000));
  // Add job logic here
};
