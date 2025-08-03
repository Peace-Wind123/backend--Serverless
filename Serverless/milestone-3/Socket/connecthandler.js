exports.handler = async (event) => {
  const connectionId = event.requestContext.connectionId;
  console.log(`Connected: ${connectionId}`);

  // Optional: Store connectionId in DynamoDB
  return { statusCode: 200, body: 'Connected' };
};
