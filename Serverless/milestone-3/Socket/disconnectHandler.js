exports.handler = async (event) => {
  const connectionId = event.requestContext.connectionId;
  console.log(`Disconnected: ${connectionId}`);

  // Optional: Remove from DynamoDB
  return { statusCode: 200, body: 'Disconnected' };
};
