const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3Client = new S3Client({ region: "ap-south-1" });

module.exports.handler = async (event) => {
  try {
    const parsedBody = JSON.parse(event.body);
    const { fileName, fileData } = parsedBody;

    if (!fileName || !fileData) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing fileName or fileData" }),
      };
    }

    // Clean base64 string
    const base64Content = fileData.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64Content, "base64");

    // Upload params
    const bucketName = process.env.S3_BUCKET_NAME;
    const fileKey = `uploads/${fileName}`;

    const uploadParams = {
      Bucket: bucketName,
      Key: fileKey,
      Body: buffer,
      ContentType: "application/octet-stream",
    };

    // Upload file
    await s3Client.send(new PutObjectCommand(uploadParams));

    // Generate pre-signed URL
    const urlExpirationSeconds = 3600; // 1 hour
    const getObjectParams = {
      Bucket: bucketName,
      Key: fileKey,
    };

    const presignedUrl = await getSignedUrl(
      s3Client,
      new GetObjectCommand(getObjectParams),
      { expiresIn: urlExpirationSeconds }
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Upload successful",
        fileKey,
        presignedUrl,
      }),
    };
  } catch (error) {
    console.error("Upload failed:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to upload document" }),
    };
  }
};
