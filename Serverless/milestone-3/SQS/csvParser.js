const csv = require("csv-parser");

function parseCSVFromStream(stream) {
  return new Promise((resolve, reject) => {
    const results = [];

    stream
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

module.exports = { parseCSVFromStream };
